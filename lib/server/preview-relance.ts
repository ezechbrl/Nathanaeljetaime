import "server-only";
import { PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { sendEmail } from "./email";
import { trackEmail } from "./email-tracking";
import { mailLink } from "./mail-link";
import { isOwnerEmail } from "./owner";
import { db, must } from "./supabase";
import { unsubscribeHeaders, unsubscribeLink } from "./unsubscribe";

// Relances des inscrits qui ont un aperçu de boutique non payé. Demandé par Ezechiel le 28 déc. 2026 (« envoie les
// mails »), puis le 29 déc. (« envoie 90 mails par jour, je veux vraiment beaucoup de rappels pour faire revenir
// les gens »). Au plus 3 mails par personne, honnêtes, sans réduction inventée ni compte à rebours :
//   1. « ta boutique est prête » : 2 h au moins après l'inscription (le temps de payer d'eux-mêmes) ;
//   2. les réponses aux questions qui bloquent : 3 jours après le premier ;
//   3. un dernier mot : 7 jours après le premier (et 3 jours au moins après le deuxième).
// Jamais la nuit, jamais deux de nos mails à moins de 3 jours d'écart (relance d'hésitation comprise), arrêt dès
// l'achat ou dès « stop » (réponse ou lien de désinscription). Au plus 90 par jour, et le total du jour (codes de
// connexion compris) reste sous le quota quotidien de Resend.
const STEPS = ["relance-apercu", "relance-apercu-2", "relance-apercu-3"] as const; // préfixes dans webhook_events
const PER_RUN = 20; // par passage horaire (limite de durée de la tâche)
const PER_DAY = 90;
const DAY_CAP = 97; // tous nos mails sur 24 h, codes de connexion compris (offre gratuite de Resend : 100 par jour)
const MIN_AGE_H = 2;
const STEP2_DAYS = 3;
const STEP3_DAYS = 7;
const GAP_DAYS = 3;
const DAY = 86_400_000;
const TEST = /^(ezechiel\.barrellon|zouzou\.barrellon)/i;
const parisDay = (t: number | string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(t)); // AAAA-MM-JJ

type Job = { user: Record<string, any>; store: { id: string; name: string | null }; step: 0 | 1 | 2; rank: number };

export async function sendPreviewRelance() {
  const now = Date.now();
  const parisHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" }).format(new Date(now)));
  if (parisHour >= 21 || parisHour < 9) return 0; // jamais la nuit
  const today = parisDay(now);

  // Relances déjà envoyées : date de chaque étape, par personne.
  const done = must(await db().from("webhook_events").select("id, created_at").like("id", "relance-apercu%")) as { id: string; created_at: string }[];
  const sentAt = STEPS.map(() => new Map<string, number>());
  let sentToday = 0; // relances parties aujourd'hui (jour de Paris) : au plus 90
  let sent24h = 0; // relances des dernières 24 h, pour le quota de Resend
  const since = new Date(now - DAY).toISOString();
  for (const d of done) {
    const [prefix, uid] = d.id.split(":");
    const k = STEPS.indexOf(prefix as (typeof STEPS)[number]);
    if (k < 0 || !uid) continue;
    sentAt[k].set(uid, Date.parse(d.created_at));
    if (parisDay(d.created_at) === today) sentToday++;
    if (Date.parse(d.created_at) >= now - DAY) sent24h++;
  }
  // Nos autres mails des dernières 24 h (relances d'hésitation, offres) et les liens de connexion demandés.
  const [others, logins] = await Promise.all([
    db().from("email_events").select("id", { count: "exact", head: true }).gte("sent_at", since).not("kind", "like", "relance-apercu%"),
    db().from("rate_limits").select("count").like("key", "email-link-to:%").gte("window_start", since),
  ]);
  const loginCount = (logins.data ?? []).reduce((n, r) => n + Number(r.count ?? 0), 0);
  const budget = Math.min(PER_RUN, PER_DAY - sentToday, DAY_CAP - sent24h - (others.count ?? 0) - loginCount);
  if (budget <= 0) return 0;

  const users = must(await db().from("users").select("id, email, first_name, created_at, single_store_id, lifetime_since, emails_off")
    .eq("plan", "free").is("single_store_id", null).lte("created_at", new Date(now - MIN_AGE_H * 3_600_000).toISOString())) as Record<string, any>[];
  // Ceux qui ont hésité au paiement ont leurs propres relances, plus concrètes (hesitation-followup.ts).
  const hesitant = new Set((must(await db().from("webhook_events").select("id").like("id", "followup%")) as { id: string }[]).map((w) => w.id.split(":")[1]));
  const todo = users.filter((u) => u.email && !u.emails_off && !u.lifetime_since && !sentAt[2].has(u.id) && !hesitant.has(u.id)
    && !isOwnerEmail(u.email) && !TEST.test(u.email) && !/@shopify\.com$/i.test(u.email));
  if (!todo.length) return 0;
  const ids = todo.map((u) => u.id);
  const [stores, paid, recent] = await Promise.all([
    db().from("stores").select("id, name, user_id, created_at").in("user_id", ids).order("created_at", { ascending: false }),
    db().from("revenue_events").select("user_id").in("user_id", ids).or("kind.eq.new,kind.eq.single,and(kind.eq.payment,plan.eq.single)"),
    // Pas de nouveau mail à qui en a reçu un de notre part ces 3 derniers jours.
    db().from("email_events").select("user_id").in("user_id", ids).gte("sent_at", new Date(now - GAP_DAYS * DAY).toISOString()),
  ]).then((rs) => rs.map((r) => must(r) as Record<string, any>[]));
  const paidIds = new Set(paid.map((p) => p.user_id));
  const recentIds = new Set(recent.map((r) => r.user_id));

  // Étape due pour chacun. Ordre : nouveaux inscrits (7 derniers jours), puis 2e et 3e mails, puis les plus anciens.
  const jobs: Job[] = [];
  for (const u of todo) {
    const store = stores.find((s) => s.user_id === u.id) as Job["store"] | undefined;
    if (!store || paidIds.has(u.id) || recentIds.has(u.id)) continue;
    const [t1, t2] = [sentAt[0].get(u.id), sentAt[1].get(u.id)];
    const fresh = Date.parse(u.created_at) > now - 7 * DAY;
    if (t1 === undefined) jobs.push({ user: u, store, step: 0, rank: fresh ? 0 : 3 });
    else if (t2 === undefined) { if (now - t1 >= STEP2_DAYS * DAY) jobs.push({ user: u, store, step: 1, rank: 1 }); }
    else if (now - t1 >= STEP3_DAYS * DAY && now - t2 >= GAP_DAYS * DAY) jobs.push({ user: u, store, step: 2, rank: 2 });
  }
  jobs.sort((a, b) => a.rank - b.rank || Date.parse(b.user.created_at) - Date.parse(a.user.created_at));

  let sent = 0;
  let fails = 0; // envois refusés d'affilée (quota de Resend atteint, panne) : on arrête et on reprend plus tard
  for (const { user: u, store, step } of jobs) {
    if (sent >= budget || fails >= 3) break;
    const email = String(u.email);
    const kind = STEPS[step];
    const link = mailLink(`/app/boutiques/${store.id}`, u.id, kind);
    const [subject, body] = MAILS[step](u.first_name, store.name, link, unsubscribeLink(u.id));
    const ok = await sendEmail(email, subject, body, undefined, undefined, unsubscribeHeaders(u.id));
    if (!ok) fails++;
    else {
      sent++;
      fails = 0;
      await db().from("webhook_events").insert({ id: `${kind}:${u.id}` }).then(() => {}, () => {});
      await trackEmail(ok, kind, email, u.id);
    }
    await new Promise((r) => setTimeout(r, 600)); // limite de Resend : 2 envois par seconde
  }
  return sent;
}

const hello = (firstName: string | null) => `Salut${firstName ? ` ${firstName}` : ""},`;
const footer = (stop: string) => `Tu reçois cet e-mail car tu as créé une boutique sur Vigenia. Pour ne plus recevoir nos mails, réponds « stop » ou ouvre ce lien :\n${stop}`;

const MAILS: ((firstName: string | null, store: string | null, link: string, stop: string) => [string, string])[] = [
  // 1. Ta boutique est prête
  (firstName, store, link, stop) => {
    const starter = PAID_PLANS[0];
    return [store ? `Ta boutique ${store} est prête` : "Ta boutique Vigenia est prête", `${hello(firstName)}

C'est Ezechiel, le créateur de Vigenia. Ta boutique${store ? ` ${store}` : ""} est toujours dans ton compte : le design, les textes, les photos et la fiche produit sont déjà faits.

Tu peux la revoir ici :
${link}

Pour l'installer sur ton compte Shopify, tu as deux possibilités :
- « Ma boutique » : ${SINGLE.price} € une seule fois, sans abonnement ;
- ${starter.name} : ${starter.monthly} € par mois, si tu veux créer d'autres boutiques et les modifier avec l'IA.

Si quelque chose te bloque (le prix, Shopify, le choix du produit), réponds simplement à ce mail : je te réponds moi-même.

Ezechiel
Vigenia

${footer(stop)}`];
  },
  // 2. Les réponses aux questions qui bloquent
  (firstName, store, link, stop) => {
    const starter = PAID_PLANS[0];
    return [store ? `Ta boutique ${store} : les réponses avant de te lancer` : "Ta boutique Vigenia : les réponses avant de te lancer", `${hello(firstName)}

C'est encore Ezechiel, de Vigenia. Ta boutique${store ? ` ${store}` : ""} t'attend toujours dans ton compte. Voici les réponses aux questions qu'on me pose le plus avant de se lancer.

Qu'est-ce que je reçois ?
Ta boutique complète, installée sur ton propre compte Shopify : design, textes, photos, fiche produit et pages utiles. Elle t'appartient.

Il faut un compte Shopify ?
Oui : Vigenia crée la boutique, Shopify l'héberge et gère les paiements (Shopify a son propre abonnement, à part). Si tu n'as pas encore de compte, l'app te guide pour en créer un.

Combien ça coûte ?
« Ma boutique » : ${SINGLE.price} € une seule fois, sans abonnement. Ou ${starter.name} à ${starter.monthly} € par mois, pour créer d'autres boutiques et les modifier avec l'IA.

Et si je bloque ?
Réponds à ce mail, même en une phrase : je t'aide moi-même.

Revoir ta boutique :
${link}

Ezechiel
Vigenia

${footer(stop)}`];
  },
  // 3. Le dernier mot
  (firstName, store, link, stop) => [store ? `Dernier petit mot pour ta boutique ${store}` : "Dernier petit mot pour ta boutique Vigenia", `${hello(firstName)}

Promis, c'est mon dernier mail au sujet de ta boutique${store ? ` ${store}` : ""}. Elle reste dans ton compte, et tu peux la reprendre quand tu veux :
${link}

Si tu as laissé tomber, tu veux bien me dire pourquoi, en une phrase ? Le prix, Shopify, le produit, le moment… Ta réponse m'aide vraiment à améliorer Vigenia.

Ezechiel
Vigenia

${footer(stop)}`],
];
