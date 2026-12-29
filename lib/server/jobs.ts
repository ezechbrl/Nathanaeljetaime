import "server-only";
import { withCostPurpose } from "./costs";
import Anthropic from "@anthropic-ai/sdk";
import type { StoreTheme } from "@/lib/api/types";
import type { JobStepKey } from "@/lib/api/types";
import type { StorePlan } from "@/lib/store-schema";
import { generatePages, generateStrategy, generateTeaser } from "./ai";
import { UnreadablePageError, readPublicStore, type ProductPage } from "@/lib/fetch-product-page";
import { supplierReviews } from "./reviews";
import { cachedProductPage } from "./link-cache";
import { editImage, generateImage, slotOf, storeImage, storeSupplierVideo, type AspectRatio, type Slot } from "./images";
import { connectionFor, installTheme, publish, readStoreContent, saveStoreForBlocks, uploadSceneFiles, type ShopifyIds } from "./shopify";
import { themeZipUrl } from "./theme/link";
import { db, must } from "./supabase";
import type { StoreRow } from "./auth";
import { env } from "./env";
import { fixPalette, isStyle, luminance, mixHex, STYLE_FONTS, STYLE_LAYOUTS, type StoreStyle } from "@/lib/store-style";
import { productPalette } from "@/lib/product-color";
import { readProductColor } from "./product-color";

type Step = { key: JobStepKey; label: string; status: "pending" | "running" | "done" | "failed" };

export const GENERATE_STEPS: Omit<Step, "status">[] = [
  { key: "strategy", label: "Analyse du marché et de la promesse" },
  { key: "brand", label: "Identité de marque" },
  { key: "pages", label: "Page d'accueil, FAQ et pages" },
  { key: "product", label: "Fiche produit et SEO" },
  { key: "images", label: "Visuels" },
  { key: "theme", label: "Réglages du thème" },
];

// Aperçu gratuit : une petite génération de texte, puis une photo du produit s'il n'en a pas.
export const TEASER_STEPS: Omit<Step, "status">[] = [
  { key: "strategy", label: "Analyse de ton produit" },
  { key: "brand", label: "Nom, couleurs et accroche" },
  { key: "pages", label: "Photo de ton produit" },
];
export const TEASER_WEIGHTS: Partial<Record<JobStepKey, number>> = { strategy: 2, brand: 4, pages: 5 };

export const PUBLISH_STEPS: Omit<Step, "status">[] = [
  { key: "product", label: "Produit, prix et images" },
  { key: "publish", label: "Mise en vente" },
  { key: "theme", label: "Installation du thème Vigenia" },
];

export async function createJob(storeId: string, userId: string, kind: "generate" | "publish" | "image" | "recraft", steps: Omit<Step, "status">[], input: Record<string, unknown> = {}) {
  return must(await db().from("jobs").insert({ store_id: storeId, user_id: userId, kind, steps: steps.map((s) => ({ ...s, status: "pending" })), input }).select("*").single()) as Record<string, any>;
}

// Suivi de progression : chaque appel marque l'étape `key` en cours et les précédentes terminées.
// Poids de chaque étape (≈ sa durée réelle) : la barre avance au rythme du travail, pas des étapes.
export const GENERATE_WEIGHTS: Partial<Record<JobStepKey, number>> = { strategy: 14, brand: 2, pages: 34, product: 2, images: 44, theme: 4 };
export const PUBLISH_WEIGHTS: Partial<Record<JobStepKey, number>> = { product: 45, publish: 25, theme: 30 };

// `estMs` : durée estimée d'une étape faite d'un seul long appel (texte IA, photo) : la barre avance
// doucement pendant l'attente (jusqu'à 90 % de l'étape) au lieu de rester figée.
type Tracker = ((key: JobStepKey, estMs?: number) => Promise<void>) & { sub: (fraction: number) => Promise<void>; stop: () => Promise<void> };

function tracker(jobId: string, steps: Step[], weights: Partial<Record<JobStepKey, number>> = {}): Tracker {
  const w = (k: JobStepKey) => weights[k] ?? 1;
  const total = steps.reduce((n, s) => n + w(s.key), 0);
  let current = -1;
  let last = -1;
  let timer: ReturnType<typeof setInterval> | null = null;
  const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
  // Les mises à jour passent l'une après l'autre, et plus aucune après la fin : sinon une mise à jour
  // « 99 % » partie juste avant la fin pouvait arriver après elle et bloquer la tâche à 99 %.
  let closed = false;
  let chain: Promise<void> = Promise.resolve();
  const write = (fraction: number) => {
    if (closed) return chain;
    const before = steps.slice(0, Math.max(0, current)).reduce((n, s) => n + w(s.key), 0);
    // Jamais 100 % avant la vraie fin (finish).
    const progress = Math.min(99, Math.round((100 * (before + (current >= 0 ? w(steps[current].key) * fraction : 0))) / total));
    if (progress === last) return chain;
    last = progress;
    const snapshot = JSON.parse(JSON.stringify(steps)) as Step[];
    chain = chain.then(async () => {
      if (closed) return;
      await db().from("jobs").update({ status: "running", steps: snapshot, progress }).eq("id", jobId).in("status", ["queued", "running"]);
    }).catch(() => {});
    return chain;
  };
  const step = (async (key: JobStepKey, estMs?: number) => {
    stopTimer();
    current = steps.findIndex((s) => s.key === key);
    steps.forEach((s, j) => (s.status = j < current ? "done" : j === current ? "running" : s.status === "done" ? "done" : "pending"));
    last = -1;
    await write(0);
    if (estMs) {
      const t0 = Date.now();
      timer = setInterval(() => void write(Math.min(0.9, 1 - Math.exp(-(Date.now() - t0) / estMs))).catch(() => {}), 1500);
    }
  }) as Tracker;
  step.sub = (fraction) => { stopTimer(); return write(Math.max(0, Math.min(1, fraction))).catch(() => {}); };
  // Fin : plus aucune mise à jour de progression, et on attend celles déjà parties.
  step.stop = () => { stopTimer(); closed = true; return chain; };
  return step;
}

async function finish(jobId: string, steps: Step[], error?: string, t?: Tracker) {
  await t?.stop();
  steps.forEach((s) => { if (s.status !== "done") s.status = error ? (s.status === "running" ? "failed" : s.status) : "done"; });
  await db().from("jobs").update({ status: error ? "failed" : "succeeded", progress: error ? undefined : 100, steps, error: error ?? null, finished_at: new Date().toISOString() }).eq("id", jobId);
}

// Message montré au marchand : jamais d'erreur technique brute de l'API Claude (en anglais, JSON).
// Le détail complet reste dans les journaux du serveur.
const errorMessage = (e: unknown) => {
  if (e instanceof Anthropic.APIError) {
    console.error("API Claude :", e.status, e.message);
    if (e.status === 400 && /credit balance/i.test(e.message)) return "L'IA de Vigenia est momentanément indisponible. Réessaie dans quelques minutes. (code : crédit IA)";
    if (e.status === 429 || e.status === 529 || (e.status ?? 0) >= 500) return "L'IA est très demandée en ce moment. Réessaie dans une minute.";
    return `L'IA n'a pas pu traiter la demande. Réessaie dans un instant. (code : ${e.status ?? "réseau"})`;
  }
  return e instanceof Error && e.message ? e.message : "Erreur inattendue.";
};

// Thème d'une boutique selon son style : polices, mise en page de l'accroche (tirée au hasard parmi
// celles du style, pour que deux boutiques ne se ressemblent pas) et palette rendue lisible.
type Layout = "left" | "right" | "center";
function styledTheme(style: StoreStyle, colors: { primary: string; accent: string; background: string }, prevLayout?: unknown): StoreTheme {
  const layouts = STYLE_LAYOUTS[style];
  const heroLayout: Layout = layouts.includes(prevLayout as Layout) ? (prevLayout as Layout) : layouts[Math.floor(Math.random() * layouts.length)];
  return { colors: fixPalette(colors, style), headingFont: STYLE_FONTS[style].heading, bodyFont: STYLE_FONTS[style].body, heroLayout, style };
}

// Génération complète d'une boutique. Exécutée après la réponse HTTP (voir `after()` dans la route).
export async function runGeneration(job: Record<string, any>, store: StoreRow) {
  const steps: Step[] = job.steps;
  const step = tracker(job.id, steps, GENERATE_WEIGHTS);
  try {
    await step("strategy", 25_000);
    let sourceText: string | undefined;
    let sourceImages: string[] = [];
    let page: ProductPage | undefined;
    let existingStore: string | undefined;
    const screenshots = ((job.input as { screenshots?: string[] } | null)?.screenshots ?? []).slice(0, 3);
    if (store.mode === "link" && store.source_url) {
      try {
        page = await cachedProductPage(store.source_url);
        sourceText = page.text;
        sourceImages = page.images;
      } catch (e) {
        // Lien illisible (AliExpress bloque parfois) : on continue avec les captures ou la description.
        const hasBrief = store.brief.trim().length >= 25 && store.brief !== "Boutique à partir du lien produit";
        if (!screenshots.length && !hasBrief) {
          throw new Error(`On n'a pas pu lire ce lien${e instanceof UnreadablePageError ? ` (${e.message.replace(/\.$/, "")})` : ""}. Recommence en ajoutant 1 à 3 captures d'écran de la page produit, ou décris le produit en une phrase.`);
        }
        console.warn("Lien produit illisible, génération à partir des captures ou de la description :", (e as Error).message);
      }
    }
    if (store.mode === "recraft") {
      // Adresse de la boutique collée : on lit ses pages publiques. Sinon, la boutique Shopify connectée.
      if (store.source_url) {
        try {
          existingStore = await readPublicStore(store.source_url);
        } catch (e) {
          if (store.brief.trim().length < 25) throw new Error(`On n'a pas pu lire ta boutique${e instanceof UnreadablePageError ? ` (${e.message.replace(/\.$/, "")})` : ""}. Vérifie l'adresse, ou décris en une phrase ce que tu vends et ce que tu veux changer.`);
          console.warn("Boutique illisible, refonte à partir de la description :", (e as Error).message);
        }
      } else {
        const conn = await connectionFor(store.user_id, store.shop_connection_id);
        existingStore = await readStoreContent(conn.shop, conn.token);
      }
    }
    // Aperçu déjà vu (style et couleurs) : la boutique complète le respecte.
    const prev = store.theme as { style?: string; heroLayout?: string; colors?: { primary: string; accent: string; background: string } } | null;
    const previous = store.teaser && isStyle(prev?.style) && prev?.colors ? { style: prev.style, name: store.name, colors: prev.colors } : undefined;
    const strategy = await generateStrategy({ brief: store.brief, language: store.language, sourceText, screenshots, existingStore, previous, userId: store.user_id });

    await step("brand");
    const theme = styledTheme(strategy.storeStyle, strategy.brand.colors, prev?.heroLayout);
    strategy.brand.colors = theme.colors;
    await db().from("stores").update({ name: strategy.brand.name, theme }).eq("id", store.id);

    await step("pages");
    const plan: StorePlan = await generatePages({ brief: store.brief, language: store.language, strategy, sourceText, screenshots, userId: store.user_id }, (d, t) => void step.sub(d / t));
    if (sourceImages.length) plan.sourceImages = sourceImages;
    await step("product");

    await step("images");
    // Avis réels des acheteurs chez le fournisseur, lus pendant que les photos se font.
    const [reviews, video, productColor] = await Promise.all([
      page ? supplierReviews({ url: page.url, fromPage: page.reviews, storeId: store.id, language: store.language, userId: store.user_id }).catch((e) => {
        console.warn("Avis du fournisseur non récupérés :", errorMessage(e));
        return undefined;
      }) : undefined,
      page?.video ? storeSupplierVideo(store.id, page.video) : null,
      generateStoreImages(store.id, plan, (d, t) => void step.sub(d / t), screenshots[0] ?? (store.teaser as { image?: string | null } | null)?.image ?? undefined, theme.heroLayout, { readColor: true, style: theme.style }),
    ]);
    if (reviews) plan.reviews = reviews;
    if (video) plan.productVideo = video;
    // Fond et textes tirés de la couleur du produit, quand il en a une ; les boutons d'achat, badges et encadrés
    // gardent la couleur d'accent de la marque (bien visible).
    const fromProduct = productColor ? productPalette(productColor, theme.colors.accent) : null;
    if (fromProduct) {
      theme.colors = fixPalette(fromProduct, theme.style);
      theme.productColor = productColor!;
      plan.brand.colors = theme.colors;
    }

    await step("theme");
    await db().from("stores").update({ plan, theme, name: plan.brand.name, status: "ready", updated_at: new Date().toISOString() }).eq("id", store.id);
    await db().from("store_versions").insert({ store_id: store.id, label: "Version initiale", snapshot: { plan, theme } });
    await db().from("users").update({ free_store_used: true }).eq("id", store.user_id); // boutique offerte utilisée (une seule fois)
    await finish(job.id, steps, undefined, step);
  } catch (e) {
    console.error("Génération échouée", e);
    await db().from("stores").update({ status: "failed", updated_at: new Date().toISOString() }).eq("id", store.id);
    await finish(job.id, steps, errorMessage(e), step);
  }
}

// Style photo commun : de vraies photos de marque, simples et naturelles (fonds neutres, lumière du jour),
// légèrement mises en scène mais jamais « effet IA » (pas de 3D, de reflets brillants, de halo ni de paillettes).
const NATURAL = "real photograph taken with a professional camera, natural and believable, true-to-life colors and materials, subtle real-world imperfections and slight natural film grain, calm neutral tones, not a 3D render, not CGI, no glossy reflections, no glow, no light haze, no sparkles, no floating objects, no added text, no logos, no brand names, no trademarks (no Apple, Nike or other brand logo), no watermark";

// Couleurs décrites avec des mots pour l'IA d'images (elle suit mal les codes hexadécimaux).
const hexRgb = (h: string) => { const x = h.replace("#", "").padEnd(6, "0"); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) || 0); };
function toneWords(hex: string) {
  const [r, g, b] = hexRgb(hex);
  const l = 0.299 * r + 0.587 * g + 0.114 * b;
  if (l < 60) return "Dark moody studio: deep charcoal, almost black background with a subtle gradient";
  if (l < 140) return `Mid-tone ${colorWord(hex)} studio background with a subtle gradient`;
  return `Soft light ${colorWord(hex, true)} studio background with a subtle gradient`;
}
function colorWord(hex: string, soft = false) {
  const [r, g, b] = hexRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 0.08) return soft ? "warm neutral grey" : "neutral";
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  const names: [number, string][] = [[15, "red"], [40, "orange"], [65, "golden yellow"], [90, "lime green"], [160, "green"], [200, "teal"], [250, "blue"], [290, "purple"], [335, "pink"], [360, "red"]];
  const n = names.find(([lim]) => h < lim)![1];
  return soft ? `pale ${n}-tinted beige` : n;
}

// Aperçu gratuit : nom, couleurs, accroche et photo du fournisseur. La boutique complète est créée
// après l'abonnement (runGeneration), à partir du même brief et du même lien.
// Contenu de l'aperçu (nom, couleurs, accroche, photo du fournisseur), commun à l'aperçu d'un compte
// et à l'aperçu créé sans compte depuis la page d'accueil.
export function buildTeaser(input: { mode: string; sourceUrl: string | null; brief: string; language: string; screenshots?: string[] }, onStep?: (k: "brand" | "pages", estMs?: number) => Promise<void>) {
  return withCostPurpose("apercu", () => buildTeaserInner(input, onStep));
}

async function buildTeaserInner(input: { mode: string; sourceUrl: string | null; brief: string; language: string; screenshots?: string[] }, onStep?: (k: "brand" | "pages", estMs?: number) => Promise<void>) {
  let sourceText: string | undefined;
  let image: string | null = null;
  if (input.mode === "link" && input.sourceUrl) {
    try {
      const page = await cachedProductPage(input.sourceUrl);
      sourceText = page.text;
      image = page.images[0] ?? null;
    } catch (e) {
      console.warn("Lien illisible pour l'aperçu :", (e as Error).message);
    }
  }
  image ??= input.screenshots?.[0] ?? null;
  await onStep?.("brand", 7000);
  const t = await generateTeaser({ brief: input.brief, language: input.language, sourceText });
  await onStep?.("pages", env.falKey() ? (image ? 12_000 : 22_000) : 1500);
  // Pas de photo (idée sans lien ni capture) : une vraie photo du produit, pour que l'aperçu donne envie.
  // La boutique complète repartira de cette photo, pour garder le même produit.
  if (!image && env.falKey()) {
    try {
      // Même format que le haut de page des boutiques complètes (ex. Vélaro) : photo large, produit posé sur un
      // socle à droite, lumière de studio douce, place à gauche pour l'accroche.
      const c = darkPalette(t.brand.colors); // mêmes couleurs (sombres) que la boutique affichée
      // L'IA d'images suit mal les codes couleur : on décrit le fond et l'accent avec des mots.
      const prompt = `Wide premium product photograph of ${t.productLook || t.productTitle} (${input.brief.slice(0, 160)}). Composition: the product is on the RIGHT side of the frame, centered around 70% from the left edge, standing firmly on a surface with a clear realistic contact shadow, never floating in the air. The whole frame is filled with objects from its world, placed naturally around it and also on the left side (softly out of focus there, slightly darker, so a headline stays readable): ${t.props || "a few small objects related to how the product is used"}. A second, smaller one of the same product stands further back on the left, softly blurred. Rich but tidy composition, no large empty area. ${toneWords(c.background)}, soft spotlight from above, a subtle ${colorWord(c.accent)} glow behind the product. Sharp focus on the product, true-to-life materials and colors, real camera photograph, not a 3D render, no sparkles, no added text, no logos, no brand names, no watermark, no people.`;
      // Tout le budget de l'aperçu va sur cette photo du haut : FLUX 1.1 Pro (meilleure qualité), 1152 × 648,
      // 4 centimes (fal.ai : 0,04 $ par mégapixel, arrondi au mégapixel supérieur).
      const img = await generateImage(prompt, "16:9", { width: 1152, height: 648 }, "fal-ai/flux-pro/v1.1");
      image = (await storeImage("teasers", img.bytes, img.contentType, "packshot")).url;
    } catch (e) {
      console.warn("Photo de l'aperçu non générée :", errorMessage(e));
    }
  } else if (image && env.falKey()) {
    // Lien ou photo du produit : la photo du fournisseur devient une belle photo de haut de page, avec le MÊME
    // produit (retouche Nano Banana, 3,98 centimes). Si ça échoue, on garde la photo d'origine.
    try {
      const c = darkPalette(t.brand.colors);
      const prompt = `Turn this into a wide premium product photo for the top of an online store. Keep the product exactly identical (same shape, colors, materials, details). Place it on the RIGHT side of the frame, standing firmly on a surface with a realistic contact shadow. Fill the rest of the frame with objects from its world, placed naturally and softly out of focus on the left so a headline stays readable: ${t.props || "a few small objects related to how the product is used"}. ${toneWords(c.background)}, soft spotlight, a subtle ${colorWord(c.accent)} glow behind the product. Real camera photograph, not a 3D render. Remove every text, price, badge, watermark, logo, hand and person.`;
      const img = await editImage(image, prompt, "16:9");
      image = (await storeImage("teasers", img.bytes, img.contentType, "packshot")).url;
    } catch (e) {
      console.warn("Photo du haut de l'aperçu non retouchée, photo d'origine gardée :", errorMessage(e));
    }
  }
  // 3ᵉ photo, montrée floutée (pour donner envie de voir la suite) : modèle rapide FLUX schnell (≈ 0,3 centime).
  const third = env.falKey()
    ? generateImage(`Close-up lifestyle detail photo of ${t.productLook || t.productTitle}, in a cosy real setting, warm natural light, shallow depth of field, realistic, no text, no logos.`, "1:1", { width: 768, height: 768 }, "fal-ai/flux/schnell")
        .then((img) => storeImage("teasers", img.bytes, img.contentType, "detail"))
        .then((x) => x.url)
        .catch((e) => { console.warn("3ᵉ photo de l'aperçu non générée :", errorMessage(e)); return null; })
    : Promise.resolve(null);
  // Plus de 2ᵉ photo : tout ce qui suit le haut de page est flouté. Aperçu ≈ 4,6 centimes en tout
  // (photo du haut 4 c, photo floutée 0,3 c, texte), budget fixé à 5 centimes.
  const image2: string | null = null;
  const image3 = await third;
  const teaser = { tagline: t.brand.tagline, heroTitle: t.heroTitle, heroSubtitle: t.heroSubtitle, productTitle: t.productTitle, price: t.price, benefits: t.benefits.slice(0, 3), description: t.description, bullets: t.bullets.slice(0, 3), image, image2, image3 };
  return { name: t.brand.name, teaser, theme: styledTheme(t.storeStyle, darkPalette(t.brand.colors)) };
}

// Aperçus toujours sur fond sombre (contrasté, moderne) : si l'IA a choisi un fond clair, on inverse
// fond et texte (le texte foncé devient le fond, assombri), l'accent reste la couleur vive.
function darkPalette(c: { primary: string; accent: string; background: string }) {
  if (luminance(c.background) < 0.2) return c;
  const base = luminance(c.primary) < 0.2 ? c.primary : "#121212";
  return { background: mixHex(base, "#050505", 0.35), primary: luminance(c.background) > 0.6 ? c.background : "#f4f1ec", accent: c.accent };
}

export async function runTeaser(job: Record<string, any>, store: StoreRow) {
  const steps: Step[] = job.steps;
  // Poids ≈ durée réelle : lecture du lien, texte de l'IA, puis photo du produit.
  const step = tracker(job.id, steps, TEASER_WEIGHTS);
  try {
    await step("strategy", 3000);
    const input = { mode: store.mode, sourceUrl: store.source_url, brief: store.brief, language: store.language, screenshots: (job.input as { screenshots?: string[] } | null)?.screenshots };
    // Réponse de l'IA coupée (JSON illisible) : arrive rarement, un 2ᵉ essai suffit presque toujours.
    const out = await buildTeaser(input, (k, est) => step(k, est)).catch((e) => {
      if (!/structured output|JSON/i.test(String((e as Error)?.message))) throw e;
      console.warn("Aperçu : réponse de l'IA illisible, 2e essai", (e as Error).message);
      return buildTeaser(input, (k, est) => step(k, est));
    });
    await db().from("stores").update({ ...out, status: "locked", updated_at: new Date().toISOString() }).eq("id", store.id);
    await finish(job.id, steps, undefined, step);
  } catch (e) {
    console.error("Aperçu échoué", e);
    await db().from("stores").update({ status: "failed", updated_at: new Date().toISOString() }).eq("id", store.id);
    await db().from("users").update({ free_store_used: false }).eq("id", store.user_id); // il pourra réessayer
    await finish(job.id, steps, errorMessage(e), step);
  }
}

// Aperçu sans compte (table previews).
export async function runAnonymousPreview(previewId: string, input: Parameters<typeof buildTeaser>[0]) {
  try {
    const out = await buildTeaser(input);
    await db().from("previews").update({ ...out, status: "ready" }).eq("id", previewId);
  } catch (e) {
    console.error("Aperçu sans compte échoué", e);
    await db().from("previews").update({ status: "failed", error: errorMessage(e) }).eq("id", previewId);
  }
}

// Visuels de la boutique : un packshot, puis des mises en scène construites à partir de ce packshot pour
// que le produit reste strictement le même partout : le produit seul sous plusieurs angles et décors,
// puis 3 scènes de vie où une personne de la cible l'utilise. Ce sont des illustrations IA : le marchand
// peut les remplacer par ses vraies photos.
// `readColor` : lit la couleur du produit sur le packshot (renvoyée) et s'en sert, avec le style de la boutique,
// pour le décor de la photo du haut de page. Renvoie null si la couleur n'est pas lue (produit neutre, photo absente).
export async function generateStoreImages(storeId: string, plan: StorePlan, onProgress?: (done: number, total: number) => void, screenshot?: string, heroLayout?: string, opts: { readColor?: boolean; style?: StoreStyle } = {}): Promise<string | null> {
  if (!env.falKey()) return null;
  let c = plan.brand.colors;
  // Objets de l'univers du produit (ex. des fruits pour un blender) : ils remplissent la photo du haut de page.
  const props = plan.visual?.props?.trim() || "a few small objects related to how the product is used";
  // Le produit se place du côté opposé au texte de l'accroche (sinon le texte le recouvre).
  const side = heroLayout === "right" ? "left" : heroLayout === "center" ? "center" : "right";
  const textSide = side === "left" ? "right" : "left";
  const heroPrompt = () => side === "center"
    ? `Wide, rich product photo filling the whole frame: the product stands firmly in the lower center on a matte surface, with a clear realistic contact shadow, never floating. All around it, objects from its world, arranged naturally and filling the frame (the upper part slightly out of focus and darker, so a centered headline stays readable): ${props}. Background in a soft tone that goes well with ${c.background}, soft natural daylight, a small touch of ${c.accent} in one prop.`
    : `Wide, rich product photo filling the whole frame: the product stands firmly on the ${side} third of the frame on a matte surface, with a clear realistic contact shadow, never floating. Objects from its world are placed naturally around it and also spread across the ${textSide} side of the frame (softly out of focus there and slightly darker, so a headline stays readable): ${props}. A second, smaller one of the same product stands further back on the ${textSide} side, softly blurred. Rich but tidy composition, no large empty area. Background in a soft tone that goes well with ${c.background}, soft natural daylight from the side, a small touch of ${c.accent} in one prop.`;
  const look = plan.visual?.productLook || `${plan.product.title}, ${plan.product.subtitle}`;
  // Les descriptions de décor écrites par l'IA peuvent mentionner des gens : on retire ces passages.
  const PEOPLE = /\b(people|person|persons|man|men|woman|women|girl|boy|kid|kids|child|children|friends?|family|couple|gamers?|players?|users?|customers?|hands?|face|faces|someone|teen|teens|student|students|athlete|athletes|crowd|he|she|they)\b/i;
  const noPeople = (t: string) => t.split(/[.;,]/).map((x) => x.trim()).filter((x) => x && !PEOPLE.test(x)).join(", ");
  const scene = noPeople(plan.visual?.scene ?? "") || `${plan.brand.tone}, soft natural light`;
  // Photos crédibles, comme prises par une vraie marque : lumière naturelle, vraies matières, pas d'effet « image IA »
  // (pas de rendu 3D, de paillettes, de produit qui flotte ni de rayons de lumière).
  const CLEAN = `${NATURAL}, the product is the only subject, no people, no hands, no faces`;
  let packshot: Uint8Array | undefined;
  const save = async (slot: Slot, kind: string, img: { bytes: Uint8Array; contentType: string; width: number; height: number }, prompt: string) => {
    if (slot === "packshot") packshot = img.bytes;
    const saved = await storeImage(storeId, img.bytes, img.contentType, slot);
    await db().from("assets").insert({ store_id: storeId, kind, storage_path: saved.path, url: saved.url, width: img.width, height: img.height, prompt });
    return saved.url;
  };

  // 1. Packshot de référence, produit sans marque visible.
  const packPrompt = `Professional e-commerce studio packshot of ${look}. Plain unbranded product without any logo or lettering. Product centered, full view, on a plain neutral seamless backdrop (soft warm grey, off-white or light beige), soft daylight, natural soft shadow, sharp focus, ${CLEAN}`;
  // Lien importé : le packshot part de la vraie photo du fournisseur (ou d'une capture de sa page),
  // nettoyée de ses textes et logos. Ainsi toutes les photos montrent le produit que le client recevra.
  const supplier = plan.sourceImages?.[0] ?? screenshot;
  const fromPhoto = `Isolate the main product shown in this image and turn it into a professional e-commerce studio packshot: the product alone, centered, full view, on a plain neutral seamless backdrop (soft warm grey, off-white or light beige), soft daylight, natural soft shadow. Remove every text, price, badge, watermark, logo, sticker, hand, person and other object. Keep the product exactly as it is: same shape, colors, materials and details. ${CLEAN}`;
  let reference: string | undefined;
  if (supplier) {
    try {
      reference = await save("packshot", "product", await editImage(supplier, fromPhoto, "1:1"), fromPhoto);
    } catch (e) {
      console.warn("Packshot depuis la photo fournisseur impossible, génération à partir du texte :", errorMessage(e));
    }
  }
  try {
    reference ??= await save("packshot", "product", await generateImage(packPrompt, "1:1"), packPrompt);
  } catch (e) {
    console.warn("Packshot non généré :", errorMessage(e));
    return null;
  }
  const productColor = opts.readColor && packshot ? await readProductColor(packshot) : null;
  const fromProduct = productColor ? productPalette(productColor, c.accent) : null;
  if (fromProduct) c = fixPalette(fromProduct, opts.style);

  // 2. Mises en scène du même produit (aucune personne).
  const keep = "It must be the exact same product as in the reference image: same design, shape, proportions, colors, materials and details, only the camera angle and the setting change. Do not add any logo or text. Do not add any person or hand.";
  // Chaque photo montre le produit sous un angle franchement différent (le produit tourne, pas seulement le décor),
  // et dans un décor différent : pas tout sur un bureau.
  const shots: [Slot, string, AspectRatio, string][] = [
    // Les fonds alternent : blanc pur (comme une fiche produit de marque), puis un vrai décor avec des objets de
    // l'univers du produit, puis blanc, puis décor… Jamais tout gris-beige « IA ».
    ["white", "product", "1:1", `Rotate the product so it faces the camera straight on (front view). Place it on a pure bright white seamless background, clean e-commerce product photo, soft even light, very light natural shadow under the product. ${keep} ${CLEAN}`],
    ["studio", "product", "1:1", `Rotate the product to a side profile view. Place it in a real, lived-in setting where it is normally used (${scene}), on a real surface, with a few objects from its world around it (${props}), warm natural window light, gentle depth of field, colors that feel real and not overly beige. ${keep} ${NATURAL}, no people, no hands, no faces`],
    ["detail", "product", "1:1", `Extreme macro close-up on one characteristic part of this product, showing its materials, texture and finish, shallow depth of field, soft light. ${keep} ${CLEAN}`],
    ["inuse", "lifestyle", "4:5", `Top-down flat lay, camera directly above: the product lying flat on a neutral textured surface (linen, light stone or pale wood) with two or three objects from its world around it (${props}), tidy but natural composition, soft daylight. ${keep} ${CLEAN}`],
    ["hero", "banner", "16:9", `${heroPrompt()} ${keep} ${NATURAL}, no people, no hands, no faces`],
    ["moment1", "product", "1:1", `Rotate the product to show it from behind (rear three-quarter view), on a pure bright white seamless background, clean studio product photo, soft even light, light natural shadow. ${keep} ${CLEAN}`],
    ["moment2", "product", "1:1", `The product seen from a high three-quarter angle, placed on a colorful real surface that fits its world (a bold-colored table, tiles, a textile with a pattern, or outdoor ground, depending on the product), with one or two objects from its world nearby (${props}), bright natural daylight, lively but tidy. ${keep} ${NATURAL}, no people, no hands, no faces`],
    ["moment3", "lifestyle", "16:9", `Wide natural photo, ${scene}: the product seen from a slightly high front three-quarter angle, placed in a real, tidy everyday setting with neutral colors that fits the brand, soft natural daylight, space around it. Only the product and objects, nobody in the scene. ${keep} ${CLEAN}`],
  ];
  // Scènes de vie : 3 personnes différentes utilisent le produit, chacune dans un contexte différent.
  // Profils variés d'une photo à l'autre, même si la scène décrite par l'IA ne le précise pas.
  const PERSONAS = [
    "If the scene does not specify the person, show a young adult in their twenties.",
    "If the scene does not specify the person, show a person in their thirties or forties, of a different gender than a typical first photo.",
    "If the scene does not specify the person, show a person in their fifties, with a different style and background.",
  ];
  const life = "Candid, spontaneous photo that looks like a real moment caught by a friend with a good phone camera, not a staged advert: relaxed natural pose, real people with natural skin texture and correct anatomy, natural hands, real everyday place with a bit of normal mess, natural light. The product is clearly visible and is the exact same product as in the reference image: same design, shape, proportions, colors, materials and details. No added logo, text, watermark or brand name.";
  (plan.homepage.moments?.items ?? []).slice(0, 3).forEach((m, i) => {
    shots.push([`life${i + 1}` as Slot, "lifestyle", "4:5", `${m.imagePrompt}. ${PERSONAS[i]} ${life}`]);
  });
  // 4ᵉ scène de vie, réservée à la FAQ (une photo qu'on ne voit nulle part ailleurs dans la boutique).
  shots.push(["life4", "lifestyle", "4:5", `A person from the target customers of this product, at home in a calm everyday moment (for example in a bathroom, a living room or a kitchen), naturally using or holding the product, ${scene}. If the scene does not specify the person, show an adult of a different age and style than in other photos. ${life}`]);
  // Le packshot compte pour une photo ; chaque mise en scène terminée fait avancer la barre.
  let done = 1;
  onProgress?.(done, shots.length + 1);
  // 3 images à la fois au plus : fal.ai refuse au-delà de 10 demandes simultanées (3 boutiques peuvent
  // être créées en même temps), et une image refusée manquerait dans la boutique.
  const queue = [...shots];
  await Promise.all(Array.from({ length: Math.min(3, queue.length) }, async () => {
    for (let shot = queue.shift(); shot; shot = queue.shift()) {
      const [slot, kind, ratio, prompt] = shot;
      try {
        await save(slot, kind, await editImage(reference, prompt, ratio), prompt);
      } catch (e) {
        console.warn(`Image ${slot} non générée :`, errorMessage(e));
      }
      onProgress?.(++done, shots.length + 1);
    }
  }));
  return productColor;
}

// Refait toutes les photos générées d'une boutique (les photos importées par le marchand sont gardées).
export async function runRegenerateImages(job: Record<string, any>, store: StoreRow) {
  const steps: Step[] = job.steps;
  const step = tracker(job.id, steps, { images: 1 });
  try {
    await step("images");
    const old = must(await db().from("assets").select("id, kind, storage_path").eq("store_id", store.id).neq("kind", "upload").neq("kind", "logo")) as { id: string; kind: string; storage_path: string | null }[];
    if (old.length) {
      const paths = old.map((a) => a.storage_path).filter(Boolean) as string[];
      if (paths.length) await db().storage.from("assets").remove(paths);
      await db().from("assets").delete().in("id", old.map((a) => a.id));
    }
    await generateStoreImages(store.id, store.plan as StorePlan, (d, t) => void step.sub(d / t), undefined, (store.theme as { heroLayout?: string } | null)?.heroLayout);
    await db().from("stores").update({ updated_at: new Date().toISOString() }).eq("id", store.id);
    await finish(job.id, steps, undefined, step);
  } catch (e) {
    await finish(job.id, steps, errorMessage(e), step);
  }
}

export async function runPublish(job: Record<string, any>, store: StoreRow) {
  const steps: Step[] = job.steps;
  const step = tracker(job.id, steps, PUBLISH_WEIGHTS);
  const previousStatus = store.shopify && (store.shopify as ShopifyIds).productId ? "published" : "ready";
  try {
    const conn = await connectionFor(store.user_id, store.shop_connection_id);
    const listAssets = async () => must(await db().from("assets").select("url, kind, storage_path").eq("store_id", store.id).order("created_at")) as { url: string; kind: string; storage_path: string | null }[];
    let assets = await listAssets();
    // Boutique créée avant l'activation des visuels : on les génère maintenant.
    if (!assets.some((a) => a.kind !== "upload" && a.kind !== "logo") && env.falKey()) {
      await step("product");
      await generateStoreImages(store.id, store.plan as StorePlan, (d, t) => void step.sub((d / t) * 0.6), undefined, (store.theme as { heroLayout?: string } | null)?.heroLayout);
      assets = await listAssets();
    }
    const plan0 = store.plan as StorePlan;
    const title = plan0.product.title;
    // Photos du produit (galerie) : celles du marchand d'abord, puis packshot, détail, en situation.
    // Les autres visuels (héros, moments, histoire) vont dans les fichiers Shopify et dans le thème.
    let productIndex = 0;
    const tagged = assets.map((a) => ({ ...a, slot: a.kind === "upload" ? null : slotOf(a, a.kind === "product" ? productIndex++ : 0) }));
    const order: Record<string, number> = { upload: 0, packshot: 1, white: 2, life1: 3, studio: 4, moment1: 5, life2: 6, moment2: 7, detail: 8, inuse: 9 };
    const images = tagged
      .filter((a) => a.kind === "upload" || (a.slot && a.slot in order))
      .sort((x, y) => order[x.slot ?? "upload"] - order[y.slot ?? "upload"])
      .map((a) => ({ url: a.url, alt: a.slot === "detail" ? `${title} — détail` : a.slot === "inuse" || a.slot?.startsWith("life") ? `${title} — en situation` : title }));
    // Visuels du thème : héros, décors, et les scènes de vie (aussi dans la galerie) pour la section « moments ».
    const sceneFiles: Partial<Record<Slot, string>> = {};
    for (const a of tagged) if (a.slot && (!(a.slot in order) || a.slot.startsWith("life"))) sceneFiles[a.slot] = a.url; // le plus récent l'emporte
    const ids = await publish(conn.shop, conn.token, store.plan as StorePlan, images, store.shopify as ShopifyIds, (k) => step(k as JobStepKey), store.theme as StoreTheme | undefined);
    await step.sub(0.4);
    ids.files = await uploadSceneFiles(conn.shop, conn.token, sceneFiles, ids.files ?? {}, plan0.brand.name).catch((e) => {
      console.warn("Visuels du thème non envoyés :", errorMessage(e));
      return ids.files ?? {};
    });
    // Sections Vigenia de l'extension de thème (sans effet tant que le marchand ne les a pas ajoutées).
    await saveStoreForBlocks(conn.shop, conn.token, plan0, store.theme as StoreTheme | undefined, ids).catch((e) => console.warn("Sections Vigenia non envoyées :", errorMessage(e)));
    const liveUrl = `https://${conn.shop}`;
    await db().from("stores").update({ shopify: ids, status: "published", live_url: liveUrl, shop_connection_id: conn.id, updated_at: new Date().toISOString() }).eq("id", store.id);

    // Thème Vigenia : produit et pages sont déjà enregistrés, un échec ici ne crée pas de doublon.
    await step("theme");
    const plan = store.plan as StorePlan;
    const install = (withFiles: boolean) => installTheme(conn.shop, conn.token, {
      zipUrl: themeZipUrl(store.id, { withFiles }),
      name: `Vigenia · ${plan.brand.name}`,
      publish: Boolean((job.input as { publishTheme?: boolean } | null)?.publishTheme),
      previousThemeId: ids.themeId,
    });
    // Si Shopify refuse le thème à cause d'un visuel, on réessaie sans les visuels de scène.
    // Sans dérogation « thèmes » accordée par Shopify, l'installation automatique est interdite :
    // la publication réussit quand même et le marchand importe le thème (fichier .zip) en 3 clics.
    const noExemption = (e: unknown) => /access denied|exemption/i.test(errorMessage(e));
    // Shopify a refusé la dérogation « thèmes » : sans write_themes, le marchand importe le .zip lui-même.
    const canInstall = conn.scopes.split(",").includes("write_themes");
    try {
      if (!canInstall) throw new Error("access denied: write_themes non accordé");
      const themeId = await install(true).catch((e) => {
        if (noExemption(e) || !Object.keys(ids.files ?? {}).length) throw e;
        console.warn("Thème refusé avec les visuels, nouvel essai sans :", errorMessage(e));
        return install(false);
      });
      await db().from("stores").update({ shopify: { ...ids, themeId, themeManual: false } }).eq("id", store.id);
    } catch (e) {
      if (!noExemption(e)) throw e;
      console.warn("Installation de thème non autorisée (dérogation Shopify manquante) : import manuel.");
      await db().from("stores").update({ shopify: { ...ids, themeManual: true } }).eq("id", store.id);
    }
    await finish(job.id, steps, undefined, step);
  } catch (e) {
    console.error("Publication échouée", e);
    const { data: now } = await db().from("stores").select("shopify").eq("id", store.id).maybeSingle();
    const saved = (now?.shopify ?? {}) as ShopifyIds;
    await db().from("stores").update({ status: saved.productId ? "published" : previousStatus }).eq("id", store.id);
    await finish(job.id, steps, errorMessage(e), step);
  }
}

export async function runImage(job: Record<string, any>, storeId: string) {
  const steps: Step[] = job.steps;
  const step = tracker(job.id, steps);
  const { prompt, kind, aspectRatio } = job.input as { prompt: string; kind: string; aspectRatio: AspectRatio };
  try {
    await step("images");
    const img = await generateImage(prompt, aspectRatio);
    const saved = await storeImage(storeId, img.bytes, img.contentType);
    await db().from("assets").insert({ store_id: storeId, kind, storage_path: saved.path, url: saved.url, width: img.width, height: img.height, prompt });
    await finish(job.id, steps, undefined, step);
  } catch (e) {
    await finish(job.id, steps, errorMessage(e), step);
  }
}
