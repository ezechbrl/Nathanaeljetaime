// Back-end simulé, utilisé quand NEXT_PUBLIC_API_MODE=mock.
// L'état est gardé en mémoire et dans le localStorage du navigateur : c'est une démo, pas une base de données.

import type { StorePlan } from "@/lib/store-schema";
import { samplePlan, seedAssets, seedMetrics, seedRecommendations, seedStores } from "./fixtures";
import type {
  Affiliate, Asset, ChatChange, ChatMessage, GenerateStoreInput, Invoice, Job, JobStepKey, Preview,
  Recommendation, ShopConnection, Store, StoreMetrics, StoreVersion, Subscription, Usage, User,
} from "./types";
import { ApiClientError } from "./errors";

type State = {
  user: User | null;
  stores: Store[];
  jobs: (Job & { startedAt: number; durationMs: number })[];
  messages: ChatMessage[];
  versions: (StoreVersion & { snapshot: Pick<Store, "theme" | "plan"> })[];
  assets: Asset[];
  recommendations: Recommendation[];
  connections: ShopConnection[];
  subscription: Subscription;
  affiliate: Affiliate | null;
  ai: { spent: number; windowStart: number; blockedUntil: number | null; sessionStart?: number | null; sessionSpent?: number }; // budget IA simulé (euros)
};

const KEY = "vitrio-mock-v2";
const iso = () => new Date().toISOString();
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

const demoUser: User = {
  id: "user_demo",
  email: "demo@vigenia.com",
  firstName: "Alex",
  avatarUrl: null,
  emailVerified: true,
  plan: "free",
  createdAt: new Date(Date.now() - 40 * 86_400_000).toISOString(),
};

function initialState(): State {
  return {
    user: demoUser,
    stores: clone(seedStores),
    jobs: [],
    messages: [],
    versions: seedStores.map((s) => ({ id: uid("ver"), storeId: s.id, label: "Version initiale", createdAt: s.createdAt, snapshot: { theme: s.theme, plan: s.plan } })),
    assets: seedStores.flatMap((s) => seedAssets(s.id)),
    recommendations: seedStores.flatMap((s) => seedRecommendations(s.id)),
    connections: [{ id: "conn_1", shopDomain: "oree-paris.myshopify.com", shopName: "Orée Paris", status: "active", connectedAt: seedStores[0].createdAt }],
    subscription: { plan: "free", status: "active", interval: null, renewsAt: null, cancelAtPeriodEnd: false },
    affiliate: null,
    ai: { spent: 0.3, windowStart: Date.now() - 2 * 86_400_000, blockedUntil: null },
  };
}

let state: State | null = null;

function load(): State {
  if (state) return state;
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    state = raw ? { ...initialState(), ...(JSON.parse(raw) as Partial<State>) } : initialState();
  } catch {
    state = initialState();
  }
  return state;
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // stockage indisponible (navigation privée) : l'état reste en mémoire
  }
}

function notFound(): never {
  throw new ApiClientError(404, "not_found", "Introuvable.");
}

function requireUser(): User {
  const s = load();
  if (!s.user) throw new ApiClientError(401, "unauthenticated", "Connecte-toi pour continuer.");
  return s.user;
}

export const ok = async (ms = 300) => { await wait(ms); };

export function resetDemo() {
  state = initialState();
  save();
}

// Auth (démo) : Shopify crée le compte et relie la boutique ; Google crée le compte sans boutique.
export async function loginWithShopify(shop: string) {
  await wait(700);
  const s = load();
  const domain = shop.includes(".") ? shop : `${shop}.myshopify.com`;
  s.user = s.user ?? { ...demoUser, firstName: "Alex" };
  if (!s.connections.some((c) => c.shopDomain === domain && c.status === "active")) {
    s.connections.push({ id: uid("conn"), shopDomain: domain, shopName: domain.split(".")[0], status: "active", connectedAt: iso() });
  }
  save();
}
export async function loginWithGoogle() {
  await wait(500);
  const s = load();
  s.user = s.user ?? { ...demoUser, firstName: "Alex" };
  save();
}
export async function loginWithEmail(email: string) {
  await wait(700);
  const s = load();
  s.user = s.user ?? { ...demoUser, email, firstName: email.split("@")[0].replace(/[^a-z]/gi, " ").trim().split(" ")[0] || "toi" };
  save();
}
export async function logout() {
  await wait(200);
  const s = load();
  s.user = null;
  save();
}
// Mêmes règles que le serveur (lib/server/budget.ts) : crédit toutes les 5 h et limite par semaine, selon l'offre.
const AI_LIMITS = { free: { session: 0, week: 0 }, pro: { session: 1, week: 3 }, agency: { session: 2, week: 7 } } as const;
const limits = () => AI_LIMITS[load().subscription.plan];
const SESSION_MS = 5 * 3_600_000;
function aiStatus() {
  const s = load();
  const now = Date.now();
  if (s.ai.blockedUntil && s.ai.blockedUntil > now) return s.ai;
  if (s.ai.blockedUntil || s.ai.windowStart < now - 7 * 86_400_000) s.ai = { spent: 0, windowStart: now, blockedUntil: null, sessionStart: null, sessionSpent: 0 };
  if (s.ai.sessionStart && s.ai.sessionStart + SESSION_MS <= now) { s.ai.sessionStart = null; s.ai.sessionSpent = 0; }
  return s.ai;
}
const waitText = (until: number) => {
  const min = Math.max(1, Math.ceil((until - Date.now()) / 60_000));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${String(min % 60).padStart(2, "0")}` : ""}`;
};
function assertAi() {
  if (load().subscription.plan === "free") throw new ApiClientError(402, "subscription_required", "Choisis ton offre pour utiliser l'IA (sans engagement).");
  const a = aiStatus();
  const l = limits();
  const upsell = load().subscription.plan === "agency" ? "" : " Passe à l'offre supérieure pour plus d'IA.";
  const e = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: n % 1 ? 2 : 0 });
  if (a.blockedUntil) throw new ApiClientError(429, "ai_budget_blocked", `Tu as atteint ta limite d'IA de la semaine (${e(l.week)} €). Elle se débloque dans ${waitText(a.blockedUntil)}.${upsell}`);
  if (a.sessionStart && (a.sessionSpent ?? 0) >= l.session) {
    throw new ApiClientError(429, "ai_session_blocked", `Tu as utilisé ton crédit d'IA (${e(l.session)} €) pour ces 5 heures. Il se recharge dans ${waitText(a.sessionStart + SESSION_MS)}.${upsell}`);
  }
}
function chargeAi(eur: number) {
  const a = aiStatus();
  a.spent = +(a.spent + eur).toFixed(2);
  a.sessionStart = a.sessionStart ?? Date.now();
  a.sessionSpent = +((a.sessionSpent ?? 0) + eur).toFixed(2);
  if (a.spent >= limits().week) Object.assign(a, { blockedUntil: Date.now() + 86_400_000, spent: 0, sessionStart: null, sessionSpent: 0 });
  save();
}

export function usage(): Usage {
  const s = load();
  const quota = { free: [20, 10, 1], pro: [150, 100, 999], agency: [400, 300, 999] }[s.subscription.plan];
  return {
    conversations: { used: s.messages.filter((m) => m.role === "user").length + 4, limit: quota[0] },
    images: { used: s.assets.filter((a) => a.prompt).length, limit: quota[1] },
    stores: { used: s.stores.length, limit: quota[2] },
    resetsAt: new Date(Date.now() + 12 * 86_400_000).toISOString(),
    aiBudget: (() => {
      const a = aiStatus();
      return {
        spentEur: a.blockedUntil ? limits().week : a.spent,
        limitEur: limits().week,
        blockedUntil: a.blockedUntil ? new Date(a.blockedUntil).toISOString() : null,
        resetsAt: new Date(a.blockedUntil ?? a.windowStart + 7 * 86_400_000).toISOString(),
        session: {
          spentEur: a.sessionStart ? a.sessionSpent ?? 0 : 0,
          limitEur: limits().session,
          hours: 5,
          resetsAt: a.sessionStart ? new Date(a.sessionStart + SESSION_MS).toISOString() : null,
          blockedUntil: a.sessionStart && (a.sessionSpent ?? 0) >= limits().session ? new Date(a.sessionStart + SESSION_MS).toISOString() : null,
        },
      };
    })(),
  };
}
export async function getMe() {
  await wait(150);
  return { user: requireUser(), usage: usage() };
}
export async function updateMe(input: Partial<User>) {
  await wait();
  const s = load();
  s.user = { ...requireUser(), ...input };
  save();
  return { user: s.user };
}

// Shopify
export async function listConnections() {
  await wait(200);
  return { connections: load().connections };
}
export async function connectShop(shop: string) {
  await wait(900);
  const s = load();
  const domain = shop.includes(".") ? shop : `${shop}.myshopify.com`;
  s.connections.push({ id: uid("conn"), shopDomain: domain, shopName: domain.split(".")[0], status: "active", connectedAt: iso() });
  save();
}
export async function disconnectShop(id: string) {
  await wait();
  const s = load();
  s.connections = s.connections.filter((c) => c.id !== id);
  save();
}

// Jobs : la progression est calculée à partir du temps écoulé.
const GENERATE_STEPS: { key: JobStepKey; label: string }[] = [
  { key: "strategy", label: "Analyse du marché et de la promesse" },
  { key: "brand", label: "Identité de marque" },
  { key: "pages", label: "Page d'accueil, FAQ et pages" },
  { key: "product", label: "Fiche produit et SEO" },
  { key: "images", label: "Visuels" },
  { key: "theme", label: "Réglages du thème" },
];

function newJob(storeId: string, kind: Job["kind"], steps: { key: JobStepKey; label: string }[], durationMs: number) {
  const job = {
    id: uid("job"), storeId, kind, status: "queued" as const, progress: 0,
    steps: steps.map((st) => ({ ...st, status: "pending" as const })),
    error: null, createdAt: iso(), finishedAt: null, startedAt: Date.now(), durationMs,
  };
  load().jobs.push(job);
  save();
  return job;
}

function tick(job: State["jobs"][number]): Job {
  const s = load();
  if (job.status === "succeeded" || job.status === "failed") return job;
  const p = Math.min(1, (Date.now() - job.startedAt) / job.durationMs);
  job.progress = Math.round(p * 100);
  job.status = p >= 1 ? "succeeded" : "running";
  const doneCount = Math.floor(p * job.steps.length);
  job.steps = job.steps.map((st, i) => ({ ...st, status: i < doneCount ? "done" : i === doneCount && p < 1 ? "running" : st.status === "done" ? "done" : p >= 1 ? "done" : "pending" }));
  if (job.status === "succeeded") {
    job.finishedAt = iso();
    const store = s.stores.find((x) => x.id === job.storeId);
    if (store && job.kind === "generate" && (job as { teaser?: boolean }).teaser) {
      const p = samplePlan(store.name, store.niche);
      store.status = "locked";
      store.teaser = { tagline: p.brand.tagline, heroTitle: p.homepage.heroTitle, heroSubtitle: p.homepage.heroSubtitle, productTitle: p.product.title, price: p.product.price, benefits: p.homepage.benefits.slice(0, 3), image: "/showcase/delie.jpg" };
      store.updatedAt = iso();
    } else if (store && job.kind === "generate") {
      store.status = "ready";
      const o = demoOverride() as Record<string, Record<string, unknown>> | null;
      const base = samplePlan(store.name, store.niche);
      if (o?.brand?.colors) store.theme = { ...store.theme, colors: o.brand.colors as Store["theme"]["colors"] };
      store.plan = { ...base, brand: { ...base.brand, ...o?.brand, colors: store.theme.colors }, homepage: { ...base.homepage, ...o?.homepage }, product: { ...base.product, ...o?.product }, ...(o?.reviews ? { reviews: o.reviews as unknown as StorePlan["reviews"] } : {}) } as StorePlan;
      store.updatedAt = iso();
      s.versions.push({ id: uid("ver"), storeId: store.id, label: "Version initiale", createdAt: iso(), snapshot: { theme: store.theme, plan: store.plan } });
      // Vidéo de démo : une vraie boutique complète (plan, thème, photos) peut être imposée telle quelle.
      const full = (o as { full?: { theme: Store["theme"]; plan: StorePlan; assets: { kind: string; url: string; w: number; h: number }[] } } | null)?.full;
      if (full) {
        store.theme = full.theme; store.plan = full.plan; store.name = full.plan.brand.name;
        s.assets.push(...full.assets.map((a, i) => ({ id: `${store.id}_r${i}`, storeId: store.id, kind: a.kind, slot: a.url.split("/").pop()!.split("-")[0], url: a.url, width: a.w, height: a.h, prompt: null, createdAt: iso() }) as unknown as Asset));
      } else s.assets.push(...seedAssets(store.id));
      s.recommendations.push(...seedRecommendations(store.id));
    }
    if (store && job.kind === "publish") {
      store.status = "published";
      store.liveUrl = store.liveUrl ?? `https://${store.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "ma-boutique"}.myshopify.com`;
      store.updatedAt = iso();
    }
    if (job.kind === "image") {
      s.assets.unshift({ ...seedAssets(job.storeId)[2], id: uid("asset"), prompt: "Image générée", createdAt: iso() });
    }
  }
  save();
  return job;
}

export async function getJob(id: string) {
  await wait(120);
  const job = load().jobs.find((j) => j.id === id) ?? notFound();
  return { job: clone(tick(job)) as Job };
}

// Boutiques
export async function listStores() {
  await wait(250);
  requireUser();
  const s = load();
  s.jobs.forEach(tick);
  return { stores: clone(s.stores).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) };
}

const ACCENTS = ["#2563eb", "#ff4d8d", "#ef4444", "#f97316", "#7c3aed", "#06b6d4", "#e11d48"];

const NAMES = ["Nova", "Maison Lune", "Atelier Brume", "Nordé", "Sable & Sel", "Kōra", "Ombre Douce", "Halo"];
// Démo seulement : contenu de boutique imposé pour les vidéos de présentation (clé localStorage « vg-demo-plan »).
function demoOverride(): { brand?: { name?: string; colors?: Store["theme"]["colors"] } } & Record<string, unknown> | null {
  try { return JSON.parse(localStorage.getItem("vg-demo-plan") ?? "null"); } catch { return null; }
}

function guessName(_brief: string, url?: string) {
  const o = demoOverride();
  if (o?.brand?.name) return o.brand.name;
  if (url) {
    const host = new URL(url).hostname.replace(/^(www|fr|de|es|it|m)\./, "").split(".")[0];
    // Lien fournisseur (AliExpress, Amazon…) : la boutique a sa propre marque.
    if (!/aliexpress|amazon|temu|alibaba|cjdropshipping/i.test(host)) return host.charAt(0).toUpperCase() + host.slice(1, 14);
  }
  return NAMES[load().stores.length % NAMES.length];
}

// Démo : un lien produit donne un aperçu (comme en production avec la clé de lecture) ;
// une adresse contenant « bloque » simule un site qui refuse la lecture.
export async function checkLink(url: string) {
  await wait(700);
  if (/bloque/i.test(url)) return { ok: false as const, reason: "Ce site bloque la lecture automatique de sa page.", protectedSite: true };
  const slug = decodeURIComponent(new URL(url).pathname.split("/").filter(Boolean).pop() ?? "").replace(/\.html?$/, "").replace(/[-_]+/g, " ").replace(/\d{6,}/g, "").trim();
  return { ok: true as const, title: slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : "Produit importé", image: null };
}

export async function createStore(input: GenerateStoreInput) {
  await wait(500);
  requireUser();
  const s = load();
  const teaser = s.subscription.plan === "free"; // sans abonnement : boutique d'aperçu floutée
  if (!teaser) { assertAi(); chargeAi(0.4); }
  const accent = demoOverride()?.brand?.colors?.accent ?? ACCENTS[s.stores.length % ACCENTS.length];
  const store: Store = {
    id: uid("store"),
    name: guessName(input.brief, input.productUrl),
    niche: input.brief.slice(0, 60),
    language: input.language,
    mode: input.mode,
    status: "generating",
    shopConnectionId: input.shopConnectionId ?? s.connections[0]?.id ?? null,
    theme: { colors: { primary: "#1d1d22", accent, background: "#faf8f5" }, headingFont: "Instrument Serif", bodyFont: "DM Sans", heroLayout: (demoOverride()?.heroLayout as Store["theme"]["heroLayout"]) ?? (["left", "right", "center"] as const)[s.stores.length % 3] },
    plan: null,
    previewUrl: null,
    liveUrl: null,
    createdAt: iso(),
    updatedAt: iso(),
  };
  s.stores.unshift(store);
  const job = newJob(store.id, "generate", teaser ? GENERATE_STEPS.slice(0, 3) : GENERATE_STEPS, teaser ? 5_000 : 14_000);
  if (teaser) (job as { teaser?: boolean }).teaser = true;
  save();
  return { store: clone(store), job: clone(job) as Job };
}

export async function getStore(id: string) {
  await wait(150);
  const s = load();
  s.jobs.filter((j) => j.storeId === id).forEach(tick);
  const store = s.stores.find((x) => x.id === id) ?? notFound();
  const active = [...s.jobs].reverse().find((j) => j.storeId === id && (j.kind === "generate" || j.kind === "publish") && (j.status === "queued" || j.status === "running"));
  return { store: clone(store), activeJob: active ? (clone(active) as Job) : null };
}

export async function updateStore(id: string, input: Partial<Pick<Store, "name" | "theme" | "plan" | "supplierUrl">>) {
  await wait();
  const s = load();
  const store = s.stores.find((x) => x.id === id) ?? notFound();
  Object.assign(store, input, { updatedAt: iso() });
  s.versions.push({ id: uid("ver"), storeId: id, label: "Modification manuelle", createdAt: iso(), snapshot: { theme: store.theme, plan: store.plan } });
  save();
  return { store: clone(store) };
}

export async function deleteStore(id: string) {
  await wait();
  const s = load();
  s.stores = s.stores.filter((x) => x.id !== id);
  save();
}

export async function publishStore(id: string) {
  await wait(300);
  const s = load();
  const store = s.stores.find((x) => x.id === id) ?? notFound();
  if (!store.shopConnectionId && !s.connections.length) {
    throw new ApiClientError(409, "no_shop", "Connecte d'abord une boutique Shopify dans les paramètres.");
  }
  store.status = "publishing";
  const job = newJob(id, "publish", [
    { key: "product", label: "Produit, prix et images" },
    { key: "publish", label: "Mise en vente" },
    { key: "theme", label: "Installation du thème Vigenia" },
  ], 9_000);
  save();
  return { job: clone(job) as Job };
}

export async function listVersions(id: string) {
  await wait(150);
  return { versions: load().versions.filter((v) => v.storeId === id).map(({ snapshot: _snapshot, ...v }) => v).reverse() };
}

export async function restoreVersion(id: string, versionId: string) {
  await wait();
  const s = load();
  const store = s.stores.find((x) => x.id === id) ?? notFound();
  const v = s.versions.find((x) => x.id === versionId) ?? notFound();
  Object.assign(store, clone(v.snapshot), { updatedAt: iso() });
  save();
  return { store: clone(store) };
}

// Chat : règles simples qui imitent ce que fera l'IA.
export async function listMessages(storeId: string) {
  await wait(150);
  const s = load();
  const msgs = s.messages.filter((m) => m.storeId === storeId);
  if (!msgs.length) {
    const store = s.stores.find((x) => x.id === storeId);
    return {
      messages: [{
        id: "welcome", storeId, role: "assistant" as const, changes: [], createdAt: store?.createdAt ?? iso(),
        content: `Ta boutique ${store?.name ?? ""} est prête. Demande-moi n'importe quelle modification : un texte, une couleur, une offre, une section.`,
      }],
    };
  }
  return { messages: msgs };
}

export async function sendMessage(storeId: string, content: string) {
  await wait(1100);
  const s = load();
  const store = s.stores.find((x) => x.id === storeId) ?? notFound();
  if (!store.plan) throw new ApiClientError(409, "conflict", "La boutique est encore en cours de génération.");
  assertAi();
  chargeAi(0.07);
  const plan = store.plan;
  const t = content.toLowerCase();
  const changes: ChatChange[] = [];
  let reply = "C'est noté. Je n'ai rien modifié pour l'instant : peux-tu préciser la section concernée (accueil, fiche produit, FAQ) ?";

  if (/couleur|color/.test(t)) {
    const before = store.theme.colors.accent;
    const after = ACCENTS[(ACCENTS.indexOf(before) + 1) % ACCENTS.length];
    store.theme = { ...store.theme, colors: { ...store.theme.colors, accent: after } };
    plan.brand.colors.accent = after;
    changes.push({ path: "theme.colors.accent", label: "Couleur principale", before, after });
    reply = "J'ai changé la couleur principale. Elle s'applique aux boutons, aux liens et aux badges.";
  } else if (/bundle|lot|offre/.test(t)) {
    const before = plan.strategy.offers.join(" · ");
    if (!plan.strategy.offers.some((o) => /lot de 3/i.test(o))) plan.strategy.offers.push("Lot de 3 à −20 %");
    changes.push({ path: "strategy.offers", label: "Offres", before, after: plan.strategy.offers.join(" · ") });
    reply = "J'ai ajouté le lot de 3 à −20 % sous le prix de la fiche produit. C'est l'offre qui fait le plus monter le panier moyen sur ce type de produit.";
  } else if (/premium|luxe|haut de gamme/.test(t)) {
    const before = plan.homepage.heroTitle;
    plan.homepage.heroTitle = "L'essentiel, rien de plus.";
    plan.homepage.heroSubtitle = "Une formule courte, une fabrication soignée, un rituel qui dure.";
    changes.push({ path: "homepage.heroTitle", label: "Titre d'accueil", before, after: plan.homepage.heroTitle });
    reply = "J'ai réécrit l'accroche avec un ton plus sobre et plus premium. Les phrases sont plus courtes et il n'y a plus de superlatifs.";
  } else if (/titre|court/.test(t)) {
    const before = plan.product.title;
    plan.product.title = plan.product.title.split("—")[0].trim();
    changes.push({ path: "product.title", label: "Titre produit", before, after: plan.product.title });
    reply = "Titre produit raccourci : il tient maintenant sur une ligne sur mobile.";
  } else if (/faq|question/.test(t)) {
    const q = { question: "Combien de temps dure un stick ?", answer: "Environ 3 mois en usage quotidien." };
    plan.faq.push(q);
    changes.push({ path: "faq", label: "FAQ", before: `${plan.faq.length - 1} questions`, after: `${plan.faq.length} questions` });
    reply = "J'ai ajouté une question sur la durée d'utilisation, l'une des plus fréquentes avant achat.";
  }

  store.updatedAt = iso();
  const userMessage: ChatMessage = { id: uid("msg"), storeId, role: "user", content, changes: [], createdAt: iso() };
  const assistantMessage: ChatMessage = { id: uid("msg"), storeId, role: "assistant", content: reply, changes, createdAt: iso() };
  if (!s.messages.some((m) => m.storeId === storeId)) {
    s.messages.push({ id: uid("msg"), storeId, role: "assistant", changes: [], createdAt: store.createdAt, content: `Ta boutique ${store.name} est prête. Demande-moi n'importe quelle modification : un texte, une couleur, une offre, une section.` });
  }
  s.messages.push(userMessage, assistantMessage);
  if (changes.length) s.versions.push({ id: uid("ver"), storeId, label: changes.map((c) => c.label).join(", "), createdAt: iso(), snapshot: clone({ theme: store.theme, plan }) });
  save();
  return { userMessage, assistantMessage, store: clone(store) };
}

// Images
export async function listAssets(storeId: string) {
  await wait(200);
  const s = load();
  s.jobs.filter((j) => j.storeId === storeId && j.kind === "image").forEach(tick);
  return { assets: clone(s.assets.filter((a) => a.storeId === storeId)) };
}
export async function generateAsset(storeId: string, _input: { prompt: string }) {
  await wait(300);
  const job = newJob(storeId, "image", [{ key: "images", label: "Génération de l'image" }], 5_000);
  return { job: clone(job) as Job };
}
export async function regenerateImages(storeId: string) {
  await wait(300);
  const job = newJob(storeId, "image", [{ key: "images", label: "Nouvelles photos de la boutique" }], 6_000);
  return { job: clone(job) as Job };
}
export async function uploadAsset(storeId: string, file: File) {
  const url = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
  const asset: Asset = { id: uid("asset"), storeId, kind: "upload", url, width: 0, height: 0, prompt: null, createdAt: iso() };
  load().assets.unshift(asset);
  save();
  return { asset };
}
export async function deleteAsset(id: string) {
  await wait(200);
  const s = load();
  s.assets = s.assets.filter((a) => a.id !== id);
  save();
}

// Pilotage
export async function getMetrics(storeId: string, range: StoreMetrics["range"]) {
  await wait(250);
  const store = load().stores.find((x) => x.id === storeId);
  return seedMetrics(store?.status === "published" ? storeId : "none", range);
}
export async function listRecommendations(storeId: string) {
  await wait(250);
  const s = load();
  const store = s.stores.find((x) => x.id === storeId);
  return {
    recommendations: clone(s.recommendations.filter((r) => r.storeId === storeId)),
    insight: store?.status === "published"
      ? { storeId, createdAt: iso(), summary: "Ta fiche produit convertit bien sur ordinateur (4,1 %) mais deux fois moins sur mobile, qui représente 68 % des visites. La priorité de la semaine : rendre le bouton d'achat visible sans défiler." }
      : null,
  };
}
export async function setRecommendation(id: string, status: Recommendation["status"]) {
  await wait(400);
  const s = load();
  const r = s.recommendations.find((x) => x.id === id) ?? notFound();
  if (status === "applied") {
    assertAi();
    chargeAi(0.07);
  }
  r.status = status;
  save();
  const store = s.stores.find((x) => x.id === r.storeId) ?? notFound();
  return { recommendation: clone(r), store: clone(store) };
}

// Facturation
const MOCK_OFFER_END = new Date(Date.now() + 47 * 3_600_000 + 12 * 60_000).toISOString();
export async function getBilling() {
  await wait(250);
  const s = load();
  const invoices: Invoice[] = s.subscription.plan === "free" ? [] : [
    { id: "inv_1", number: "SHP-0001", amount: s.subscription.plan === "pro" ? 3900 : 7900, currency: "EUR", status: "paid", pdfUrl: "#", createdAt: iso() },
  ];
  return { subscription: clone(s.subscription), usage: usage(), invoices, offerEndsAt: s.subscription.plan === "free" ? MOCK_OFFER_END : null, offerKind: s.subscription.plan === "free" ? ("launch" as const) : null };
}
export async function checkout(plan: "pro" | "agency") {
  await wait(700);
  const s = load();
  s.subscription = { plan, status: "active", interval: "month", renewsAt: new Date(Date.now() + 30 * 86_400_000).toISOString(), cancelAtPeriodEnd: false, amount: plan === "pro" ? 3900 : 7900 };
  if (s.user) s.user.plan = plan;
  save();
  return { url: "/app?checkout=success" };
}

// Affiliation
export async function getAffiliate() {
  await wait(200);
  return { affiliate: clone(load().affiliate) };
}
export async function joinAffiliate(payoutEmail: string) {
  await wait(500);
  const s = load();
  const code = (s.user?.firstName ?? "ami").toLowerCase().replace(/[^a-z]/g, "") + "30";
  s.affiliate = {
    code,
    link: `${typeof window !== "undefined" ? window.location.origin : ""}/r/${code}`,
    commissionRate: 0.3,
    stats: { clicks: 0, signups: 0, paidCustomers: 0, earned: 0, pending: 0 },
    payoutEmail,
  };
  save();
  return { affiliate: clone(s.affiliate) };
}

// Outils gratuits
export async function runTool<T>(tool: string, input: Record<string, string>): Promise<{ result: T }> {
  await wait(900);
  const name = input.productName || input.brandName || input.niche || "ton produit";
  const results: Record<string, unknown> = {
    "product-description": {
      html: `<p><strong>${name}</strong> : ${input.details || "un produit pensé pour le quotidien"}.</p><ul><li>Conçu pour durer</li><li>Livré en 48 h</li><li>Satisfait ou remboursé 30 jours</li></ul>`,
    },
    "store-name": { names: ["Maison Lune", "Atelier Brume", "Nordé", "Sable & Sel", "Kōra", "Ombre Douce"] },
    slogan: { slogans: [`${name}, tout simplement.`, `Le quotidien, en mieux.`, `Fait pour durer.`, `Moins, mais mieux.`] },
    faq: {
      items: [
        { question: `Comment utiliser ${name} ?`, answer: "Une application par jour suffit." },
        { question: "Quels sont les délais de livraison ?", answer: "48 à 72 h en France métropolitaine." },
        { question: "Puis-je le retourner ?", answer: "Oui, pendant 30 jours." },
      ],
    },
    "tiktok-ideas": {
      ideas: [
        { hook: `Je ne pensais pas qu'un ${name} changerait autant mes soirées`, scene: "Plan serré sur le produit, puis toi qui l'utilises dans ton salon", caption: "Le petit détail qui change tout ✨ #routine #cosy" },
        { hook: "Avant / après en 5 secondes", scene: "Même pièce filmée sans puis avec le produit", caption: "La différence se voit tout de suite #avantapres" },
        { hook: "3 raisons de l'adopter", scene: "Trois plans courts, un texte à l'écran par raison", caption: "Tu en penses quoi ? #astuce" },
      ],
    },
    "instagram-caption": {
      captions: [`Nouveau : ${name} 🌿\nPensé pour ton quotidien, fait pour durer.\n\n#nouveauté #faitmain #lifestyle`, `Ton moment à toi commence ici ✨\nDécouvre ${name} en lien dans la bio.\n\n#cosy #selfcare #shopping`],
    },
  };
  if (!(tool in results)) throw new ApiClientError(404, "not_found", "Outil inconnu.");
  return { result: results[tool] as T };
}

// Aperçu sans compte (démo) : prêt au bout de 4 secondes.
const PREVIEWS_KEY = "vg-demo-previews";
type DemoPreview = { id: string; brief: string; at: number; storeId?: string };
const loadPreviews = (): DemoPreview[] => { try { return JSON.parse(localStorage.getItem(PREVIEWS_KEY) ?? "[]"); } catch { return []; } };
const savePreviews = (l: DemoPreview[]) => { try { localStorage.setItem(PREVIEWS_KEY, JSON.stringify(l)); } catch { /* stockage indisponible */ } };

export async function createPreview(input: { mode: "start" | "link"; brief?: string; productUrl?: string }) {
  await wait(400);
  const p = { id: crypto.randomUUID(), brief: input.brief || input.productUrl || "Mon produit", at: Date.now() };
  savePreviews([p, ...loadPreviews()].slice(0, 10));
  return { id: p.id };
}

function demoPreview(p: DemoPreview): Preview {
  const ready = Date.now() - p.at > 4000;
  return {
    id: p.id, status: ready ? "ready" : "generating", name: ready ? guessName(p.brief) : null, error: null, claimed: !!p.storeId,
    theme: ready ? { colors: { primary: "#2a2117", accent: "#d2553b", background: "#fbf6ee" }, headingFont: "Fraunces", bodyFont: "DM Sans", heroLayout: "left", style: "lifestyle" } : null,
    teaser: ready ? { tagline: "Pensé pour ton quotidien", heroTitle: "Le confort, sans compromis.", heroSubtitle: "Un produit simple, beau et bien fait.", productTitle: guessName(p.brief), price: "29.90", benefits: [{ title: "Livré vite", text: "Expédié sous 48 h." }, { title: "Retours faciles", text: "30 jours pour changer d'avis." }, { title: "Bien fait", text: "Des matériaux choisis." }], image: null } : null,
  };
}

export async function getPreview(id: string) {
  await wait(200);
  const p = loadPreviews().find((x) => x.id === id);
  if (!p) notFound();
  return { preview: demoPreview(p) };
}

export async function claimPreview(id: string) {
  await wait(300);
  requireUser();
  const list = loadPreviews();
  const p = list.find((x) => x.id === id);
  if (!p) notFound();
  const s = load();
  const existing = p.storeId && s.stores.find((x) => x.id === p.storeId);
  if (existing) return { store: clone(existing) };
  const d = demoPreview(p);
  const store: Store = {
    id: uid("store"), name: d.name ?? "Ma boutique", niche: p.brief.slice(0, 60), language: "français", mode: "start", status: "locked",
    shopConnectionId: null, theme: d.theme!, teaser: d.teaser, plan: null, previewUrl: null, liveUrl: null, createdAt: iso(), updatedAt: iso(),
  };
  s.stores.unshift(store);
  save();
  p.storeId = store.id;
  savePreviews(list);
  return { store: clone(store) };
}
