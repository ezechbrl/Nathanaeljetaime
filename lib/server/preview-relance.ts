import "server-only";
import { PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { sendEmail } from "./email";
import { trackEmail } from "./email-tracking";
import { mailLink } from "./mail-link";
import { isOwnerEmail } from "./owner";
import { db, must } from "./supabase";

// Demandé par Ezechiel le 28 déc. 2026 (« envoie les mails ») : un seul e-mail honnête, « ta boutique est prête »,
// aux inscrits qui ont un aperçu non payé. Envoi unique (comptes créés avant le 28 déc. 18 h UTC), sans réduction ni
// compte à rebours. Par petits groupes, de jour seulement, pour ne pas épuiser le quota d'envoi de Resend
// (les codes de connexion passent aussi par Resend).
const KIND = "relance-apercu";
const BEFORE = "2026-12-28T18:00:00Z";
const PER_RUN = 20;
const PER_DAY = 60;
const TEST = /^(ezechiel\.barrellon|zouzou\.barrellon)/i;

export async function sendPreviewRelance() {
  const now = Date.now();
  const parisHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" }).format(new Date(now)));
  if (parisHour >= 21 || parisHour < 9) return 0; // jamais la nuit
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(now)); // AAAA-MM-JJ
  const done = must(await db().from("webhook_events").select("id, created_at").like("id", `${KIND}:%`)) as { id: string; created_at: string }[];
  const sentToday = done.filter((d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(d.created_at)) === today).length;
  const budget = Math.min(PER_RUN, PER_DAY - sentToday);
  if (budget <= 0) return 0;
  const already = new Set(done.map((d) => d.id.slice(KIND.length + 1)));

  const users = must(await db().from("users").select("id, email, first_name, plan, single_store_id, lifetime_since, emails_off")
    .eq("plan", "free").is("single_store_id", null).lt("created_at", BEFORE)) as Record<string, any>[];
  const todo = users.filter((u) => u.email && !u.emails_off && !u.lifetime_since && !already.has(u.id)
    && !isOwnerEmail(u.email) && !TEST.test(u.email) && !/@shopify\.com$/i.test(u.email));
  if (!todo.length) return 0;
  const ids = todo.map((u) => u.id);
  const [stores, paid, recent] = await Promise.all([
    db().from("stores").select("id, name, user_id, created_at").in("user_id", ids).order("created_at", { ascending: false }),
    db().from("revenue_events").select("user_id").in("user_id", ids).or("kind.eq.new,kind.eq.single,and(kind.eq.payment,plan.eq.single)"),
    // Pas de nouveau mail à qui en a reçu un de notre part ces 3 derniers jours.
    db().from("email_events").select("user_id").in("user_id", ids).gte("sent_at", new Date(now - 3 * 86_400_000).toISOString()),
  ]).then((rs) => rs.map((r) => must(r) as Record<string, any>[]));
  const paidIds = new Set(paid.map((p) => p.user_id));
  const recentIds = new Set(recent.map((r) => r.user_id));

  let sent = 0;
  for (const u of todo) {
    if (sent >= budget) break;
    const store = stores.find((s) => s.user_id === u.id);
    if (!store || paidIds.has(u.id) || recentIds.has(u.id)) continue;
    const email = String(u.email);
    const ok = await sendEmail(email, store.name ? `Ta boutique ${store.name} est prête` : "Ta boutique Vigenia est prête", text(u.first_name, store.name, mailLink(`/app/boutiques/${store.id}`, u.id, KIND)));
    if (ok) {
      sent++;
      await db().from("webhook_events").insert({ id: `${KIND}:${u.id}` }).then(() => {}, () => {});
      await trackEmail(ok, KIND, email, u.id);
    }
    await new Promise((r) => setTimeout(r, 600)); // limite de Resend : 2 envois par seconde
  }
  return sent;
}

function text(firstName: string | null, store: string | null, link: string) {
  const starter = PAID_PLANS[0];
  return `Salut${firstName ? ` ${firstName}` : ""},

C'est Ezechiel, le créateur de Vigenia. Ta boutique${store ? ` ${store}` : ""} est toujours dans ton compte : le design, les textes, les photos et la fiche produit sont déjà faits.

Tu peux la revoir ici :
${link}

Pour l'installer sur ton compte Shopify, tu as deux possibilités :
- « Ma boutique » : ${SINGLE.price} € une seule fois, sans abonnement ;
- ${starter.name} : ${starter.monthly} € par mois, si tu veux créer d'autres boutiques et les modifier avec l'IA.

Si quelque chose te bloque (le prix, Shopify, le choix du produit), réponds simplement à ce mail : je te réponds moi-même.

Ezechiel
Vigenia

Tu reçois cet e-mail car tu as créé une boutique sur Vigenia. Pour ne plus recevoir de mail de ma part, réponds « stop ».`;
}
