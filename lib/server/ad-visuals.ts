import "server-only";
import { ADPACK } from "@/lib/content/pricing";
import type { StorePlan } from "@/lib/store-schema";
import { editImage, slotOf, storeImage } from "./images";
import { db, must } from "./supabase";

// Option « 5 visuels pub » de « Ma boutique » : 5 images verticales (9:16) du produit, chacune avec une accroche
// tirée des textes de la boutique, prêtes pour TikTok et Instagram. Créées une seule fois, à la demande.
const clean = (t?: string | null) => (t ?? "").replace(/["«»]/g, "").replace(/\s+/g, " ").trim();
const short = (t: string, max = 48) => (t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, "")}…`);

export function adHooks(plan: StorePlan): string[] {
  const h = plan.homepage as Record<string, any>;
  const p = plan.product as Record<string, any>;
  const list = [
    clean(h.heroTitle) || clean(plan.brand.tagline),
    ...((h.benefits ?? []) as { title: string }[]).map((b) => clean(b.title)),
    clean(p.guarantee),
    clean(plan.brand.tagline),
    clean(p.title),
  ].filter(Boolean).map((t) => short(t));
  return [...new Set(list)].slice(0, ADPACK.count);
}

const SCENES = [
  "bold solid-color background in the brand's main color, product large in the center",
  "soft natural lifestyle setting that fits the product, product in the foreground",
  "clean studio backdrop with a gentle gradient and a soft shadow under the product",
  "close-up detail of the product on a textured surface, warm light",
  "flat lay from above with a few matching props around the product",
];

export async function ensureAdVisuals(storeId: string, userId: string) {
  const existing = must(await db().from("ad_visuals").select("id").eq("store_id", storeId)) as { id: string }[];
  if (existing.length >= ADPACK.count) return existing.length;
  // Une seule création à la fois (le bouton peut être cliqué deux fois).
  const { error: dup } = await db().from("webhook_events").insert({ id: `adpack:${storeId}:${Math.floor(Date.now() / 600_000)}` });
  if (dup) return existing.length;
  const store = must(await db().from("stores").select("plan").eq("id", storeId).maybeSingle()) as { plan: StorePlan | null } | null;
  const assets = must(await db().from("assets").select("url, kind, storage_path").eq("store_id", storeId).neq("kind", "logo").order("created_at")) as { url: string; kind: string; storage_path: string | null }[];
  const ref = assets.find((a) => ["packshot", "white", "studio"].includes(slotOf(a) ?? "")) ?? assets.find((a) => a.kind === "product") ?? assets[0];
  if (!store?.plan || !ref) throw new Error("Boutique pas encore prête pour les visuels pub.");
  const color = store.plan.brand.colors.primary;
  const hooks = adHooks(store.plan);
  const todo = hooks.slice(existing.length);
  const results = await Promise.allSettled(todo.map(async (hook, i) => {
    const prompt = `Vertical 9:16 social media ad for TikTok and Instagram. Keep this exact product identical (same shape, colors, details). Scene: ${SCENES[(existing.length + i) % SCENES.length]}. Brand main color ${color}. Write this French headline in large, bold, perfectly spelled letters in the top third, with strong contrast: "${hook}". No other text, no logo, no watermark, no people's faces.`;
    const img = await editImage(ref.url, prompt, "9:16");
    const saved = await storeImage(storeId, img.bytes, img.contentType, "ad");
    must(await db().from("ad_visuals").insert({ store_id: storeId, user_id: userId, url: saved.url, hook }));
  }));
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length) console.warn("Visuels pub :", failed.length, "échec(s)", (failed[0] as PromiseRejectedResult).reason?.message);
  return existing.length + results.length - failed.length;
}
