import { json, route } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/owner";
import { db, must } from "@/lib/server/supabase";

// Les questions du quiz, en clair (même ordre que le quiz).
const QUIZ_STEP: Record<string, string> = {
  level: "son niveau en e-commerce", goal: "son objectif", time: "son temps disponible", budget: "son budget", shopify: "s'il a Shopify",
  idea: "s'il a une idée de produit", account: "la création de son compte", big: "la grande catégorie", sub: "la petite catégorie", product: "le choix du produit",
  audience: "à qui vendre", market: "les pays de vente", supply: "la livraison", channel: "où trouver ses clients", price: "le prix de vente", style: "sa boutique préférée (cœur / croix)",
};

// Noms affichés des offres (codes de la base → nom vu par le client).
const PLAN: Record<string, string> = { pro: "Starter", agency: "Pro", single: "Ma boutique", lifetime: "À vie", extend: "+7 jours de retouches", upgrade: "Starter 1er mois offert" };
const INTERVAL: Record<string, string> = { month: " au mois", quarter: " 3 mois", year: " à l'année" };
const HESITATION: Record<string, string> = { price: "trop cher", doubt: "pas sûr que ça marche pour lui", quality: "l'aperçu ne lui plaît pas assez", unclear: "ne comprend pas bien ce qu'il va avoir", later: "regarde juste pour l'instant", other: "autre chose" };
const offer = (plan: string | null, interval: string | null) => `${PLAN[plan ?? ""] ?? plan ?? "?"}${plan === "pro" || plan === "agency" ? INTERVAL[interval ?? ""] ?? "" : ""}`;

// Une page du site, en clair.
function pageName(path: string, storeName?: string) {
  const slug = (p: string) => { const last = p.split("/").filter(Boolean).pop() ?? ""; try { return decodeURIComponent(last).replace(/-/g, " "); } catch { return last; } };
  if (path === "/") return "Page d'accueil";
  if (path === "/quiz" || path.startsWith("/app/quiz")) return "Quiz";
  if (path.startsWith("/apercu/")) return "Son aperçu gratuit";
  if (/^\/app\/boutiques\/[^/]+\/installer/.test(path)) return `Installation sur Shopify${storeName ? ` (« ${storeName} »)` : ""}`;
  if (/^\/app\/boutiques\/[^/]+\/(editeur|studio|pilotage)/.test(path)) return `Retouche sa boutique${storeName ? ` « ${storeName} »` : ""}`;
  if (/^\/app\/boutiques\/[^/]+/.test(path)) return `Son aperçu${storeName ? ` « ${storeName} »` : ""}`;
  if (path.startsWith("/app/boutiques")) return "Liste de ses boutiques";
  if (path.startsWith("/app/abonnement")) return "Page des offres (avant le paiement)";
  if (path === "/app" || path === "/app/") return "Son espace (créer une boutique)";
  if (path.startsWith("/app/")) return `Son espace : ${slug(path)}`;
  if (path.startsWith("/tarifs")) return "Page des prix";
  if (path.startsWith("/inscription")) return "Création du compte";
  if (path.startsWith("/connexion")) return "Connexion";
  if (path.startsWith("/connecter-shopify")) return "Connexion à Shopify";
  if (path.startsWith("/exemples")) return "Exemples de boutiques";
  if (path.startsWith("/demo")) return "Démo";
  if (path.startsWith("/blog/")) return `Article : ${slug(path)}`;
  if (path.startsWith("/questions/")) return `Question : ${slug(path)}`;
  return path;
}

type Action = { at: string; text: string; key?: boolean };

// Ventes · En direct : qui est sur le site en ce moment (actif dans les 3 dernières minutes), ce qu'il fait
// et ses dernières actions ; plus ceux partis dans les 30 dernières minutes, avec leur dernière action.
export const GET = route(async () => {
  await requireOwner();
  const now = Date.now();
  const since = new Date(now - 3 * 60_000).toISOString();
  const left = new Date(now - 30 * 60_000).toISOString();
  const sessions = must(await db().from("site_sessions").select("id, visitor, user_id, entry, path, pages, source, device, country, first_seen, last_seen, trail")
    .eq("excluded", false).gte("last_seen", left).order("last_seen", { ascending: false }).limit(40)) as Record<string, any>[];
  const visitors = sessions.map((s) => s.visitor).filter(Boolean);
  const userIds = [...new Set(sessions.map((s) => s.user_id).filter(Boolean))];
  const recent = new Date(now - 45 * 60_000).toISOString();
  const oldest = sessions.reduce((m, s) => (s.first_seen < m ? s.first_seen : m), new Date(now).toISOString());
  const from = oldest > new Date(now - 12 * 3600_000).toISOString() ? oldest : new Date(now - 12 * 3600_000).toISOString();
  const [quiz, users, stores, events, hes] = await Promise.all([
    visitors.length ? db().from("quiz_runs").select("visitor, last_step, max_index, total, finished, updated_at").in("visitor", visitors).gte("updated_at", recent).order("updated_at", { ascending: false }) : { data: [] },
    userIds.length ? db().from("users").select("id, email, created_at").in("id", userIds) : { data: [] },
    userIds.length ? db().from("stores").select("id, user_id, name, status, created_at").in("user_id", userIds).order("created_at", { ascending: false }) : { data: [] },
    userIds.length ? db().from("revenue_events").select("user_id, kind, plan, billing_interval, created_at").in("user_id", userIds).in("kind", ["checkout", "new", "payment"]).gte("created_at", from) : { data: [] },
    userIds.length ? db().from("hesitations").select("user_id, reason, details, created_at").in("user_id", userIds).gte("created_at", from) : { data: [] },
  ]);
  const people = sessions.map((s) => {
    const q = (quiz.data ?? []).find((x: any) => x.visitor === s.visitor) as any;
    const u = (users.data ?? []).find((x: any) => x.id === s.user_id) as any;
    const mine = (stores.data ?? []).filter((x: any) => x.user_id === s.user_id) as any[];
    const st = mine[0];
    const ev = (events.data ?? []).filter((x: any) => x.user_id === s.user_id && x.created_at >= recent) as any[];
    const path = s.path as string;
    const storeOf = (p: string) => mine.find((x) => p.includes(x.id))?.name as string | undefined;
    // Ce qu'il fait, en une phrase.
    let doing = "Regarde la page d'accueil";
    if (ev.some((e) => e.kind === "new" || e.kind === "payment")) doing = "Vient de payer 🎉";
    else if (path.startsWith("/app/abonnement")) doing = ev.some((e) => e.kind === "checkout") ? "Est sur le choix de l'offre (a déjà ouvert le paiement Stripe)" : "Regarde les offres et les prix";
    else if (/^\/app\/boutiques\/[^/]+/.test(path)) doing = st ? `Regarde son aperçu « ${storeOf(path) ?? st.name} »${st.status === "generating" ? " (en création)" : st.status === "locked" ? " (pas encore payé)" : ""}` : "Regarde sa boutique";
    else if (path.startsWith("/apercu/")) doing = "Regarde son aperçu gratuit";
    else if (path === "/quiz" || path.startsWith("/app/quiz")) doing = q ? (q.finished ? "A fini le quiz, son aperçu se crée" : `Répond au quiz : question ${Math.min(q.max_index + 1, q.total ?? 10)} sur ${q.total ?? 10} (${QUIZ_STEP[q.last_step] ?? q.last_step})`) : "Commence le quiz";
    else if (path.startsWith("/inscription")) doing = "Crée son compte";
    else if (path.startsWith("/connexion")) doing = "Se connecte";
    else if (path.startsWith("/tarifs")) doing = "Regarde la page des prix";
    else if (path.startsWith("/exemples")) doing = "Regarde les exemples de boutiques";
    else if (path.startsWith("/blog")) doing = "Lit un article du blog";
    else if (path === "/app" || path === "/app/") doing = "Est dans son espace (créer une boutique)";
    else if (path !== "/") doing = `Est sur la page ${path}`;

    // Ses dernières actions pendant cette visite : pages vues et moments importants (compte, aperçu, paiement…).
    const start = s.first_seen as string;
    const actions: Action[] = [];
    const trail = (Array.isArray(s.trail) ? s.trail : []) as { p: string; t: string }[];
    for (const t of trail) actions.push({ at: t.t, text: `A ouvert : ${pageName(t.p, storeOf(t.p))}` });
    if (u && u.created_at >= start) actions.push({ at: u.created_at, text: "A créé son compte", key: true });
    for (const x of mine) if (x.created_at >= start) actions.push({ at: x.created_at, text: `A lancé la création de sa boutique « ${x.name} »`, key: true });
    for (const e of (events.data ?? []) as any[]) {
      if (e.user_id !== s.user_id || e.created_at < start) continue;
      if (e.kind === "checkout") actions.push({ at: e.created_at, text: `A ouvert la page de paiement Stripe : ${offer(e.plan, e.billing_interval)}`, key: true });
      else if (e.kind === "new") actions.push({ at: e.created_at, text: `S'est abonné : ${offer(e.plan, e.billing_interval)} 🎉`, key: true });
      else if (e.kind === "payment" && ["single", "lifetime", "extend"].includes(e.plan)) actions.push({ at: e.created_at, text: `A payé : ${offer(e.plan, null)} 🎉`, key: true });
    }
    for (const h of (hes.data ?? []) as any[]) {
      if (h.user_id === s.user_id && h.created_at >= start) actions.push({ at: h.created_at, text: `A répondu « ${HESITATION[h.reason] ?? h.reason} » à « Qu'est-ce qui te fait hésiter ? »${h.details ? ` : ${h.details}` : ""}`, key: true });
    }
    actions.sort((a, b) => (a.at < b.at ? 1 : -1));
    return {
      id: s.id, doing, email: u?.email ?? null, source: s.source, device: s.device, country: s.country, pages: s.pages,
      since: s.first_seen, lastSeen: s.last_seen, here: s.last_seen >= since, store: st ? { id: st.id, name: st.name, status: st.status } : null,
      quiz: q ? { step: QUIZ_STEP[q.last_step] ?? q.last_step, index: q.max_index, total: q.total, finished: q.finished } : null,
      checkout: ev.some((e) => e.kind === "checkout"),
      actions: actions.slice(0, 8),
    };
  });
  return json({ people: people.filter((p) => p.here).slice(0, 20), gone: people.filter((p) => !p.here).slice(0, 15) });
});
