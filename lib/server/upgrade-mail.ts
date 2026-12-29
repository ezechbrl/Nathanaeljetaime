import "server-only";
import { PAID_PLANS, UPGRADE } from "@/lib/content/pricing";
import { sendEmail } from "./email";
import { trackEmail } from "./email-tracking";
import { mailLink } from "./mail-link";
import { isOwnerEmail } from "./owner";
import { db, must } from "./supabase";

// Demandé par Ezechiel : le 5e jour après un achat « Ma boutique », un seul e-mail qui propose de continuer avec
// Starter, premier mois offert (rien à payer avant 30 jours, puis le prix normal chaque mois). Jamais la nuit.
const TEST = /^(ezechiel\.barrellon|zouzou\.barrellon)/i;

export async function sendUpgradeOffers() {
  const now = Date.now();
  const parisHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" }).format(new Date(now))) // « fr-FR » donnait « 05 h » (pas un nombre) : les mails partaient la nuit;
  if (parisHour >= 21 || parisHour < 9) return 0;
  const from = new Date(now - (UPGRADE.untilDay - 2) * 86_400_000).toISOString(); // assez tôt pour profiter de l'offre
  const to = new Date(now - (UPGRADE.fromDay - 1) * 86_400_000).toISOString(); // à partir du 5e jour
  const stores = must(await db().from("stores").select("id, name, user_id, single_paid_at").gte("single_paid_at", from).lte("single_paid_at", to)) as { id: string; name: string; user_id: string; single_paid_at: string }[];
  if (!stores.length) return 0;
  const ids = [...new Set(stores.map((s) => s.user_id))];
  const [users, subs] = await Promise.all([
    db().from("users").select("id, email, first_name, lifetime_since, single_store_id, emails_off").in("id", ids),
    db().from("subscriptions").select("user_id, plan, status").in("user_id", ids),
  ]).then((rs) => rs.map((r) => must(r) as Record<string, any>[]));
  const subscribed = new Set(subs.filter((s) => s.plan !== "free" && s.status !== "canceled").map((s) => s.user_id));
  let sent = 0;
  for (const u of users) {
    const email = String(u.email ?? "");
    if (!email || u.emails_off || subscribed.has(u.id) || u.lifetime_since || isOwnerEmail(email) || TEST.test(email) || /@shopify\.com$/i.test(email)) continue;
    const store = stores.find((s) => s.id === u.single_store_id) ?? stores.find((s) => s.user_id === u.id)!;
    const { error: dup } = await db().from("webhook_events").insert({ id: `upgrade-mail:${u.id}` });
    if (dup) continue;
    const ends = new Date(new Date(store.single_paid_at).getTime() + UPGRADE.untilDay * 86_400_000);
    const ok = await sendEmail(email, `Ta boutique ${store.name} : ton premier mois de Starter est offert`, text(u.first_name, store.name, ends, mailLink("/app/abonnement", u.id, "upgrade")));
    if (ok) { sent++; await trackEmail(ok, "upgrade", email, u.id); }
    else await db().from("webhook_events").delete().eq("id", `upgrade-mail:${u.id}`); // nouvel essai au prochain passage
  }
  return sent;
}

function text(firstName: string | null, store: string, ends: Date, link: string) {
  const starter = PAID_PLANS[0];
  const day = (d: Date) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long" }).format(d);
  return `Salut${firstName ? ` ${firstName}` : ""},

C'est Ezechiel, le créateur de Vigenia. Merci encore d'avoir créé ${store} avec nous.

Tes jours de retouches avec l'IA se terminent bientôt. Si tu veux continuer à améliorer ta boutique, en créer d'autres ou tester d'autres produits, tu peux passer à ${starter.name}. Comme tu as déjà payé ta boutique, ton premier mois est offert :
- rien à payer aujourd'hui ;
- ${starter.monthly} € par mois seulement à partir du mois suivant ;
- tu peux arrêter en un clic depuis ton compte avant cette date, et tu ne paies rien.

Ce que ça t'apporte : boutiques illimitées, 100 photos et 150 messages à l'IA par mois, et toutes tes retouches.

L'offre est valable jusqu'au ${day(ends)} :
${link}

Et si tu as juste besoin d'un peu plus de temps pour finir ta boutique, tu peux aussi ajouter 7 jours de retouches, sans abonnement, depuis la même page.

Si tu as une question, réponds à ce mail : je te réponds moi-même.

Ezechiel
Vigenia

Tu reçois cet e-mail car tu as acheté « Ma boutique » sur Vigenia. C'est le seul que je t'envoie à ce sujet.`;
}
