import "server-only";
import { sendEmail } from "./email";
import { trackEmail } from "./email-tracking";
import { mailLink } from "./mail-link";
import { isOwnerEmail } from "./owner";
import { discounted } from "./stripe-billing";
import { PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { db, must } from "./supabase";

// Demandé par Ezechiel : un e-mail automatique, une seule fois par personne, à ceux qui hésitent à se lancer :
// - ceux qui ont répondu à « Qu'est-ce qui te fait hésiter ? » sur l'aperçu ;
// - ceux qui ont ouvert la page de paiement sans payer.
// 1 h après (le temps de payer d'eux-mêmes), jamais la nuit. L'e-mail rassure selon la raison donnée et
// active une vraie réduction personnelle de −15 % à vie sur l'abonnement, valable 7 jours.
// Demandé par Ezechiel le 15 déc. : à chaque nouveau passage sur la page de paiement sans payer, même après ce
// premier mail, un mail de relance (au plus un tous les 3 jours) qui demande ce qui bloque et réactive la −15 %.
// Personne n'en reçoit plus s'il a répondu « stop » (colonne users.emails_off).
const PERCENT = 15;
const DAYS = 7;
const GAP_DAYS = 3; // écart minimum entre deux mails de relance à la même personne
const TEST = /^(ezechiel\.barrellon|zouzou\.barrellon)/i;

const OPENERS: Record<string, string> = {
  price: "Tu m'as dit que c'était un peu cher pour toi. Je comprends, surtout quand on débute.",
  doubt: "Tu m'as dit que tu n'étais pas sûr que ça marche pour toi. C'est normal : presque tout le monde hésite avant de se lancer.\n\nJe vais être honnête : personne ne peut te promettre des ventes. Mais ta boutique est déjà prête, et c'est souvent l'étape où les gens bloquent.",
  unclear: "Tu m'as dit que ce n'était pas clair. Ce que tu reçois : ta boutique complète (textes, photos, design, fiche produit et pages), installée sur ton propre compte Shopify, puis modifiable en discutant avec l'IA. Elle t'appartient.",
  quality: "Tu m'as dit que l'aperçu ne te plaisait pas assez. Une fois débloquée, tu peux tout changer en discutant avec l'IA : couleurs, textes, photos, sections.",
  later: "Tu m'as dit que tu regardais juste pour l'instant. Aucun souci, prends ton temps : ta boutique reste dans ton compte.",
  other: "Tu as hésité avant de te lancer. C'est normal, et je préfère t'écrire directement.",
  checkout: "J'ai vu que tu es allé jusqu'à la page de paiement, sans finir. Si quelque chose t'a bloqué, je préfère le savoir.",
};

export async function sendHesitationFollowups() {
  const now = Date.now();
  const parisHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" }).format(new Date(now))) // « fr-FR » donnait « 05 h » (pas un nombre) : les mails partaient la nuit;
  if (parisHour >= 22 || parisHour < 8) return 0; // jamais la nuit : ça part le matin
  const from = new Date(now - 72 * 3_600_000).toISOString();
  const to = new Date(now - 3_600_000).toISOString();
  const [hes, opens] = await Promise.all([
    db().from("hesitations").select("user_id, reason, created_at").gte("created_at", from).lte("created_at", to).not("user_id", "is", null).order("created_at"),
    db().from("revenue_events").select("user_id, created_at").eq("kind", "checkout").gte("created_at", from).lte("created_at", to),
  ]).then((rs) => rs.map((r) => must(r) as { user_id: string; reason?: string }[]));
  const reasons = new Map<string, string>();
  const lastOpen = new Map<string, string>(); // dernier passage sur la page de paiement, par personne
  for (const o of opens) { reasons.set(o.user_id, "checkout"); const c = String((o as any).created_at); if (c > (lastOpen.get(o.user_id) ?? "")) lastOpen.set(o.user_id, c); }
  for (const h of hes) reasons.set(h.user_id, h.reason ?? "other"); // la raison donnée passe avant
  if (!reasons.size) return 0;
  const ids = [...reasons.keys()];
  const [users, paid, stores] = await Promise.all([
    db().from("users").select("id, email, first_name, plan, discount_percent, discount_until, single_store_id, emails_off").in("id", ids),
    // A payé : abonnement (« new ») ou « Ma boutique » (paiement « payment » avec plan « single »), ou boutique débloquée.
    db().from("revenue_events").select("user_id").in("user_id", ids).or("kind.eq.new,kind.eq.single,and(kind.eq.payment,plan.eq.single)"),
    db().from("stores").select("user_id, name").in("user_id", ids).order("created_at", { ascending: false }),
  ]).then((rs) => rs.map((r) => must(r) as Record<string, any>[]));
  const paidIds = new Set(paid.map((p) => p.user_id));
  // Mails de relance déjà envoyés (premier mail ou relance) : date du plus récent, par personne.
  const lastMail = new Map<string, string>();
  for (const prefix of ["followup:", "return:"]) {
    const { data } = await db().from("webhook_events").select("id, created_at").like("id", `${prefix}%`).gte("created_at", new Date(now - 90 * 86_400_000).toISOString());
    for (const w of data ?? []) {
      const uid = String(w.id).slice(prefix.length).split(":")[0];
      if (String(w.created_at) > (lastMail.get(uid) ?? "")) lastMail.set(uid, String(w.created_at));
    }
  }
  let sent = 0;
  for (const u of users) {
    const email = String(u.email ?? "");
    // Déjà abonné ou déjà payé, compte de test, évaluateur Shopify, ou réduction déjà proposée (mail perso) : rien.
    if (!email || u.emails_off || u.plan !== "free" || u.single_store_id || paidIds.has(u.id) || isOwnerEmail(email) || TEST.test(email) || /@shopify\.com$/i.test(email)) continue;
    if (u.discount_percent != null || lastMail.has(u.id)) {
      // Déjà relancé (ou réduction déjà proposée) : nouveau mail seulement s'il est revenu sur la page de paiement
      // après le dernier mail, et si ce dernier mail date d'au moins 3 jours.
      const opened = lastOpen.get(u.id);
      const last = lastMail.get(u.id);
      if (!opened || (last && (opened <= last || Date.parse(last) > now - GAP_DAYS * 86_400_000))) continue;
      if (await sendReturn(u, opened, stores.find((s) => s.user_id === u.id)?.name, now)) sent++;
      continue;
    }
    const { error: dup } = await db().from("webhook_events").insert({ id: `followup:${u.id}` });
    if (dup) continue;
    const until = new Date(now + DAYS * 86_400_000);
    await db().from("users").update({ discount_percent: PERCENT, discount_until: until.toISOString() }).eq("id", u.id);
    const store = stores.find((s) => s.user_id === u.id)?.name as string | undefined;
    const ok = await sendEmail(email, store ? `Ta boutique ${store} : un coup de pouce pour te lancer` : "Un coup de pouce pour lancer ta boutique", text(u.first_name, reasons.get(u.id)!, until, mailLink("/app/abonnement", u.id, "followup")));
    if (ok) { sent++; await trackEmail(ok, "followup", email, u.id); }
    else {
      // Échec d'envoi : on annule tout, nouvel essai au prochain passage.
      await db().from("users").update({ discount_percent: null, discount_until: null }).eq("id", u.id);
      await db().from("webhook_events").delete().eq("id", `followup:${u.id}`);
    }
  }
  return sent;
}

function text(firstName: string | null, reason: string, until: Date, link: string) {
  const [starter, pro] = PAID_PLANS;
  const day = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" }).format(until);
  return `Salut${firstName ? ` ${firstName}` : ""},

C'est Ezechiel, le créateur de Vigenia. ${OPENERS[reason] ?? OPENERS.other}

Pour lancer ta boutique, voici ce qu'on fera :
1. La mettre en ligne sur Shopify (je t'aide si ça bloque).
2. Choisir ton fournisseur et un prix qui te laisse une marge.
3. Faire quelques vidéos courtes pour montrer ton produit.

Pour t'aider à démarrer, je t'ai mis une réduction personnelle de −${PERCENT} % à vie sur l'abonnement :
- ${starter.name} : ${discounted(starter.monthly, PERCENT)} € par mois au lieu de ${starter.monthly} € (ou ${discounted(starter.yearly, PERCENT)} € l'année au lieu de ${starter.yearly} €)
- ${pro.name} : ${discounted(pro.monthly, PERCENT)} € par mois au lieu de ${pro.monthly} €
Elle est déjà activée sur ton compte, valable jusqu'au ${day} inclus :
${link}

Et si tu veux juste ta boutique, sans abonnement, « Ma boutique » est à ${SINGLE.price} € une seule fois. C'est sans engagement.

Si tu as une question, même petite, réponds à ce mail : je te réponds moi-même.

Ezechiel
Vigenia

Tu reçois cet e-mail car tu as créé un compte Vigenia. Pour ne plus recevoir de mail de ma part, réponds « stop ».`;
}

// Relance quand la personne revient sur la page de paiement sans payer, après un premier mail.
async function sendReturn(u: Record<string, any>, opened: string, store: string | undefined, now: number) {
  const key = `return:${u.id}:${opened}`;
  const { error: dup } = await db().from("webhook_events").insert({ id: key });
  if (dup) return false;
  // Réduction personnelle −15 % : réactivée 7 jours si elle a expiré (jamais diminuée si elle était plus forte).
  const before = { discount_percent: u.discount_percent ?? null, discount_until: u.discount_until ?? null };
  const active = u.discount_until && Date.parse(u.discount_until) > now + 86_400_000;
  const percent = Math.max(Number(u.discount_percent ?? 0), PERCENT);
  const until = active ? new Date(u.discount_until) : new Date(now + DAYS * 86_400_000);
  await db().from("users").update({ discount_percent: percent, discount_until: until.toISOString() }).eq("id", u.id);
  const email = String(u.email);
  const ok = await sendEmail(email, store ? `Ta boutique ${store} : qu'est-ce qui t'a bloqué ?` : "Qu'est-ce qui t'a bloqué ?", returnText(u.first_name, store, percent, until, mailLink("/app/abonnement", u.id, "followup-return")));
  if (ok) { await trackEmail(ok, "followup-return", email, u.id); return true; }
  await db().from("users").update(before).eq("id", u.id);
  await db().from("webhook_events").delete().eq("id", key);
  return false;
}

function returnText(firstName: string | null, store: string | undefined, percent: number, until: Date, link: string) {
  const [starter, pro] = PAID_PLANS;
  const day = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" }).format(until);
  return `Salut${firstName ? ` ${firstName}` : ""},

C'est Ezechiel, de Vigenia. J'ai vu que tu es allé sur la page de paiement${store ? ` pour ta boutique ${store}` : ""}, sans aller jusqu'au bout.

Est-ce que quelque chose t'a bloqué ? Le prix, le moyen de paiement, une question sur Shopify ou sur la suite ? Réponds-moi en une phrase, même courte : je te réponds moi-même.

Ta réduction personnelle de −${percent} % à vie sur l'abonnement est active jusqu'au ${day} inclus :
- ${starter.name} : ${discounted(starter.monthly, percent)} € par mois au lieu de ${starter.monthly} €
- ${pro.name} : ${discounted(pro.monthly, percent)} € par mois au lieu de ${pro.monthly} €
${link}

Et si tu préfères payer une seule fois, sans abonnement, « Ma boutique » est à ${SINGLE.price} €.

Ezechiel
Vigenia

Tu reçois cet e-mail car tu as ouvert la page de paiement de Vigenia sans la terminer. Pour ne plus recevoir de mail de ma part, réponds « stop ».`;
}
