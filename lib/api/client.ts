// Fonctions d'appel au back-end. Une fonction = une route de docs/BACKEND.md.
// En mode "mock" (par défaut tant que le back-end n'existe pas), tout passe par lib/api/mock.ts.

import { ApiClientError } from "./errors";
import * as mock from "./mock";
import type {
  Affiliate, ApiError, Asset, ChatMessage, GenerateStoreInput, Insight, Invoice, Job, Preview,
  Recommendation, ShopConnection, Store, StoreMetrics, StoreVersion, Subscription, Usage, User,
} from "./types";

export const API_MODE = (process.env.NEXT_PUBLIC_API_MODE ?? "mock") as "mock" | "live";

export { ApiClientError };

async function request<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(path, {
    credentials: "include",
    ...rest,
    headers: { ...(json !== undefined ? { "content-type": "application/json" } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  if (res.status === 204) return undefined as T;
  const body = (await res.json().catch(() => null)) as T | ApiError | null;
  if (!res.ok) {
    const err = (body as ApiError | null)?.error;
    const fallback = res.status === 504 ? "Le serveur a mis trop de temps à répondre. Réessaie dans un instant." : `Une erreur est survenue (code ${res.status}).`;
    throw new ApiClientError(res.status, err?.code ?? "unknown", err?.message ?? fallback, err?.field);
  }
  return body as T;
}

const live = API_MODE === "live";

// Auth et compte : connexion uniquement via Shopify ou Google.
export const shopifyLoginUrl = (shop: string, next = "/app") => `/api/shopify/install?shop=${encodeURIComponent(shop)}&next=${encodeURIComponent(next)}`;
export const googleAuthUrl = (next = "/app", ref?: string) =>
  live ? `/api/auth/google?next=${encodeURIComponent(next)}${ref ? `&ref=${encodeURIComponent(ref)}` : ""}` : `/connecter-shopify?next=${encodeURIComponent(next)}&demo=google`;
// En mode démo, « se connecter avec Shopify » crée directement la session.
export const loginWithShopify = (shop: string, next = "/app") =>
  live ? Promise.resolve(void (window.location.href = shopifyLoginUrl(shop, next))) : mock.loginWithShopify(shop).then(() => void (window.location.href = next));
export const loginWithGoogleDemo = () => mock.loginWithGoogle();
// Lien de connexion par e-mail. En démo, la session est créée directement.
export const sendEmailLink = (email: string, next = "/app", shop?: string) =>
  live ? request<{ loggedIn: boolean }>("/api/auth/email", { method: "POST", json: { email, next, shop } }) : mock.loginWithEmail(email).then(() => (shop ? mock.updateMe({ shopDomain: shop }) : undefined)).then(() => ({ loggedIn: true }));
// Connexion avec le code à 6 chiffres reçu par e-mail (lu sur un autre appareil).
export const verifyEmailCode = (email: string, code: string, shop?: string) =>
  live ? request<void>("/api/auth/email/code", { method: "POST", json: { email, code, shop } }) : mock.loginWithEmail(email).then(() => undefined);
export const logout = () => (live ? request<void>("/api/auth/logout", { method: "POST" }) : mock.logout());
export const getMe = () => (live ? request<{ user: User; usage: Usage }>("/api/me") : mock.getMe());
export const updateMe = (input: Partial<Pick<User, "firstName" | "email" | "avatarUrl" | "shopDomain">>) =>
  live ? request<{ user: User }>("/api/me", { method: "PATCH", json: input }) : mock.updateMe(input);
export const deleteAccount = () =>
  live ? request<void>("/api/me", { method: "DELETE", json: { confirm: "SUPPRIMER" } }) : mock.ok();

// Shopify
export const listConnections = () =>
  live ? request<{ connections: ShopConnection[] }>("/api/shopify/connections") : mock.listConnections();
export const connectShop = (shop: string, next = "/app/parametres#shopify") => (live ? Promise.resolve(void (window.location.href = shopifyLoginUrl(shop, next))) : mock.connectShop(shop));
export const disconnectShop = (id: string) =>
  live ? request<void>(`/api/shopify/connections/${id}`, { method: "DELETE" }) : mock.disconnectShop(id);

// Boutiques
export const listStores = () => (live ? request<{ stores: Store[] }>("/api/stores") : mock.listStores());
export const createStore = (input: GenerateStoreInput) =>
  live ? request<{ store: Store; job: Job }>("/api/stores", { method: "POST", json: input }) : mock.createStore(input);
export type LinkCheck = { ok: true; title: string; image: string | null } | { ok: false; reason: string; protectedSite: boolean };
export const checkLink = (url: string) =>
  live ? request<LinkCheck>("/api/links/check", { method: "POST", json: { url } }) : mock.checkLink(url);
export const getStore = (id: string) => (live ? request<{ store: Store; activeJob: Job | null; lastError?: string | null; lastPublishError?: string | null }>(`/api/stores/${id}`) : mock.getStore(id));
export const updateStore = (id: string, input: Partial<Pick<Store, "name" | "theme" | "plan" | "supplierUrl">>) =>
  live ? request<{ store: Store }>(`/api/stores/${id}`, { method: "PATCH", json: input }) : mock.updateStore(id, input);
export const deleteStore = (id: string) => (live ? request<void>(`/api/stores/${id}`, { method: "DELETE" }) : mock.deleteStore(id));
export const publishStore = (id: string, publishTheme: boolean) =>
  live ? request<{ job: Job }>(`/api/stores/${id}/publish`, { method: "POST", json: { publishTheme } }) : mock.publishStore(id);
export const listVersions = (id: string) =>
  live ? request<{ versions: StoreVersion[] }>(`/api/stores/${id}/versions`) : mock.listVersions(id);
export const restoreVersion = (id: string, versionId: string) =>
  live ? request<{ store: Store }>(`/api/stores/${id}/versions/${versionId}/restore`, { method: "POST" }) : mock.restoreVersion(id, versionId);
// Aperçu sans compte (page d'accueil), puis rattachement au compte au moment de débloquer.
export type PreviewInput = { mode: "start" | "link"; brief?: string; productUrl?: string; screenshots?: string[]; language?: string };
export const createPreview = (input: PreviewInput) =>
  live ? request<{ id: string }>("/api/preview", { method: "POST", json: input }) : mock.createPreview(input);
export const getPreview = (id: string) => (live ? request<{ preview: Preview }>(`/api/preview/${id}`) : mock.getPreview(id));
export const claimPreview = (id: string) =>
  live ? request<{ store: Store }>(`/api/preview/${id}/claim`, { method: "POST" }) : mock.claimPreview(id);
export const getJob = (id: string) => (live ? request<{ job: Job }>(`/api/jobs/${id}`) : mock.getJob(id));

// Chat
export const listMessages = (storeId: string) =>
  live ? request<{ messages: ChatMessage[] }>(`/api/stores/${storeId}/messages`) : mock.listMessages(storeId);
export const sendMessage = (storeId: string, content: string) =>
  live
    ? request<{ userMessage: ChatMessage; assistantMessage: ChatMessage; store: Store }>(`/api/stores/${storeId}/messages`, { method: "POST", json: { content } })
    : mock.sendMessage(storeId, content);

// Images
// Option « 5 visuels pub » de « Ma boutique ».
export type AdVisuals = { paid: boolean; visuals: { url: string; hook: string }[] };
export const getAdVisuals = (storeId: string): Promise<AdVisuals> =>
  live ? request<AdVisuals>(`/api/stores/${storeId}/ads`) : Promise.resolve({ paid: false, visuals: [] });
export const createAdVisuals = (storeId: string): Promise<AdVisuals> =>
  live ? request<AdVisuals>(`/api/stores/${storeId}/ads`, { method: "POST" }) : Promise.resolve({ paid: false, visuals: [] });
export const listAssets = (storeId: string) =>
  live ? request<{ assets: Asset[] }>(`/api/stores/${storeId}/assets`) : mock.listAssets(storeId);
export const generateAsset = (storeId: string, input: { prompt: string; kind: Asset["kind"]; aspectRatio: "1:1" | "4:5" | "16:9" }) =>
  live ? request<{ job: Job }>(`/api/stores/${storeId}/assets/generate`, { method: "POST", json: input }) : mock.generateAsset(storeId, input);
export const regenerateImages = (storeId: string) =>
  live ? request<{ job: Job }>(`/api/stores/${storeId}/assets/regenerate`, { method: "POST" }) : mock.regenerateImages(storeId);
export const uploadAsset = (storeId: string, file: File) => {
  if (!live) return mock.uploadAsset(storeId, file);
  const form = new FormData();
  form.append("file", file);
  return request<{ asset: Asset }>(`/api/stores/${storeId}/assets/upload`, { method: "POST", body: form });
};
export const deleteAsset = (id: string) => (live ? request<void>(`/api/assets/${id}`, { method: "DELETE" }) : mock.deleteAsset(id));

// Pilotage
export const getMetrics = (storeId: string, range: StoreMetrics["range"]) =>
  live ? request<StoreMetrics>(`/api/stores/${storeId}/metrics?range=${range}`) : mock.getMetrics(storeId, range);
export const listRecommendations = (storeId: string) =>
  live
    ? request<{ recommendations: Recommendation[]; insight: Insight | null }>(`/api/stores/${storeId}/recommendations`)
    : mock.listRecommendations(storeId);
export const applyRecommendation = (id: string) =>
  live ? request<{ recommendation: Recommendation; store: Store }>(`/api/recommendations/${id}/apply`, { method: "POST" }) : mock.setRecommendation(id, "applied");
export const dismissRecommendation = (id: string) =>
  live ? request<{ recommendation: Recommendation }>(`/api/recommendations/${id}/dismiss`, { method: "POST" }) : mock.setRecommendation(id, "dismissed");

// Facturation
export type BillingExtras = {
  lifetime: { since: string; liteFrom: string; lite: boolean } | null; // offre « À vie »
  upgrade: { endsAt: string; freeDays: number } | null; // après « Ma boutique » : Starter, 1er mois offert
  singleUntil: string | null; // fin des retouches « Ma boutique »
  canExtend: boolean; // +7 jours de retouches possibles
  extendDays: number;
};
export type Billing = { subscription: Subscription; usage: Usage; invoices: Invoice[]; offerEndsAt: string | null; offerKind?: "waitlist" | "launch" | null; discountPercent?: number; discountUntil?: string | null; oneTimePercent?: number; oneTimeUntil?: string | null; extras?: BillingExtras };
export const getBilling = (sync = false): Promise<Billing> =>
  live ? request<Billing>(`/api/billing${sync ? "?sync=1" : ""}`) : mock.getBilling();
// Paiement unique « Ma boutique » pour une boutique d'aperçu.
export const startSingleCheckout = (storeId: string, prefetch = false, adPack = false) =>
  live ? request<{ url: string }>("/api/billing/checkout", { method: "POST", json: { plan: "single", storeId, prefetch, adPack } }) : mock.checkout("pro");
// Paiements « À vie », « +7 jours de retouches » et Starter avec 1er mois offert (après « Ma boutique »).
export const startOneTime = (plan: "lifetime" | "extend" | "upgrade", prefetch = false) =>
  live ? request<{ url: string }>("/api/billing/checkout", { method: "POST", json: { plan, prefetch } }) : mock.checkout("pro");
export const startCheckout = (plan: "pro" | "agency", interval: "month" | "quarter" | "year", prefetch = false) =>
  live ? request<{ url: string }>("/api/billing/checkout", { method: "POST", json: { plan, interval, prefetch } }) : mock.checkout(plan);
// Clic sur « Payer » quand la page de paiement était déjà prête (préparée au survol) : compté dans l'entonnoir.
export const logCheckoutOpened = (plan: "pro" | "agency" | "single" | "lifetime" | "extend" | "upgrade", interval?: "month" | "quarter" | "year") => {
  if (!live) return;
  const payload = JSON.stringify({ plan, interval, opened: true });
  try {
    if (navigator.sendBeacon?.("/api/billing/checkout", new Blob([payload], { type: "application/json" }))) return;
  } catch { /* on passe à fetch */ }
  void fetch("/api/billing/checkout", { method: "POST", body: payload, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
};
export const openBillingPortal = () => (live ? request<{ url: string }>("/api/billing/portal", { method: "POST" }) : Promise.resolve({ url: "/app/abonnement" }));
export const cancelSubscription = (feedback: { reason?: string; wish?: string; details?: string } = {}) => (live ? request<void>("/api/billing/cancel", { method: "POST", json: feedback }) : mock.ok());
// App « Ventes » : clé de l'appareil du fondateur (gardée sur le téléphone) pour ne jamais se reconnecter.
const DEVICE_KEY = "vg-device";
export const ownerHeaders = (): Record<string, string> => {
  try {
    const t = localStorage.getItem(DEVICE_KEY);
    return t ? { "x-owner-device": t } : {};
  } catch {
    return {};
  }
};
export async function getOwnerStats() {
  const s = await request<import("./types").OwnerStats & { deviceToken?: string | null }>("/api/owner/stats", { headers: ownerHeaders() });
  if (s.deviceToken) try { localStorage.setItem(DEVICE_KEY, s.deviceToken); } catch {}
  return s;
}
export const getOwnerStore = (id: string) =>
  request<{ store: Store; email: string | null; assets: Asset[]; jobs: { kind: string; status: string; error: string | null; created_at: string; finished_at: string | null }[] }>(`/api/owner/stores/${id}`, { headers: ownerHeaders() });
export const savePushSubscription = (sub: PushSubscriptionJSON) => request<void>("/api/owner/push", { method: "POST", json: sub, headers: ownerHeaders() });

// Affiliation
export type Referral = { code: string; link: string; friends: number; paid: number; rewards: { status: string; at: string }[] };
export const getReferral = () => (live ? request<{ referral: Referral }>("/api/referral") : Promise.resolve({ referral: { code: "demo-ab12", link: "https://vigenia.com/r/demo-ab12", friends: 0, paid: 0, rewards: [] } as Referral }));
export const getAffiliate = () => (live ? request<{ affiliate: Affiliate | null }>("/api/affiliate") : mock.getAffiliate());
export const joinAffiliate = (payoutEmail: string) =>
  live ? request<{ affiliate: Affiliate }>("/api/affiliate/join", { method: "POST", json: { payoutEmail } }) : mock.joinAffiliate(payoutEmail);

// Public
export const sendContact = (input: { name: string; email: string; topic: string; message: string; website: string }) =>
  live ? request<void>("/api/contact", { method: "POST", json: input }) : mock.ok(600);
// « Parler au créateur » : demande de message, d'appel ou d'e-mail avec le fondateur.
export type FounderRequestInput = { name: string; whatsapp: string; email: string; channel: "message" | "appel" | "email"; day: string; time: string; message: string; source: string; website: string };
export const sendFounderRequest = (input: FounderRequestInput) =>
  live ? request<void>("/api/founder-call", { method: "POST", json: input }) : mock.ok(600);
// ms : temps passé sur le formulaire ; hp : champ caché que seuls les robots remplissent.
export const joinWaitlist = (email: string, brief?: string, guard?: { ms: number; hp: string }) =>
  live ? request<void>("/api/waitlist", { method: "POST", json: { email, brief, ...guard } }) : mock.ok(500);

export const subscribeNewsletter = (email: string) =>
  live ? request<void>("/api/newsletter", { method: "POST", json: { email } }) : mock.ok(400);
export function runTool<T>(tool: string, input: Record<string, string>): Promise<{ result: T }> {
  return live ? request<{ result: T }>(`/api/tools/${tool}`, { method: "POST", json: input }) : mock.runTool<T>(tool, input);
}

// Avis sur Vigenia (publié sur le site après relecture).
export const sendTestimonial = (input: { rating: number; text: string; name: string; role?: string }) =>
  live ? request<{ ok: true }>("/api/testimonials", { method: "POST", json: input }) : mock.ok();

// Boutique d'aperçu débloquée après l'abonnement : lance la génération complète.
// « Qu'est-ce qui te fait hésiter ? » sur l'aperçu (une réponse par aperçu, facultative).
export const sendHesitation = (id: string, reason: string, details?: string) =>
  live ? request<void>(`/api/stores/${id}/hesitation`, { method: "POST", json: { reason, details } }) : mock.ok();

export const unlockStore = (id: string) =>
  live ? request<{ store: Store; job: Job }>(`/api/stores/${id}/unlock`, { method: "POST" }) : mock.ok().then(() => { throw new ApiClientError(400, "demo", "Indisponible en démo."); });

// Ventes : parcours des derniers inscrits (origine, boutique, étape atteinte) et résumé du jour.
export type Journey = {
  email: string; at: string; viaApp?: boolean;
  source: { name: string; device: string; country: string | null; entry: string } | null;
  lastSeen: { at: string; page: string } | null; visits: number;
  store: { id: string; name: string; status: string; image: string | null; count: number } | null;
  done: boolean[]; reached: number; subState: "none" | "active" | "ending" | "ended";
  mails: { kind: string; status: string }[];
};
export type JourneysData = { steps: string[]; rows: Journey[]; today: { signups: number; stops: number[]; visits: number; exits: { page: string; count: number }[] } };
export const getOwnerJourneys = () => request<JourneysData>("/api/owner/journeys", { headers: ownerHeaders() });
export type LivePerson = { id: string; doing: string; email: string | null; source: string | null; device: string | null; country: string | null; pages: number | null; since: string; lastSeen: string; store: { id: string; name: string; status: string } | null; quiz: { step: string; index: number; total: number | null; finished: boolean } | null; checkout: boolean; here: boolean; actions: { at: string; text: string; key?: boolean }[] };
export const getOwnerLive = () => request<{ people: LivePerson[]; gone: LivePerson[] }>("/api/owner/live", { headers: ownerHeaders() });
export type KillList = { total: number; sales: number; best24: number; bestMonth: number; steps: { total: number[]; day: number[]; month: number[] }; done: Record<string, string>; dreams: Record<string, string>; shots?: Record<string, string> };
export const getOwnerKillList = () => request<KillList>("/api/owner/killlist", { headers: ownerHeaders() });
// Capture d'écran d'un palier ou d'un rêve (stockage privé).
export async function uploadKillShot(id: string, file: File): Promise<{ shots: Record<string, string> }> {
  const form = new FormData(); form.append("id", id); form.append("file", file);
  const res = await fetch("/api/owner/killlist", { method: "POST", body: form, headers: ownerHeaders() });
  if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: { message?: string } } | null)?.error?.message ?? "La capture n'a pas pu être envoyée.");
  return res.json();
}
export type FounderRequest = { id: string; name: string; whatsapp: string | null; email: string | null; channel: "message" | "appel" | "email"; preferred_at: string | null; message: string | null; source: string | null; status: "new" | "done"; created_at: string };
export const getOwnerFounderRequests = () => request<{ requests: FounderRequest[] }>("/api/owner/founder-requests", { headers: ownerHeaders() });
export const setFounderRequestStatus = (id: string, status: "new" | "done") => request<void>("/api/owner/founder-requests", { method: "PATCH", json: { id, status }, headers: ownerHeaders() });
export const getOwnerQuiz = () => request<{ started: number; finished: number; stops: Record<string, number>; since?: string }>("/api/owner/quiz", { headers: ownerHeaders() });
export const resetOwnerQuiz = () => request<{ started: number; finished: number; stops: Record<string, number>; since?: string }>("/api/owner/quiz", { method: "POST", headers: ownerHeaders() });
export type CheckoutPerson = { userId: string; email: string; discount: number | null; opens: number; plans: Record<string, number>; first: string; last: string; paid: boolean; stores: { id: string; name: string; status: string }[]; hesitation: { reason: string; details: string | null } | null };
export type OwnerCost = { id: string; name: string; what: string | null; amount_cents: number | null; currency: "EUR" | "USD"; period: "month" | "year" | "usage" | "once"; method: string | null; essential: boolean; last_cents?: number | null; last_currency?: string | null; last_at?: string | null };
export type CostUsage = { previews: number; stores: number; anthropicUsd: number; falUsd: number; apercuUsd?: number; recoUsd?: number; otherUsd?: number };
export type MonthBalance = { revenueCents: number; paid: { name: string; cents: number; currency: string; auto: boolean }[]; upcoming: { name: string; cents: number; currency: string; day: number }[]; paidEurCents: number; upcomingEurCents: number; profitCents: number; profitEndCents: number; usdPerEur: number };
export const getOwnerCosts = () => request<{ costs: OwnerCost[]; usage?: { today: CostUsage; month: CostUsage; since: string | null }; recharges?: Record<string, { cents: number; currency: string; count: number }>; month?: MonthBalance }>("/api/owner/costs", { headers: ownerHeaders() });
export const saveOwnerCost = (c: Omit<OwnerCost, "id" | "last_cents" | "last_currency" | "last_at"> & { id?: string }) => request<{ cost: OwnerCost }>("/api/owner/costs", { method: "POST", headers: ownerHeaders(), json: c });
export const deleteOwnerCost = (id: string) => request<{ ok: boolean }>(`/api/owner/costs?id=${encodeURIComponent(id)}`, { method: "DELETE", headers: ownerHeaders() });
export const getOwnerCheckouts = () => request<{ people: CheckoutPerson[] }>("/api/owner/checkouts", { headers: ownerHeaders() });
export const fillQuizPhotos = () => request<{ made: number; have: number; total: number }>("/api/owner/quiz-photos", { method: "POST", headers: ownerHeaders() });
// Ventes : renvoie tout de suite la dernière réponse gardée sur l'appareil (si elle existe), puis la nouvelle.
export function cachedOwner<T>(key: string, load: () => Promise<T>, onData: (d: T) => void, onError: (e: Error) => void) {
  try { const raw = localStorage.getItem(`vg-cache-${key}`); if (raw) onData(JSON.parse(raw) as T); } catch { /* rien en cache */ }
  load().then((d) => { onData(d); try { localStorage.setItem(`vg-cache-${key}`, JSON.stringify(d)); } catch { /* stockage plein */ } }, (e) => onError(e as Error));
}
