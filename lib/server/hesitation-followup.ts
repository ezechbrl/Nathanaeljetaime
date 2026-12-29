import "server-only";
import { sendEmail } from "./email";
import { trackEmail } from "./email-tracking";
import { hesitationHtml, hesitationMail, type MailKind } from "./hesitation-mails";
import { mailsLeft } from "./mail-budget";
import { mailLink } from "./mail-link";
import { isOwnerEmail } from "./owner";
import { parisToDate } from "./paris-time";
import { ONE_TIME_PERCENT } from "./stripe-billing";
import { db, must } from "./supabase";
import { unsubscribeHeaders, unsubscribeLink } from "./unsubscribe";

// Relances de ceux qui hésitent à payer. Demandé par Ezechiel :
// - le 15 déc. 2026 : un mail à ceux qui ont répondu « Qu'est-ce qui te fait hésiter ? » sur l'aperçu ou ouvert la
//   page de paiement sans payer, avec une vraie réduction personnelle (−15 % à vie sur l'abonnement, 7 jours), puis
//   un mail à chaque nouveau passage sur la page de paiement (au plus un tous les 3 jours) ;
// - le 29 déc. 2026 : « un mail différent à chaque personne […] des mails plus concrets et qui donnent vraiment envie
//   […] même des petites moins 10 % ». Chaque mail parle de SA boutique (nom, produit, prix, photo) et de l'offre
//   regardée (textes : hesitation-mails.ts), et la réduction vaut aussi −10 % sur « Ma boutique » et « À vie ».
// La suite, par personne :
//   1. « followup » : 1 h après (le temps de payer d'eux-mêmes), réduction activée jusqu'au soir du 7e jour ;
//   2. « followup-2 » : 3 jours après, ce qui se passe concrètement après le paiement et les 3 questions qui bloquent ;
//   3. « followup-3 » : le dernier jour de la réduction, un rappel court (la date de fin est vraie) ;
//   •  « followup-again » : une seule fois, si la réduction a expiré (hésitation de moins de 60 jours) : réduction
//      remise 7 jours, puis le rappel du dernier jour ;
//   •  « followup-return » : à chaque nouveau passage sur la page de paiement après un de ces mails (un tous les 3 jours).
// Jamais la nuit, au moins 2 jours entre deux de nos mails (sauf le 1er et le retour, qui suivent un passage sur la
// page de paiement), arrêt dès l'achat ou dès « stop » (users.emails_off). Jamais les comptes de test, les évaluateurs
// Shopify, ni les comptes arrivés par l'app Shopify (ils paient par Shopify, sans ces réductions). Pas de nouveau mail
// à qui a reçu le « dernier petit mot » des relances d'aperçu. Le total reste sous le quota quotidien de Resend.
const PERCENT = 15; // abonnements, à vie
const DAYS = 7; // durée de la réduction
const RETURN_GAP_DAYS = 3;
const MIN_GAP_DAYS = 2;
const STEP2_DAYS = 3;
const WITHIN_DAYS = 60; // hésitations prises en compte
const PER_RUN = 15; // par passage horaire (limite de durée de la tâche)
const DAY = 86_400_000;
const HOUR = 3_600_000;
const TEST = /^(ezechiel\.barrellon|zouzou\.barrellon)/i;
const PHOTO = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/[\w./-]+$/i;

const parisDay = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(t)); // AAAA-MM-JJ
const parisHour = (t: number) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" }).format(new Date(t)));
// Fin de la réduction : 23 h 59 (heure de Paris) le 7e jour, pour que « jusqu'au … inclus » soit exact.
const offerEnd = (now: number) => parisToDate(parisDay(now + DAYS * DAY), "23:59") ?? new Date(now + DAYS * DAY);
const money = (v: unknown) => {
  const n = Number(String(v ?? "").replace(",", "."));
  return n > 0 && n < 100_000 ? `${(Math.round(n * 100) / 100).toFixed(2).replace(".", ",").replace(/,00$/, "")} €` : null;
};
const clean = (v: unknown, max: number) => {
  const t = String(v ?? "").replace(/\s+/g, " ").trim();
  return t && t.length <= max && !/https?:|www\./i.test(t) ? t : null;
};

type User = {
  id: string; email: string | null; first_name: string | null; plan: string; single_store_id: string | null; lifetime_since: string | null;
  emails_off: boolean | null; channel: string | null; discount_percent: number | null; discount_until: string | null; single_discount_until: string | null;
};
type Store = { id: string; user_id: string; name: string | null; status: string; tproduct: string | null; tprice: string | null; timage: string | null; pproduct: string | null; pprice: string | null };
type Job = { kind: MailKind; u: User; store: Store | null; rank: number; ev: number; open: { at: string; plan: string } | null };

export async function sendHesitationFollowups() {
  const now = Date.now();
  const hour = parisHour(now);
  if (hour >= 22 || hour < 8) return 0; // jamais la nuit : ça part le matin
  const daytime = hour >= 9 && hour < 21; // mails 2, 3 et « réduction remise » : seulement en journée
  const budget = Math.min(PER_RUN, await mailsLeft(now));
  if (budget <= 0) return 0;

  const since = new Date(now - WITHIN_DAYS * DAY).toISOString();
  const [hes, opens, marks, returns, lastWords] = await Promise.all([
    db().from("hesitations").select("user_id, reason, created_at").gte("created_at", since).not("user_id", "is", null).order("created_at"),
    db().from("revenue_events").select("user_id, plan, created_at").eq("kind", "checkout").gte("created_at", since).order("created_at"),
    db().from("webhook_events").select("id, created_at").like("id", "followup%"),
    db().from("webhook_events").select("id, created_at").like("id", "return:%"),
    db().from("webhook_events").select("id").like("id", "relance-apercu-3:%"),
  ]).then((rs) => rs.map((r) => must(r) as Record<string, any>[]));

  // Mails déjà envoyés, par personne : date du plus récent de chaque sorte (« followup-3 » : un par période de réduction).
  const sent = new Map<string, Record<string, number>>();
  const lastDayKeys = new Set<string>();
  for (const w of [...marks, ...returns]) {
    const [kind, uid] = String(w.id).split(":");
    if (!uid) continue;
    if (kind === "followup-3") lastDayKeys.add(String(w.id));
    const m = sent.get(uid) ?? {};
    const t = Date.parse(w.created_at);
    m[kind] = Math.max(m[kind] ?? 0, t);
    sent.set(uid, m);
  }
  const promisedLast = new Set(lastWords.map((w) => String(w.id).split(":")[1]));

  // Hésitations : passages sur la page de paiement (le dernier, et l'offre regardée) et réponses à la question.
  const lastOpen = new Map<string, { at: string; plan: string }>();
  const openCount = new Map<string, number>();
  const reason = new Map<string, string>();
  const lastEvent = new Map<string, number>();
  for (const o of opens) {
    lastOpen.set(o.user_id, { at: String(o.created_at), plan: String(o.plan ?? "") }); // ordre croissant : le dernier gagne
    openCount.set(o.user_id, (openCount.get(o.user_id) ?? 0) + 1);
    reason.set(o.user_id, "checkout");
  }
  for (const h of hes) reason.set(h.user_id, h.reason ?? "other"); // la raison donnée passe avant
  for (const e of [...opens, ...hes]) lastEvent.set(e.user_id, Math.max(lastEvent.get(e.user_id) ?? 0, Date.parse(e.created_at)));
  const ids = [...lastEvent.keys()];
  if (!ids.length) return 0;

  const [users, paid, stores, mails] = await Promise.all([
    db().from("users").select("id, email, first_name, plan, single_store_id, lifetime_since, emails_off, channel, discount_percent, discount_until, single_discount_until").in("id", ids),
    // A payé : abonnement (« new ») ou « Ma boutique » (paiement « payment » avec plan « single »).
    db().from("revenue_events").select("user_id").in("user_id", ids).or("kind.eq.new,kind.eq.single,and(kind.eq.payment,plan.eq.single)"),
    // Boutiques : nom, et dans l'aperçu (teaser) ou la boutique complète (plan), le produit, son prix et sa photo.
    db().from("stores").select("id, user_id, name, status, tproduct:teaser->>productTitle, tprice:teaser->>price, timage:teaser->>image, pproduct:plan->product->>title, pprice:plan->product->>price")
      .in("user_id", ids).order("created_at", { ascending: false }),
    // Nos mails des 30 derniers jours (toutes sortes) : pour l'écart minimum entre deux mails.
    db().from("email_events").select("user_id, sent_at").in("user_id", ids).gte("sent_at", new Date(now - 30 * DAY).toISOString()),
  ]).then((rs) => rs.map((r) => must(r) as Record<string, any>[]));
  const paidIds = new Set(paid.map((p) => p.user_id));
  const lastMail = new Map<string, number>();
  for (const e of mails) lastMail.set(e.user_id, Math.max(lastMail.get(e.user_id) ?? 0, Date.parse(e.sent_at)));

  const jobs: Job[] = [];
  for (const u of users as User[]) {
    const email = String(u.email ?? "");
    if (!email || u.emails_off || u.plan !== "free" || u.single_store_id || u.lifetime_since || u.channel === "shopify_app" || paidIds.has(u.id)
      || isOwnerEmail(email) || TEST.test(email) || /@shopify\.com$/i.test(email)) continue;
    const mine = (stores as Store[]).filter((s) => s.user_id === u.id);
    const store = mine.find((s) => s.status === "locked") ?? mine[0] ?? null;
    const m = sent.get(u.id) ?? {};
    const ev = lastEvent.get(u.id)!;
    const open = lastOpen.get(u.id) ?? null;
    const job = (kind: MailKind, rank: number) => jobs.push({ kind, u, store, rank, ev, open });
    const ours = Math.max(0, ...["followup", "followup-2", "followup-3", "followup-again", "return"].map((k) => m[k] ?? 0));
    const offerUntil = u.single_discount_until ? Date.parse(u.single_discount_until) : 0;
    const active = offerUntil > now;

    // 1. Premier mail : une hésitation entre 72 h et 1 h, jamais relancé.
    if (!ours) {
      if (ev > now - HOUR) continue; // peut-être en train de payer : on attend
      if (ev >= now - 72 * HOUR) { job("followup", 0); continue; }
    }
    // Retour sur la page de paiement après un de nos mails (dans les 72 h, au moins 1 h avant, 3 jours après le dernier mail).
    if (ours && open) {
      const at = Date.parse(open.at);
      if (at > ours && at <= now - HOUR && at >= now - 72 * HOUR) {
        if (now - ours >= RETURN_GAP_DAYS * DAY) job("followup-return", 1);
        continue;
      }
    }
    if (!daytime || promisedLast.has(u.id) || now - Math.max(ours, lastMail.get(u.id) ?? 0) < MIN_GAP_DAYS * DAY) continue;
    // 3. Dernier jour de la réduction.
    if (active && parisDay(offerUntil) === parisDay(now)) {
      if (!lastDayKeys.has(`followup-3:${u.id}:${parisDay(offerUntil)}`)) job("followup-3", 2);
      continue;
    }
    // 2. Trois jours après le premier mail, pendant la réduction (encore au moins un jour).
    if (m["followup"] && !m["followup-2"] && !m["followup-again"] && active && now - m["followup"] >= STEP2_DAYS * DAY && offerUntil - now > DAY) { job("followup-2", 3); continue; }
    // « Réduction remise » : une seule fois, sans réduction en cours (ni sur l'abonnement).
    const subActive = !!u.discount_until && Date.parse(u.discount_until) > now;
    if (!m["followup-again"] && !active && !subActive && (m["followup"] ? now - m["followup"] >= DAYS * DAY : ev < now - 72 * HOUR)) job("followup-again", 4);
  }
  // Les plus urgents d'abord (premier mail, retour, dernier jour), puis les hésitations les plus récentes.
  jobs.sort((a, b) => a.rank - b.rank || b.ev - a.ev);

  let count = 0;
  let fails = 0; // envois refusés d'affilée (quota de Resend atteint, panne) : on arrête et on reprend plus tard
  for (const j of jobs) {
    if (count >= budget || fails >= 3) break;
    const ok = await send(j, now, { reason: reason.get(j.u.id) ?? "other", opens: openCount.get(j.u.id) ?? 0 });
    if (ok) { count++; fails = 0; } else fails++;
    await new Promise((r) => setTimeout(r, 600)); // limite de Resend : 2 envois par seconde
  }
  return count;
}

async function send(j: Job, now: number, info: { reason: string; opens: number }) {
  const { u, kind, store } = j;
  const email = String(u.email);
  // Réduction : (ré)activée par le 1er mail, la « réduction remise » et le retour, jamais diminuée ni raccourcie.
  const before = { discount_percent: u.discount_percent, discount_until: u.discount_until, single_discount_until: u.single_discount_until };
  let until = u.single_discount_until ? new Date(u.single_discount_until) : null;
  let percent = Math.max(Number(u.discount_percent ?? 0), PERCENT);
  if (kind === "followup" || kind === "followup-again" || kind === "followup-return") {
    if (!until || until.getTime() < now + DAY) until = offerEnd(now);
    const subUntil = u.discount_until && Date.parse(u.discount_until) > until.getTime() ? u.discount_until : until.toISOString();
    await db().from("users").update({ discount_percent: percent, discount_until: subUntil, single_discount_until: until.toISOString() }).eq("id", u.id);
  } else {
    percent = Number(u.discount_percent ?? PERCENT);
  }
  if (!until) return false;
  const locked = store?.status === "locked";
  const product = clean(store?.tproduct ?? store?.pproduct, 70);
  const photo = store?.timage && PHOTO.test(store.timage) ? store.timage : null;
  const link = mailLink(locked && store ? `/app/boutiques/${store.id}#debloquer` : "/app/abonnement", u.id, kind);
  const mail = hesitationMail({
    kind, firstName: clean(u.first_name, 40), store: clean(store?.name, 40), product, price: money(store?.tprice ?? store?.pprice),
    viewed: j.open?.plan ?? null, reason: info.reason, opens: info.opens, since: j.ev, until, hadOffer: !!before.discount_percent,
    subPercent: percent, oncePercent: ONE_TIME_PERCENT, link, stop: unsubscribeLink(u.id), now,
  });
  const html = hesitationHtml(mail.text, link, mail.button, photo ? { src: photo, alt: product ?? clean(store?.name, 40) ?? "Ta boutique" } : null);
  const ok = await sendEmail(email, mail.subject, mail.text, undefined, html, unsubscribeHeaders(u.id));
  if (!ok) {
    // Échec d'envoi : la réduction revient comme avant, nouvel essai au prochain passage.
    if (kind === "followup" || kind === "followup-again" || kind === "followup-return") await db().from("users").update(before).eq("id", u.id);
    return false;
  }
  const key = kind === "followup-return" ? `return:${u.id}:${j.open?.at ?? new Date(now).toISOString()}` : kind === "followup-3" ? `followup-3:${u.id}:${parisDay(until.getTime())}` : `${kind}:${u.id}`;
  await db().from("webhook_events").insert({ id: key }).then(() => {}, () => {});
  await trackEmail(ok, kind, email, u.id);
  return true;
}
