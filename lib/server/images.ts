import "server-only";
import { randomToken } from "./crypto";
import { env } from "./env";
import { HttpError } from "./http";
import { db, must } from "./supabase";
import { falUsdMicros, logCost } from "./costs";

const SIZES = { "1:1": { width: 1024, height: 1024 }, "4:5": { width: 896, height: 1120 }, "16:9": { width: 1344, height: 768 }, "9:16": { width: 768, height: 1344 } } as const;
export type AspectRatio = keyof typeof SIZES;

// fal.ai limite le nombre d'images en cours en même temps (erreur 429) : on attend un peu et on réessaie
// au lieu d'abandonner l'image (2 s, 5 s, 10 s).
async function falPost(model: string, key: string, payload: unknown) {
  // fal.ai limite à 10 images en même temps pour tout le compte : si plusieurs boutiques sont créées
  // au même moment, on attend et on réessaie (jusqu'à ~1 min) au lieu de perdre l'image.
  // Même chose pour une panne passagère (erreur 5xx ou réseau).
  const waits = [2000, 4000, 8000, 15000, 25000];
  for (let attempt = 0; ; attempt++) {
    let res: Response | null = null;
    try {
      res = await fetch(`https://fal.run/${model}`, {
        method: "POST",
        headers: { authorization: `Key ${key}`, "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      if (attempt >= waits.length) throw e;
    }
    const retry = !res || res.status === 429 || res.status >= 500;
    if (res && (!retry || attempt >= waits.length)) {
      if (res.ok) logCost("fal", model, falUsdMicros(model), true); // coût estimé (fal ne le renvoie pas)
      return res;
    }
    if (res) await res.text().catch(() => "");
    await new Promise((r) => setTimeout(r, waits[attempt] + Math.random() * 2000));
  }
}

// Génère une image via fal.ai (FAL_KEY), puis la copie dans le stockage Supabase.
// `size` : taille plus petite possible (ex. photo de l'aperçu gratuit, prix calculé au mégapixel).
export async function generateImage(prompt: string, ratio: AspectRatio, sizeOverride?: { width: number; height: number }, model?: string) {
  const key = env.falKey();
  if (!key) throw new HttpError(503, "not_configured", "La génération d'images n'est pas encore activée (FAL_KEY manquante).");
  const size = sizeOverride ?? SIZES[ratio];
  const res = await falPost(model ?? process.env.FAL_MODEL ?? "fal-ai/flux/dev", key, { prompt, image_size: size, num_images: 1, enable_safety_checker: true });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 160);
    console.error("fal.ai", res.status, detail);
    throw new HttpError(502, "upstream_error", `Le service d'images a refusé la demande (code ${res.status}${res.status === 401 || res.status === 403 ? " : clé FAL_KEY invalide" : res.status === 402 || /balance|credit/i.test(detail) ? " : crédit fal.ai épuisé" : ""}).`);
  }
  const out = (await res.json()) as { images?: { url: string; content_type?: string }[] };
  const url = out.images?.[0]?.url;
  if (!url) throw new HttpError(502, "upstream_error", "Aucune image renvoyée.");
  const img = await fetch(url);
  return { bytes: new Uint8Array(await img.arrayBuffer()), contentType: img.headers.get("content-type") ?? "image/jpeg", ...size };
}

// Variante d'une image existante (même produit, nouvelle scène) via FLUX Kontext.
// Pas de repli sur une génération libre : elle inventerait un autre produit. En cas d'échec, la scène est
// simplement abandonnée (le thème se rabat sur les photos du produit).
const KONTEXT_RATIO: Record<AspectRatio, string> = { "1:1": "1:1", "4:5": "3:4", "16:9": "16:9", "9:16": "9:16" };
// Modèles essayés dans l'ordre : Nano Banana sait faire tourner le produit (vrais nouveaux angles) en le
// gardant identique ; FLUX Kontext sert de secours.
const EDIT_MODELS = [...new Set([process.env.FAL_EDIT_MODEL ?? "fal-ai/nano-banana/edit", "fal-ai/flux-pro/kontext"])];

export async function editImage(referenceUrl: string, prompt: string, ratio: AspectRatio) {
  const key = env.falKey();
  if (!key) throw new HttpError(503, "not_configured", "La génération d'images n'est pas encore activée (FAL_KEY manquante).");
  let lastError: unknown;
  for (const model of EDIT_MODELS) {
    try {
      const nano = model.includes("nano-banana");
      const res = await falPost(model, key, nano
        ? { prompt, image_urls: [referenceUrl], aspect_ratio: ratio, num_images: 1, output_format: "jpeg" }
        : { prompt, image_url: referenceUrl, aspect_ratio: KONTEXT_RATIO[ratio], num_images: 1, output_format: "jpeg" });
      if (!res.ok) {
        const detail = (await res.text().catch(() => "")).slice(0, 200);
        // Refus « contenu signalé » sur une retouche : le modèle suivant prend le relais, ce n'est pas une panne.
        const flagged = res.status === 422 && /content_policy|flagged/i.test(detail);
        (flagged && model !== EDIT_MODELS[EDIT_MODELS.length - 1] ? console.warn : console.error)("fal.ai", model, res.status, detail);
        throw new HttpError(502, "upstream_error", `Retouche d'image refusée (code ${res.status}).`);
      }
      const out = (await res.json()) as { images?: { url: string; width?: number; height?: number }[] };
      const first = out.images?.[0];
      if (!first?.url) throw new HttpError(502, "upstream_error", "Aucune image renvoyée.");
      const img = await fetch(first.url);
      return { bytes: new Uint8Array(await img.arrayBuffer()), contentType: img.headers.get("content-type") ?? "image/jpeg", width: first.width ?? SIZES[ratio].width, height: first.height ?? SIZES[ratio].height };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}

// Retouche bon marché (aperçu gratuit) : FLUX Kontext dev garde le même produit et change la scène.
// Facturé au mégapixel commencé (≈ 0,025 $ pour une image de moins d'1 mégapixel).
export async function editImageCheap(referenceUrl: string, prompt: string) {
  const key = env.falKey();
  if (!key) throw new HttpError(503, "not_configured", "La génération d'images n'est pas encore activée (FAL_KEY manquante).");
  const res = await falPost("fal-ai/flux-kontext/dev", key, { prompt, image_url: referenceUrl, num_images: 1, output_format: "jpeg", enable_safety_checker: true });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 200);
    console.warn("fal.ai kontext dev", res.status, detail);
    throw new HttpError(502, "upstream_error", `Retouche d'image refusée (code ${res.status}).`);
  }
  const out = (await res.json()) as { images?: { url: string; width?: number; height?: number }[] };
  const first = out.images?.[0];
  if (!first?.url) throw new HttpError(502, "upstream_error", "Aucune image renvoyée.");
  const img = await fetch(first.url);
  return { bytes: new Uint8Array(await img.arrayBuffer()), contentType: img.headers.get("content-type") ?? "image/jpeg", width: first.width ?? 1024, height: first.height ?? 768 };
}

export async function storeImage(storeId: string, bytes: Uint8Array, contentType: string, slot?: string) {
  const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
  const path = `${storeId}/${slot ? `${slot}-` : ""}${Date.now()}-${randomToken(6)}.${ext}`;
  must(await db().storage.from("assets").upload(path, bytes, { contentType, upsert: false }));
  const { data } = db().storage.from("assets").getPublicUrl(path);
  return { path, url: data.publicUrl };
}

// Vidéo du produit publiée par le fournisseur : copiée dans notre stockage (les liens du fournisseur expirent
// ou refusent l'affichage ailleurs). Ignorée si elle est trop lourde ou si ce n'est pas une vidéo.
export async function storeSupplierVideo(storeId: string, url: string): Promise<string | null> {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { "user-agent": "Mozilla/5.0", referer: "https://www.aliexpress.com/" } });
    const type = res.headers.get("content-type") ?? "";
    const size = Number(res.headers.get("content-length") ?? 0);
    if (!res.ok || !/video|octet-stream/.test(type) || size > 30_000_000) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.length < 20_000 || bytes.length > 30_000_000) return null;
    const path = `${storeId}/video-${Date.now()}-${randomToken(6)}.mp4`;
    must(await db().storage.from("assets").upload(path, bytes, { contentType: "video/mp4", upsert: false }));
    return db().storage.from("assets").getPublicUrl(path).data.publicUrl;
  } catch (e) {
    console.warn("Vidéo du fournisseur non copiée :", (e as Error).message);
    return null;
  } finally { clearTimeout(t); }
}

// Emplacement d'un visuel dans la boutique, lu dans le nom du fichier (ex. « hero-… »).
export const SLOTS = ["packshot", "white", "studio", "detail", "inuse", "hero", "moment1", "moment2", "moment3", "story", "life1", "life2", "life3", "life4"] as const;
export type Slot = (typeof SLOTS)[number];
export function slotOf(asset: { storage_path?: string | null; kind: string }, productIndex = 0): Slot | null {
  const name = (asset.storage_path ?? "").split("/").pop() ?? "";
  const s = SLOTS.find((x) => name.startsWith(`${x}-`));
  if (s) return s;
  if (asset.kind === "banner") return "hero";
  if (asset.kind === "lifestyle") return "inuse";
  if (asset.kind === "product") return productIndex === 0 ? "packshot" : "detail";
  return null;
}
