import "server-only";
import Stripe from "stripe";
import type { Invoice, PlanId, Subscription } from "@/lib/api/types";
import { formatMoney } from "@/lib/format";
import { ADPACK, EXTEND, LAUNCH_OFFER, LIFETIME, PLANS, QUARTER, SINGLE, UPGRADE, WAITLIST_PRICES, withOffer } from "@/lib/content/pricing";
import { env } from "./env";
import { HttpError } from "./http";
import { notifyOwner, purchaseMessage, renewalMessage, saleMessage } from "./notify";
import { db, must } from "./supabase";
import { isWaitlistMember } from "./waitlist";
import { referralPaid } from "./referral";
import type { UserRow } from "./auth";

// Abonnements Vigenia payés par carte sur vigenia.com (Stripe Checkout).
// Le prix est fixé au moment du paiement (prix liste d'attente, offre de lancement ou prix normal) et
// reste le même à vie pour cet abonnement : aucun identifiant de prix à configurer dans Stripe.

type PaidPlan = "pro" | "agency";
export type BillingInterval = "month" | "quarter" | "year";
const NAMES: Record<PaidPlan, string> = { pro: "Vigenia Starter", agency: "Vigenia Pro" };

let client: Stripe | null = null;
export const stripe = () => (client ??= new Stripe(env.stripeKey()));

type SubRow = { stripe_subscription_id: string | null; current_period_end: string | null; plan: PlanId; test: boolean; cancel_at_period_end: boolean | null } | null;
const subRow = async (userId: string) =>
  must(await db().from("subscriptions").select("stripe_subscription_id, current_period_end, plan, test, cancel_at_period_end").eq("user_id", userId).maybeSingle()) as SubRow;

// Fin de l'offre (24 h après l'inscription, premier abonnement seulement), ou null.
export async function launchOfferEndsAt(user: UserRow) {
  const ends = new Date(user.created_at).getTime() + LAUNCH_OFFER.hours * 3_600_000;
  if (ends <= Date.now()) return null;
  const sub = await subRow(user.id);
  return sub?.stripe_subscription_id ? null : new Date(ends).toISOString();
}

// Offre en cours, pendant 24 h après l'inscription : prix spécial (abonnements) ou bienvenue (« Ma boutique » à 39 €).
export async function launchOffer(user: UserRow, cookie?: string | null) {
  const endsAt = await launchOfferEndsAt(user);
  return { endsAt, kind: endsAt ? ((await isWaitlistMember(user, cookie)) ? "waitlist" as const : "launch" as const) : null };
}

// Prix payé à chaque période, en euros, selon l'offre (le même que celui affiché sur le site).
// Réduction personnelle encore valable (ex. −15 % envoyée par e-mail), en %, ou 0.
export const activeDiscount = (user: Pick<UserRow, "discount_percent" | "discount_until">) =>
  user.discount_percent && user.discount_until && new Date(user.discount_until).getTime() > Date.now() ? user.discount_percent : 0;
// Prix avec la réduction personnelle (arrondi à l'euro), pour le site et pour Stripe.
export const discounted = (base: number, percent: number) => Math.round(base * (1 - percent / 100));
// Réduction personnelle sur les paiements uniques (« Ma boutique », « À vie ») : −10 %, envoyée par e-mail à ceux qui
// ont hésité au paiement (demandé par Ezechiel le 29 déc. 2026), jusqu'à users.single_discount_until.
export const ONE_TIME_PERCENT = 10;
export const oneTimeDiscount = (user: Pick<UserRow, "single_discount_until">) =>
  user.single_discount_until && new Date(user.single_discount_until).getTime() > Date.now() ? ONE_TIME_PERCENT : 0;

export function priceFor(plan: PaidPlan, interval: BillingInterval, offer: "waitlist" | "launch" | null) {
  const info = PLANS.find((p) => p.id === plan)!;
  if (interval === "quarter") return QUARTER.price; // Starter seulement (vérifié avant)
  const base = interval === "year" ? info.yearly : info.monthly;
  if (offer === "waitlist") return WAITLIST_PRICES[plan][interval === "year" ? "yearly" : "monthly"];
  if (offer === "launch") return withOffer(base);
  return base;
}

// Client Stripe introuvable avec la clé actuelle (ex. créé en mode test, puis passage en mode réel).
const missing = (e: unknown) => (e as { code?: string })?.code === "resource_missing";

// Nouveau client Stripe (aucun, ou l'ancien n'existe plus avec cette clé) : on remplace l'identifiant enregistré.
async function newCustomer(user: UserRow) {
  const c = await stripe().customers.create({ email: user.email, name: user.first_name || undefined, metadata: { user_id: user.id } });
  await db().from("users").update({ stripe_customer_id: c.id }).eq("id", user.id);
  return c.id;
}

// Page de paiement Stripe pour l'offre choisie. Le client enregistré est utilisé tel quel (un appel Stripe de
// moins) ; s'il n'existe plus (ex. créé en mode test), on en crée un et on recommence une seule fois.
export async function checkoutUrl(user: UserRow, plan: PaidPlan, interval: BillingInterval, cookie?: string | null, upgrade = false) {
  if (interval === "quarter" && plan !== "pro") throw new HttpError(400, "invalid_input", "L'offre 3 mois existe seulement pour Starter.");
  const [{ kind: offer }, saved] = await Promise.all([upgrade ? { kind: null } : launchOffer(user, cookie), user.stripe_customer_id ?? newCustomer(user)]);
  try {
    return await createSession(user, plan, interval, offer, saved, upgrade);
  } catch (e) {
    if (!missing(e) || !user.stripe_customer_id) throw e;
    return createSession(user, plan, interval, offer, await newCustomer(user), upgrade);
  }
}

// Offre après « Ma boutique » : du 5e au 14e jour après l'achat, Starter au mois avec le 1er mois offert.
export function upgradeOffer(user: UserRow, single_paid_at: string | null | undefined, hasSubscription: boolean) {
  if (!user.single_store_id || !single_paid_at || hasSubscription || user.lifetime_since) return null;
  const day = (Date.now() - new Date(single_paid_at).getTime()) / 86_400_000;
  if (day < UPGRADE.fromDay - 1 || day > UPGRADE.untilDay) return null; // dès le 5e jour (4 jours pleins écoulés)
  const endsAt = new Date(new Date(single_paid_at).getTime() + UPGRADE.untilDay * 86_400_000).toISOString();
  return { endsAt, freeDays: UPGRADE.freeDays };
}

async function createSession(user: UserRow, plan: PaidPlan, interval: BillingInterval, offer: "waitlist" | "launch" | null, customer: string, upgrade = false) {
  const percent = activeDiscount(user);
  const info = PLANS.find((p) => p.id === plan)!;
  const base = interval === "quarter" ? QUARTER.price : interval === "year" ? info.yearly : info.monthly;
  const firstCharge = new Date(Date.now() + UPGRADE.freeDays * 86_400_000);
  const firstDay = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long" }).format(firstCharge);
  // Réduction personnelle : on garde le prix le plus bas (elle reste valable à vie sur cet abonnement).
  const amount = percent ? Math.min(priceFor(plan, interval, offer), discounted(base, percent)) : priceFor(plan, interval, offer);
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: user.id,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: amount * 100,
        recurring: interval === "quarter" ? { interval: "month", interval_count: 3 } : { interval },
        product_data: {
          name: `${NAMES[plan]}${interval === "quarter" ? " · 3 mois" : ""}`,
          description: `${percent ? `Réduction personnelle −${percent} % à vie. ` : offer === "waitlist" ? "Prix spécial à vie. " : ""}Ta boutique Shopify complète : textes, photos, éditeur IA et mise en ligne guidée. Sans engagement.`,
          images: [`${env.appUrl()}/brand/icon-512.png`],
        },
      },
    }],
    subscription_data: {
      metadata: { user_id: user.id, plan, interval, offer: upgrade ? "upgrade" : percent ? `discount-${percent}` : offer ?? "none" },
      // Acheteur « Ma boutique » : rien à payer avant 30 jours, puis le prix normal chaque mois.
      ...(upgrade ? { trial_period_days: UPGRADE.freeDays } : {}),
    },
    ...(offer || percent || upgrade ? {} : { allow_promotion_codes: true }),
    locale: "fr",
    // Rassure juste au-dessus du bouton de paiement.
    custom_text: { submit: { message: upgrade
      ? `Rien à payer aujourd'hui : ton premier mois est offert. Le ${firstDay}, ${amount} € seront prélevés, puis chaque mois. Tu peux arrêter en un clic depuis ton compte Vigenia avant cette date, et tu ne paieras rien.`
      : "Sans engagement : tu peux arrêter ton abonnement en un clic depuis ton compte Vigenia. Ta boutique se crée juste après le paiement. En payant, tu demandes que ta boutique soit créée tout de suite et tu renonces à ton droit de rétractation (article L221-28 du Code de la consommation)." } },
    success_url: `${env.appUrl()}/app/abonnement?checkout=success`,
    cancel_url: `${env.appUrl()}/app/abonnement`,
  });
  if (!session.url) throw new HttpError(502, "billing_failed", "Le paiement n'a pas pu être préparé. Réessaie dans un instant.");
  return session.url;
}

const LEGAL = "En payant, tu demandes que ta commande soit exécutée tout de suite et tu renonces à ton droit de rétractation (article L221-28 du Code de la consommation).";
export type OneTime = "single" | "lifetime" | "extend";
const line = (name: string, description: string, euros: number) => ({
  quantity: 1,
  price_data: { currency: "eur", unit_amount: euros * 100, product_data: { name, description, images: [`${env.appUrl()}/brand/icon-512.png`] } },
});

// Paiements uniques : « Ma boutique » (39 €, option 5 visuels pub à 9 €), « À vie » (150 €), +7 jours de retouches (15 €).
export async function singleCheckoutUrl(user: UserRow, storeId: string | null, kind: OneTime = "single", adPack = false) {
  // Réduction personnelle −10 % : sur « Ma boutique » et « À vie » seulement (pas sur les options).
  const off = kind === "extend" ? 0 : oneTimeDiscount(user);
  const pay = (euros: number) => (off ? discounted(euros, off) : euros);
  const note = off ? ` Réduction personnelle −${off} %.` : "";
  const meta: Record<string, string> = { kind, user_id: user.id, ...(storeId ? { store_id: storeId } : {}), ...(adPack ? { ad_pack: "1" } : {}), ...(off ? { discount: String(off) } : {}) };
  const lines = kind === "lifetime"
    ? [line("Vigenia · À vie", `Un seul paiement, aucun abonnement. Les ${LIFETIME.fullMonths} premiers mois : tout le Starter. Ensuite, à vie : 1 boutique, 30 photos et 50 messages à l'IA par mois, et un crédit IA réduit.${note}`, pay(LIFETIME.price))]
    : kind === "extend"
      ? [line(`Vigenia · +${EXTEND.days} jours de retouches`, `${EXTEND.days} jours de plus pour modifier ta boutique avec l'IA. Paiement unique.`, EXTEND.price)]
      : [
          line("Vigenia · Ma boutique", `Ta boutique complète (textes, photos, design, thème Shopify) et ${SINGLE.days} jours de retouches avec l'IA. Paiement unique, sans abonnement.${note}`, pay(SINGLE.price)),
          ...(adPack ? [line(`Vigenia · ${ADPACK.count} visuels pub`, `${ADPACK.count} images verticales de ton produit avec une accroche, prêtes pour TikTok et Instagram.`, ADPACK.price)] : []),
        ];
  const message = kind === "lifetime"
    ? `Un seul paiement, jamais de prélèvement chaque mois. ${LEGAL}`
    : kind === "extend" ? `Paiement unique, sans abonnement. ${LEGAL}`
      : `Paiement unique, sans abonnement. Ta boutique complète se crée juste après le paiement. ${LEGAL}`;
  const create = (customer: string) => stripe().checkout.sessions.create({
    mode: "payment",
    customer,
    client_reference_id: user.id,
    line_items: lines,
    metadata: meta,
    payment_intent_data: { metadata: meta },
    locale: "fr",
    custom_text: { submit: { message } },
    success_url: `${env.appUrl()}/app/abonnement?checkout=success`,
    cancel_url: storeId && kind === "single" ? `${env.appUrl()}/app/boutiques/${storeId}` : `${env.appUrl()}/app/abonnement`,
  });
  let session;
  try {
    session = await create(user.stripe_customer_id ?? await newCustomer(user));
  } catch (e) {
    if (!missing(e) || !user.stripe_customer_id) throw e;
    session = await create(await newCustomer(user));
  }
  if (!session.url) throw new HttpError(502, "billing_failed", "Le paiement n'a pas pu être préparé. Réessaie dans un instant.");
  return session.url;
}

// Paiement unique réussi (webhook) : « Ma boutique » (7 jours de droits Starter pour cette boutique, option visuels pub),
// « À vie » (droits permanents) ou +7 jours de retouches. Vente enregistrée.
export async function singlePaid(s: Stripe.Checkout.Session) {
  const userId = s.metadata?.user_id;
  const kind = s.metadata?.kind as OneTime | undefined;
  if (!kind || !["single", "lifetime", "extend"].includes(kind) || !userId || s.payment_status !== "paid") return;
  await applyOneTimePurchase({ userId, kind, storeId: s.metadata?.store_id ?? null, adPack: s.metadata?.ad_pack === "1", amountCents: s.amount_total ?? 0, currency: "EUR", live: s.livemode, externalId: `${kind}:${s.id}` });
}

// Droits d'un paiement unique, quel que soit le moyen de paiement (Stripe sur le site, Shopify dans l'app).
export async function applyOneTimePurchase(p: { userId: string; kind: OneTime; storeId: string | null; adPack: boolean; amountCents: number; currency: string; live: boolean; externalId: string }) {
  const { userId, kind, storeId } = p;
  const now = new Date().toISOString();
  const user = must(await db().from("users").select("email, single_until").eq("id", userId).maybeSingle()) as { email: string; single_until: string | null } | null;
  // Un client qui paie n'attend jamais une pause d'IA d'avant son achat : la création complète démarre tout de suite.
  await db().from("users").update({ ai_blocked_until: null, ai_spent_micros: 0, ai_window_start: now, ai_session_start: null, ai_session_spent_micros: 0 }).eq("id", userId).not("ai_blocked_until", "is", null);
  let label = "Ma boutique (paiement unique)";
  if (kind === "single") {
    const until = new Date(Date.now() + SINGLE.days * 86_400_000).toISOString();
    await db().from("users").update({ single_until: until, single_store_id: storeId ?? null }).eq("id", userId);
    // La boutique reste marquée comme payée, même si le client en achète une autre plus tard.
    if (storeId) await db().from("stores").update({ single_paid_at: now, ...(p.adPack ? { ad_pack_paid_at: now } : {}) }).eq("id", storeId).eq("user_id", userId);
    if (p.adPack) label += ` + ${ADPACK.count} visuels pub`;
  } else if (kind === "lifetime") {
    await db().from("users").update({ lifetime_since: now }).eq("id", userId);
    label = "À vie (paiement unique)";
  } else {
    const from = Math.max(Date.now(), user?.single_until ? new Date(user.single_until).getTime() : 0);
    await db().from("users").update({ single_until: new Date(from + EXTEND.days * 86_400_000).toISOString() }).eq("id", userId);
    label = `+${EXTEND.days} jours de retouches`;
  }
  await notifyOwner(`💰 Nouvelle vente Vigenia${p.live ? "" : " (test)"}`, purchaseMessage(user?.email ?? "Un client", label, formatMoney(p.amountCents, p.currency)), { source: /shopify/i.test(p.externalId) ? "shopify" : "stripe" });
  if (p.live) {
    await logRevenue({ user_id: userId, kind: "payment", plan: kind as PlanId, amount_cents: p.amountCents, currency: p.currency, external_id: p.externalId });
    await referralPaid(userId, p.amountCents);
  }
}

export async function portalUrl(user: UserRow) {
  if (!user.stripe_customer_id) throw new HttpError(404, "not_found", "Aucun abonnement sur ce compte.");
  try {
    const s = await stripe().billingPortal.sessions.create({ customer: user.stripe_customer_id, return_url: `${env.appUrl()}/app/abonnement` });
    return s.url;
  } catch (e) {
    if (missing(e)) throw new HttpError(404, "not_found", "Aucun abonnement sur ce compte.");
    throw e;
  }
}

const planOf = (sub: Stripe.Subscription): PaidPlan | null => {
  const m = sub.metadata?.plan;
  return m === "pro" || m === "agency" ? m : null;
};

// Abonnement Stripe → base de données (appelé par le webhook, au retour du paiement et par le cron).
export async function syncSubscription(sub: Stripe.Subscription) {
  const userId = sub.metadata?.user_id
    ?? (must(await db().from("users").select("id").eq("stripe_customer_id", String(sub.customer)).maybeSingle()) as { id: string } | null)?.id;
  if (!userId) return;
  const before = await subRow(userId);
  const user = must(await db().from("users").select("plan, email").eq("id", userId).maybeSingle()) as { plan: PlanId; email: string } | null;
  const item = sub.items.data[0];
  const mapped = planOf(sub);
  const active = ["active", "trialing", "past_due"].includes(sub.status);
  const plan: PlanId = active && mapped ? mapped : "free";
  const rec = item?.price.recurring;
  const interval = rec?.interval === "year" ? "year" : rec?.interval === "month" && rec.interval_count === 3 ? "quarter" : "month";
  const amount = item?.price.unit_amount ?? null;
  const periodEnd = item?.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null;
  await db().from("subscriptions").upsert({
    user_id: userId,
    stripe_subscription_id: sub.id,
    plan,
    status: sub.status === "canceled" || sub.status === "incomplete_expired" ? "canceled" : sub.status === "past_due" ? "past_due" : sub.status === "trialing" ? "trialing" : "active",
    interval,
    current_period_end: periodEnd,
    cancel_at_period_end: sub.cancel_at_period_end,
    amount_cents: amount,
    currency: (item?.price.currency ?? "eur").toUpperCase(),
    // Un abonnement marqué « test » à la main (paiement d'essai du fondateur) le reste.
    test: !sub.livemode || (before?.test === true && before.stripe_subscription_id === sub.id),
    updated_at: new Date().toISOString(),
  });
  await db().from("users").update({ plan }).eq("id", userId);

  // Arrêt programmé depuis l'espace Stripe : on garde la réponse à l'enquête de résiliation de Stripe.
  // Pas de notification sur le téléphone pour un arrêt (choix du fondateur) : seules les ventes en envoient.
  const why = sub.cancellation_details;
  if (sub.cancel_at_period_end && !before?.cancel_at_period_end && (why?.feedback || why?.comment)) {
    try {
      await db().from("cancel_feedback").insert({ user_id: userId, email: user?.email ?? null, plan: before?.plan ?? plan, reason: why.feedback ? `stripe:${why.feedback}` : null, wish: null, details: why.comment || null });
    } catch (e) {
      console.warn("cancel_feedback stripe", e);
    }
  }

  const was = user?.plan ?? "free";
  const info = PLANS.find((p) => p.id === plan);
  if (was === "free" && plan !== "free" && info) {
    const offer = sub.metadata?.offer;
    // Stripe envoie souvent 2 événements presque en même temps (abonnement créé puis mis à jour) : une seule notification.
    const { error: seen } = await db().from("webhook_events").insert({ id: `notify:new:${sub.id}` });
    if (!seen) await notifyOwner(`💰 Nouvelle vente Vigenia${sub.livemode ? "" : " (test)"}`, saleMessage(user?.email ?? "Un client", info.name, `${formatMoney(amount ?? 0, "EUR")}/${interval === "year" ? "an" : interval === "quarter" ? "3 mois" : "mois"}${offer === "waitlist" ? " avec le prix spécial" : offer === "upgrade" ? " (1er mois offert, après Ma boutique)" : ""}`), { source: "stripe" });
    if (sub.livemode && before?.stripe_subscription_id !== sub.id) {
      await logRevenue({ user_id: userId, kind: "new", plan, amount_cents: amount ?? 0, currency: "EUR", external_id: `new:${sub.id}` });
      // La facture payée arrive souvent juste avant : son paiement a été noté avec l'ancien plan (« free »).
      await db().from("revenue_events").update({ plan }).eq("user_id", userId).eq("kind", "payment").eq("plan", "free");
    }
  } else if (was !== "free" && plan === "free") {
    if (sub.livemode && !before?.test && before?.plan && before.plan !== "free") await logRevenue({ user_id: userId, kind: "cancel", plan: before.plan, external_id: `cancel:${sub.id}` });
  }
}

// Facture payée : historique des encaissements (tableau de bord) et commission d'affiliation.
export async function invoicePaid(invoice: Stripe.Invoice) {
  if (!invoice.amount_paid || !invoice.customer || !invoice.livemode) return;
  const user = must(await db().from("users").select("id, email, plan, referred_by").eq("stripe_customer_id", String(invoice.customer)).maybeSingle()) as { id: string; email: string | null; plan: PlanId; referred_by: string | null } | null;
  if (!user) return;
  await logRevenue({ user_id: user.id, kind: "payment", plan: user.plan, amount_cents: invoice.amount_paid, currency: invoice.currency.toUpperCase(), external_id: `pay:${invoice.id}` });
  // Renouvellement mensuel (le 1er paiement est déjà annoncé comme « Nouvelle vente ») : notification « Vente MRR ».
  if (invoice.billing_reason === "subscription_cycle") {
    const { error: seen } = await db().from("webhook_events").insert({ id: `notify:mrr:${invoice.id}` });
    const test = (await subRow(user.id))?.test === true;
    const info = PLANS.find((p) => p.id === user.plan);
    if (!seen) await notifyOwner(`💰 Vente MRR${test ? " (test)" : ""}`, renewalMessage(user.email ?? "Un client", info?.name ?? "Vigenia", formatMoney(invoice.amount_paid, invoice.currency.toUpperCase())), { source: "stripe" }).catch(() => {});
  }
  await referralPaid(user.id, invoice.amount_paid);
  if (!user.referred_by) return;
  const aff = must(await db().from("affiliates").select("user_id, commission_rate").eq("code", user.referred_by).maybeSingle()) as { user_id: string; commission_rate: number } | null;
  if (!aff || aff.user_id === user.id) return;
  const first = must(await db().from("affiliate_events").select("created_at").eq("kind", "payment").eq("referred_user_id", user.id).order("created_at").limit(1).maybeSingle()) as { created_at: string } | null;
  if (first && Date.now() - new Date(first.created_at).getTime() > 365 * 86_400_000) return; // 12 premiers mois
  await db().from("affiliate_events").upsert(
    { code: user.referred_by, kind: "payment", amount_cents: Math.round(invoice.amount_paid * Number(aff.commission_rate)), referred_user_id: user.id, external_id: invoice.id },
    { onConflict: "external_id", ignoreDuplicates: true },
  );
}

async function logRevenue(row: { user_id: string; kind: "new" | "payment" | "cancel"; plan: PlanId; amount_cents?: number; currency?: string; external_id: string }) {
  await db().from("revenue_events").upsert({ ...row, source: "stripe" }, { onConflict: "external_id", ignoreDuplicates: true });
}

// Relit chez Stripe le dernier abonnement du client (retour du paiement, bouton « Actualiser », cron).
export async function syncFromStripe(userId: string) {
  const user = must(await db().from("users").select("stripe_customer_id").eq("id", userId).maybeSingle()) as { stripe_customer_id: string | null } | null;
  if (!user?.stripe_customer_id) return;
  const list = await stripe().subscriptions.list({ customer: user.stripe_customer_id, status: "all", limit: 5 }).catch((e) => {
    if (missing(e)) return null;
    throw e;
  });
  if (!list) return;
  const sub = list.data.find((s) => ["active", "trialing", "past_due"].includes(s.status)) ?? list.data[0];
  if (sub) await syncSubscription(sub);
}

// Arrêt de l'abonnement : il reste actif jusqu'à la fin de la période déjà payée.
export async function cancelSubscriptionNow(userId: string) {
  const row = await subRow(userId);
  if (!row?.stripe_subscription_id) return;
  await syncSubscription(await stripe().subscriptions.update(row.stripe_subscription_id, { cancel_at_period_end: true }));
}

export async function billingFor(user: UserRow): Promise<{ subscription: Subscription; invoices: Invoice[]; billingUrl: string | null }> {
  const row = must(await db().from("subscriptions").select("*").eq("user_id", user.id).maybeSingle()) as Record<string, any> | null;
  const subscription: Subscription = row
    ? { plan: row.plan, status: row.status, interval: row.interval, renewsAt: row.current_period_end, cancelAtPeriodEnd: row.cancel_at_period_end, amount: row.amount_cents ?? null, currency: row.currency ?? "EUR" }
    : { plan: user.plan, status: "active", interval: null, renewsAt: null, cancelAtPeriodEnd: false };
  let invoices: Invoice[] = [];
  if (user.stripe_customer_id) {
    try {
      const list = await stripe().invoices.list({ customer: user.stripe_customer_id, limit: 24 });
      invoices = list.data.filter((i) => i.status !== "draft" && (i.amount_paid || i.amount_due) > 0).map((i) => ({
        id: i.id!, number: i.number ?? "", amount: i.amount_paid || i.amount_due, currency: i.currency.toUpperCase(),
        status: i.status === "paid" ? "paid" : i.status === "void" ? "void" : "open", pdfUrl: i.invoice_pdf ?? "#", createdAt: new Date(i.created * 1000).toISOString(),
      }));
    } catch (e) {
      if (!missing(e)) console.error("Factures Stripe", e);
    }
  }
  return { subscription, invoices, billingUrl: null };
}
