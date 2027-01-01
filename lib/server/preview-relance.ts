import "server-only";
import { PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { sendEmail } from "./email";
import { trackEmail } from "./email-tracking";
import { mailLink } from "./mail-link";
import { isOwnerEmail } from "./owner";
import { hesitationHtml } from "./hesitation-mails";
import { mailsLeft } from "./mail-budget";
import { db, must } from "./supabase";
import { unsubscribeHeaders, unsubscribeLink } from "./unsubscribe";

// Relances des inscrits qui ont un aperçu de boutique non payé. Demandé par Ezechiel le 28 déc. 2026 (« envoie les
// mails »), puis le 29 déc. (« envoie 90 mails par jour, je veux vraiment beaucoup de rappels pour faire revenir
// les gens »), et le 1er janv. 2027 (« essaye d'en envoyer le plus possible »). Au plus 5 mails par personne,
// honnêtes, sans réduction inventée ni compte à rebours, tous avec la photo de leur produit :
//   1. « ta boutique est prête » : 2 h au moins après l'inscription (le temps de payer d'eux-mêmes) ;
//   2. les réponses aux questions qui bloquent : 3 jours après le premier ;
//   3. ce qui se passe, étape par étape, quand on débloque sa boutique : 7 jours après le premier ;
//   4. 3 idées de vidéos courtes pour vendre leur produit : 14 jours après le premier ;
//   5. un dernier mot (et c'est vraiment le dernier) : 30 jours après le premier.
// Jamais la nuit, jamais deux de nos mails à moins de 3 jours d'écart (relance d'hésitation comprise), arrêt dès
// l'achat ou dès « stop » (réponse ou lien de désinscription). Au plus 90 par jour, dans le quota de Resend
// (mail-budget.ts : réserve gardée pour les codes de connexion).
const STEPS = ["relance-apercu", "relance-apercu-2", "relance-apercu-3", "relance-apercu-4", "relance-apercu-5"] as const; // préfixes dans webhook_events
const AFTER_DAYS = [0, 3, 7, 14, 30]; // jours après le premier mail
const PER_RUN = 20; // par passage horaire (limite de durée de la tâche)
const PER_DAY = 90;
const MIN_AGE_H = 2;
const GAP_DAYS = 3;
const PHOTO = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/[\w./-]+$/i;
const DAY = 86_400_000;
const TEST = /^(ezechiel\.barrellon|zouzou\.barrellon)/i;
const parisDay = (t: number | string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(t)); // AAAA-MM-JJ

type Store = { id: string; name: string | null; user_id: string; image: string | null; product: string | null; pproduct: string | null };
type Job = { user: Record<string, any>; store: Store; step: number; rank: number };

export async function sendPreviewRelance() {
  const now = Date.now();
  const parisHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" }).format(new Date(now)));
  if (parisHour >= 21 || parisHour < 9) return 0; // jamais la nuit
  const today = parisDay(now);

  // Relances déjà envoyées : date de chaque étape, par personne.
  const done = must(await db().from("webhook_events").select("id, created_at").like("id", "relance-apercu%")) as { id: string; created_at: string }[];
  const sentAt = STEPS.map(() => new Map<string, number>());
  let sentToday = 0; // relances parties aujourd'hui (jour de Paris) : au plus 90
  for (const d of done) {
    const [prefix, uid] = d.id.split(":");
    const k = STEPS.indexOf(prefix as (typeof STEPS)[number]);
    if (k < 0 || !uid) continue;
    sentAt[k].set(uid, Date.parse(d.created_at));
    if (parisDay(d.created_at) === today) sentToday++;
  }
  // Tous nos mails et les codes de connexion comptent dans le quota de Resend (réserve gardée pour les codes).
  const budget = Math.min(PER_RUN, PER_DAY - sentToday, await mailsLeft(now));
  if (budget <= 0) return 0;

  const users = must(await db().from("users").select("id, email, first_name, created_at, single_store_id, lifetime_since, emails_off")
    .eq("plan", "free").is("single_store_id", null).lte("created_at", new Date(now - MIN_AGE_H * 3_600_000).toISOString())) as Record<string, any>[];
  // Ceux qui ont hésité au paiement ont leurs propres relances, plus concrètes (hesitation-followup.ts).
  const hesitant = new Set((must(await db().from("webhook_events").select("id").like("id", "followup%")) as { id: string }[]).map((w) => w.id.split(":")[1]));
  const todo = users.filter((u) => u.email && !u.emails_off && !u.lifetime_since && !sentAt[STEPS.length - 1].has(u.id) && !hesitant.has(u.id)
    && !isOwnerEmail(u.email) && !TEST.test(u.email) && !/@shopify\.com$/i.test(u.email));
  if (!todo.length) return 0;
  const ids = todo.map((u) => u.id);
  const [stores, paid, recent] = await Promise.all([
    db().from("stores").select("id, name, user_id, created_at, image:teaser->>image, product:teaser->>productTitle, pproduct:plan->product->>title").in("user_id", ids).order("created_at", { ascending: false }),
    db().from("revenue_events").select("user_id").in("user_id", ids).or("kind.eq.new,kind.eq.single,and(kind.eq.payment,plan.eq.single)"),
    // Pas de nouveau mail à qui en a reçu un de notre part ces 3 derniers jours.
    db().from("email_events").select("user_id").in("user_id", ids).gte("sent_at", new Date(now - GAP_DAYS * DAY).toISOString()),
  ]).then((rs) => rs.map((r) => must(r) as Record<string, any>[]));
  const paidIds = new Set(paid.map((p) => p.user_id));
  const recentIds = new Set(recent.map((r) => r.user_id));

  // Étape due pour chacun. Ordre : nouveaux inscrits (7 derniers jours), puis les mails suivants dans l'ordre, puis
  // le premier mail des plus anciens.
  const jobs: Job[] = [];
  for (const u of todo) {
    const store = stores.find((s) => s.user_id === u.id) as Store | undefined;
    if (!store || paidIds.has(u.id) || recentIds.has(u.id)) continue;
    const times = STEPS.map((_, k) => sentAt[k].get(u.id));
    const next = times.findIndex((t) => t === undefined);
    if (next < 0) continue;
    const first = times[0];
    const prev = times[next - 1];
    const fresh = Date.parse(u.created_at) > now - 7 * DAY;
    if (next === 0) jobs.push({ user: u, store, step: 0, rank: fresh ? 0 : STEPS.length });
    else if (first !== undefined && prev !== undefined && now - first >= AFTER_DAYS[next] * DAY && now - prev >= GAP_DAYS * DAY) jobs.push({ user: u, store, step: next, rank: next });
  }
  jobs.sort((a, b) => a.rank - b.rank || Date.parse(b.user.created_at) - Date.parse(a.user.created_at));

  let sent = 0;
  let fails = 0; // envois refusés d'affilée (quota de Resend atteint, panne) : on arrête et on reprend plus tard
  for (const { user: u, store, step } of jobs) {
    if (sent >= budget || fails >= 3) break;
    const email = String(u.email);
    const kind = STEPS[step];
    const link = mailLink(`/app/boutiques/${store.id}`, u.id, kind);
    const product = (store.product || store.pproduct || "").trim() || null;
    const [subject, body] = MAILS[step](u.first_name, store.name, link, unsubscribeLink(u.id), product);
    // Version HTML : la photo de leur produit et un bouton (le texte brut reste pour les messageries sans HTML).
    const photo = store.image && PHOTO.test(store.image) ? { src: store.image, alt: product ?? store.name ?? "Ta boutique" } : null;
    const html = hesitationHtml(body, link, step === 0 ? "Voir ma boutique" : "Revoir ma boutique", photo);
    const ok = await sendEmail(email, subject, body, undefined, html, unsubscribeHeaders(u.id));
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

export const MAILS: ((firstName: string | null, store: string | null, link: string, stop: string, product: string | null) => [string, string])[] = [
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
  // 3. Ce qui se passe, étape par étape, quand on débloque sa boutique
  (firstName, store, link, stop, product) => {
    const starter = PAID_PLANS[0];
    return [store ? `${store} : ce qui se passe quand tu la débloques` : "Ta boutique Vigenia : ce qui se passe quand tu la débloques", `${hello(firstName)}

C'est Ezechiel, de Vigenia. Voici concrètement ce qui se passe si tu débloques ta boutique${store ? ` ${store}` : ""} :

1. Tu choisis « Ma boutique » (${SINGLE.price} € une seule fois) ou ${starter.name} (${starter.monthly} € par mois).
2. L'IA termine ta boutique en quelques minutes : une quinzaine de photos${product ? `, la fiche « ${product} »` : ""}, la FAQ, les pages livraison, retours et contact, et le thème à tes couleurs.
3. Tu la relis et tu changes ce que tu veux en écrivant à l'IA (pendant 7 jours avec « Ma boutique »).
4. Tu l'installes sur ton compte Shopify en 2 étapes guidées. Si ça bloque, je t'aide.

Ta boutique est sur ton propre compte Shopify : elle reste à toi, même si tu arrêtes Vigenia.

Revoir ta boutique :
${link}

Ezechiel
Vigenia

${footer(stop)}`];
  },
  // 4. Trois idées de vidéos courtes pour vendre leur produit
  (firstName, store, link, stop, product) => [product ? `3 idées de vidéos pour vendre « ${product} »` : "3 idées de vidéos pour lancer ta boutique", `${hello(firstName)}

Une boutique, c'est la moitié du travail : l'autre moitié, c'est de la faire voir. Le plus simple pour commencer, ce sont les vidéos courtes (TikTok, Reels, Shorts). Voici 3 idées faciles à tourner avec ton téléphone${product ? ` pour « ${product} »` : ""} :

1. Le problème, puis la solution : montre en 3 secondes le souci que ton produit règle, puis le produit en action.
2. La première utilisation : filme le déballage ou le premier essai, sans couper, comme si tu le montrais à un ami.
3. La question qu'on te pose : réponds en vidéo à une vraie question sur le produit (taille, matière, livraison…).

Mets le lien de ta boutique dans ta bio. Poster un peu chaque semaine compte plus qu'une seule vidéo parfaite.

Ta boutique${store ? ` ${store}` : ""} peut recevoir ces visiteurs dès que tu la débloques :
${link}

Ezechiel
Vigenia

${footer(stop)}`],
  // 5. Le dernier mot (30 jours après le premier)
  (firstName, store, link, stop) => [store ? `Dernier petit mot pour ta boutique ${store}` : "Dernier petit mot pour ta boutique Vigenia", `${hello(firstName)}

Promis, c'est mon dernier mail au sujet de ta boutique${store ? ` ${store}` : ""}. Elle reste dans ton compte, et tu peux la reprendre quand tu veux :
${link}

Si tu as laissé tomber, tu veux bien me dire pourquoi, en une phrase ? Le prix, Shopify, le produit, le moment… Ta réponse m'aide vraiment à améliorer Vigenia.

Ezechiel
Vigenia

${footer(stop)}`],
];
