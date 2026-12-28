import "server-only";
import type { Invoice, PlanId, Subscription } from "@/lib/api/types";
import { formatMoney } from "@/lib/format";
import { ADPACK, EXTEND, LAUNCH_OFFER, LIFETIME, PLANS, SINGLE, WAITLIST_PRICES } from "@/lib/content/pricing";
import { applyOneTimePurchase, type OneTime } from "./stripe-billing";
import { env } from "./env";
import { HttpError } from "./http";
import { notifyOwner, renewalMessage, saleMessage } from "./notify";
import { connectionFor, graphql } from "./shopify";
import { db, must } from "./supabase";
import { isWaitlistMember } from "./waitlist";
import type { UserRow } from "./auth";

// Abonnements Vigenia facturés par Shopify (Billing API), obligatoire pour l'App Store (règle 1.2).
// Le marchand approuve la charge sur une page Shopify ; le montant s'ajoute à sa facture Shopify.

type PaidPlan = "pro" | "agency";
const NAMES: Record<PaidPlan, string> = { pro: "Vigenia Starter", agency: "Vigenia Pro" };
// Nom affiché par Shopify sur la page « Approuver l'abonnement » et sur la facture : le seul texte que l'app contrôle.
// Il reprend les vraies limites de l'offre (lib/content/pricing.ts).
const perks = (id: PaidPlan) => {
  const l = PLANS.find((p) => p.id === id)!.limits;
  const n = (v: string) => parseInt(v, 10);
  return id === "agency"
    ? `3 boutiques Shopify, ${n(l.images)} photos et ${n(l.conversations)} messages IA par mois, support prioritaire`
    : `boutiques illimitées, ${n(l.images)} photos et ${n(l.conversations)} messages IA par mois`;
};
const fullName = (id: PaidPlan) => `${NAMES[id]} · ${perks(id)}`;
// Les anciens abonnements portent le nom court : on reconnaît l'offre au début du nom.
const planOfName = (name: string): PaidPlan | null => (name.startsWith(NAMES.agency) ? "agency" : name.startsWith(NAMES.pro) ? "pro" : null);
export const USD_PER_EUR = 1.1; // boutiques facturées en dollars : prix converti et arrondi

type SubRow = { shopify_subscription_id: string | null; stripe_subscription_id: string | null; current_period_end: string | null; plan: PlanId; test: boolean } | null;
const subRow = async (userId: string) =>
  must(await db().from("subscriptions").select("shopify_subscription_id, stripe_subscription_id, current_period_end, plan, test").eq("user_id", userId).maybeSingle()) as SubRow;

// Fin de l'offre de lancement (24 h après l'inscription, premier abonnement seulement), ou null.
export async function launchOfferEndsAt(user: UserRow) {
  const ends = new Date(user.created_at).getTime() + LAUNCH_OFFER.hours * 3_600_000;
  if (ends <= Date.now()) return null;
  const sub = await subRow(user.id);
  return sub?.shopify_subscription_id || sub?.stripe_subscription_id ? null : new Date(ends).toISOString();
}

// Offre en cours : liste d'attente (prix réservé) ou lancement (−50 %), pendant 24 h après l'inscription.
export async function launchOffer(user: UserRow, cookie?: string | null) {
  const endsAt = await launchOfferEndsAt(user);
  return { endsAt, kind: endsAt ? ((await isWaitlistMember(user, cookie)) ? "waitlist" as const : "launch" as const) : null };
}

// Page de paiement Shopify pour l'offre choisie (prix en euros si la boutique paie Shopify en euros).
export async function checkoutUrl(user: UserRow, plan: PaidPlan, interval: "month" | "year", cookie?: string | null) {
  const [conn, { kind: offer }] = await Promise.all([connectionFor(user.id, null), launchOffer(user, cookie)]);
  const info = PLANS.find((p) => p.id === plan)!;
  const d = await graphql<{ shop: { plan: { partnerDevelopment: boolean } }; shopBillingPreferences: { currency: string } | null }>(conn.shop, conn.token,
    `{ shop { plan { partnerDevelopment } } shopBillingPreferences { currency } }`).catch(() => null);
  const eur = !d?.shopBillingPreferences || d.shopBillingPreferences.currency === "EUR";
  const base = interval === "year" ? info.yearly : info.monthly;
  const amount = eur ? base : Math.round(base * USD_PER_EUR);
  // Liste d'attente : remise fixe pour arriver pile au prix réservé (à vie).
  const target = WAITLIST_PRICES[plan][interval === "year" ? "yearly" : "monthly"];
  const off = amount - (eur ? target : Math.round(target * USD_PER_EUR));
  // Boutiques de développement : Shopify n'accepte que des charges de test.
  const test = process.env.SHOPIFY_BILLING_TEST === "1" || Boolean(d?.shop.plan.partnerDevelopment);
  const res = await graphql<{ appSubscriptionCreate: { confirmationUrl: string | null; userErrors: { message: string }[] } }>(conn.shop, conn.token,
    `mutation ($name: String!, $returnUrl: URL!, $test: Boolean, $lineItems: [AppSubscriptionLineItemInput!]!) {
      appSubscriptionCreate(name: $name, returnUrl: $returnUrl, test: $test, lineItems: $lineItems, replacementBehavior: APPLY_IMMEDIATELY) {
        confirmationUrl userErrors { message }
      }
    }`,
    {
      name: fullName(plan),
      returnUrl: adminAppUrl(conn.shop, "?billing=1"),
      test,
      lineItems: [{ plan: { appRecurringPricingDetails: {
        price: { amount, currencyCode: eur ? "EUR" : "USD" },
        interval: interval === "year" ? "ANNUAL" : "EVERY_30_DAYS",
        // Remise à vie (sans limite de durée) : prix réservé pour la liste d'attente, sinon −50 % de lancement.
        ...(offer === "waitlist" ? { discount: { value: { amount: off } } } : offer ? { discount: { value: { percentage: LAUNCH_OFFER.percent / 100 } } } : {}),
      } } }],
    });
  const err = res.appSubscriptionCreate.userErrors[0];
  if (err || !res.appSubscriptionCreate.confirmationUrl) throw new HttpError(502, "billing_failed", `Shopify n'a pas pu préparer le paiement : ${err?.message ?? "réessaie dans un instant"}.`);
  await registerSubscriptionWebhook(conn.shop, conn.token).catch(() => {});
  return res.appSubscriptionCreate.confirmationUrl;
}

// Shopify prévient Vigenia quand un abonnement est approuvé, annulé ou expire.
async function registerSubscriptionWebhook(shop: string, token: string) {
  await graphql(shop, token,
    `mutation ($uri: String!) { webhookSubscriptionCreate(topic: APP_SUBSCRIPTIONS_UPDATE, webhookSubscription: { uri: $uri, format: JSON }) { userErrors { message } } }`,
    { uri: `${env.appUrl()}/api/webhooks/shopify` });
}

type ActiveSub = {
  id: string; name: string; status: string; currentPeriodEnd: string | null; test: boolean;
  lineItems: { plan: { pricingDetails: { __typename: string; interval?: string; price?: { amount: string; currencyCode: string }; discount?: { value: { percentage?: number; amount?: { amount: string } } } | null } } }[];
};

// Relit l'abonnement actif chez Shopify et met la base à jour (retour du paiement, webhook, cron).
export async function syncFromShopify(userId: string) {
  const conn = await connectionFor(userId, null);
  const d = await graphql<{ currentAppInstallation: { activeSubscriptions: ActiveSub[] } }>(conn.shop, conn.token, `{
    currentAppInstallation { activeSubscriptions { id name status currentPeriodEnd test
      lineItems { plan { pricingDetails { __typename ... on AppRecurringPricing { interval price { amount currencyCode }
        discount { value { ... on AppSubscriptionDiscountPercentage { percentage } ... on AppSubscriptionDiscountAmount { amount { amount } } } } } } } } } }
  }`);
  const sub = d.currentAppInstallation.activeSubscriptions.find((s) => planOfName(s.name) && s.status === "ACTIVE");
  const before = await subRow(userId);
  const user = must(await db().from("users").select("plan, email, referred_by").eq("id", userId).maybeSingle()) as { plan: PlanId; email: string; referred_by: string | null } | null;

  if (!sub) {
    // Plus d'abonnement Shopify actif : on ne retire que ce que Shopify facturait (pas un accès offert).
    if (before?.shopify_subscription_id) {
      await db().from("subscriptions").update({ plan: "free", status: "canceled", updated_at: new Date().toISOString() }).eq("user_id", userId);
      if (!before.test) await logRevenue({ user_id: userId, kind: "cancel", plan: before.plan, external_id: `cancel:${before.shopify_subscription_id}` });
      await db().from("users").update({ plan: "free" }).eq("id", userId);
    }
    return;
  }
  const plan = planOfName(sub.name)!;
  const p = sub.lineItems[0]?.plan.pricingDetails;
  const interval = p?.interval === "ANNUAL" ? "year" : "month";
  const pct = p?.discount?.value.percentage ?? 0;
  const off = Number(p?.discount?.value.amount?.amount ?? 0);
  const amount = Math.round(Math.max(0, Number(p?.price?.amount ?? 0) * (1 - pct) - off) * 100);
  await db().from("subscriptions").upsert({
    user_id: userId, shopify_subscription_id: sub.id, shop_domain: conn.shop, plan, status: "active", interval,
    current_period_end: sub.currentPeriodEnd, cancel_at_period_end: false, amount_cents: amount, currency: p?.price?.currencyCode ?? "EUR", test: sub.test,
    updated_at: new Date().toISOString(),
  });
  await db().from("users").update({ plan }).eq("id", userId);

  const info = PLANS.find((x) => x.id === plan);
  if ((user?.plan ?? "free") === "free" && info) {
    // Boutique de développement : paiement de test, rien n'est débité. On le dit clairement dans la notification.
    await notifyOwner(sub.test ? "🧪 Paiement de TEST (rien n'est débité)" : "💰 Nouvelle vente Vigenia", saleMessage(user?.email ?? "Un client", info.name, `${formatMoney(amount, p?.price?.currencyCode ?? "EUR")}/${interval === "year" ? "an" : "mois"}${pct ? " avec l'offre −50 %" : off ? " avec le prix liste d'attente" : ""}`), { source: "shopify" });
  }
  // Historique pour le tableau de bord du fondateur (les charges de test ne comptent pas).
  if (!sub.test) {
    const currency = p?.price?.currencyCode ?? "EUR";
    if (before?.shopify_subscription_id !== sub.id) await logRevenue({ user_id: userId, kind: "new", plan, amount_cents: amount, currency, external_id: `new:${sub.id}` });
    if (sub.currentPeriodEnd) await logRevenue({ user_id: userId, kind: "payment", plan, amount_cents: amount, currency, external_id: `pay:${sub.id}:${sub.currentPeriodEnd}` });
    // Même abonnement, nouvelle période payée : c'est un renouvellement → notification « Vente MRR ».
    const prevEnd = before?.shopify_subscription_id === sub.id && before.current_period_end ? new Date(before.current_period_end).getTime() : 0;
    if (info && prevEnd && sub.currentPeriodEnd && new Date(sub.currentPeriodEnd).getTime() - prevEnd > 7 * 86_400_000) {
      const { error: seen } = await db().from("webhook_events").insert({ id: `notify:mrr:${sub.id}:${sub.currentPeriodEnd}` });
      if (!seen) await notifyOwner("💰 Vente MRR", renewalMessage(user?.email ?? "Un client", info.name, formatMoney(amount, currency)), { source: "shopify" }).catch(() => {});
    }
  }
  // Nouvelle période payée : commission d'affiliation (12 premiers mois).
  if (!sub.test && sub.currentPeriodEnd && sub.currentPeriodEnd !== before?.current_period_end) await creditAffiliate(userId, user?.referred_by ?? null, amount, `${sub.id}:${sub.currentPeriodEnd}`);
}

async function logRevenue(row: { user_id: string; kind: "new" | "payment" | "cancel"; plan: PlanId; amount_cents?: number; currency?: string; external_id: string }) {
  await db().from("revenue_events").upsert({ ...row, source: "shopify" }, { onConflict: "external_id", ignoreDuplicates: true });
}

async function creditAffiliate(userId: string, code: string | null, amountCents: number, externalId: string) {
  if (!code || !amountCents) return;
  const aff = must(await db().from("affiliates").select("user_id, commission_rate").eq("code", code).maybeSingle()) as { user_id: string; commission_rate: number } | null;
  if (!aff || aff.user_id === userId) return;
  const first = must(await db().from("affiliate_events").select("created_at").eq("kind", "payment").eq("referred_user_id", userId).order("created_at").limit(1).maybeSingle()) as { created_at: string } | null;
  if (first && Date.now() - new Date(first.created_at).getTime() > 365 * 86_400_000) return;
  await db().from("affiliate_events").upsert(
    { code, kind: "payment", amount_cents: Math.round(amountCents * Number(aff.commission_rate)), referred_user_id: userId, external_id: externalId },
    { onConflict: "external_id", ignoreDuplicates: true },
  );
}

// Webhook APP_SUBSCRIPTIONS_UPDATE : on retrouve le client par sa boutique puis on relit Shopify.
export async function syncShopSubscriptions(shop: string) {
  const rows = must(await db().from("shop_connections").select("user_id").eq("shop_domain", shop).eq("status", "active")) as { user_id: string }[];
  for (const r of rows) await syncFromShopify(r.user_id).catch((e) => console.error("Abonnement Shopify", shop, e));
}

export async function cancelSubscriptionNow(userId: string) {
  const row = await subRow(userId);
  if (!row?.shopify_subscription_id) return;
  const conn = await connectionFor(userId, null);
  await graphql(conn.shop, conn.token, `mutation ($id: ID!) { appSubscriptionCancel(id: $id) { userErrors { message } } }`, { id: row.shopify_subscription_id });
  await syncFromShopify(userId);
}

export async function billingFor(user: UserRow): Promise<{ subscription: Subscription; invoices: Invoice[]; billingUrl: string | null }> {
  const row = must(await db().from("subscriptions").select("*").eq("user_id", user.id).maybeSingle()) as Record<string, any> | null;
  const subscription: Subscription = row
    ? { plan: row.plan, status: row.status, interval: row.interval, renewsAt: row.current_period_end, cancelAtPeriodEnd: row.cancel_at_period_end, amount: row.amount_cents ?? null, currency: row.currency ?? "EUR" }
    : { plan: user.plan, status: "active", interval: null, renewsAt: null, cancelAtPeriodEnd: false };
  // Les factures sont celles de Shopify : lien direct vers la page Facturation de l'admin.
  const handle = String(row?.shop_domain ?? "").replace(".myshopify.com", "");
  return { subscription, invoices: [], billingUrl: handle ? `https://admin.shopify.com/store/${handle}/settings/billing` : null };
}

// Page de l'app Vigenia dans l'admin Shopify (après un paiement, Shopify y ramène le marchand).
export function adminAppUrl(shop: string, query = "") {
  const store = shop.replace(/\.myshopify\.com$/, "");
  return `https://admin.shopify.com/store/${store}/apps/${env.shopifyAppHandle() ?? "vitrio"}${query}`;
}

// Paiements uniques par Shopify (règle 1.2 de l'App Store) : Ma boutique, À vie, +7 jours de retouches.
const ONE_TIME: Record<OneTime, { name: string; price: number }> = {
  single: { name: "Vigenia · Ma boutique", price: SINGLE.price },
  lifetime: { name: "Vigenia · À vie", price: LIFETIME.price },
  extend: { name: `Vigenia · +${EXTEND.days} jours de retouches`, price: EXTEND.price },
};
const oneTimeName = (kind: OneTime, adPack: boolean) => (kind === "single" && adPack ? `${ONE_TIME.single.name} + ${ADPACK.count} visuels pub` : ONE_TIME[kind].name);

async function shopBilling(shop: string, token: string) {
  const d = await graphql<{ shop: { plan: { partnerDevelopment: boolean } }; shopBillingPreferences: { currency: string } | null }>(shop, token,
    `{ shop { plan { partnerDevelopment } } shopBillingPreferences { currency } }`).catch(() => null);
  const eur = !d?.shopBillingPreferences || d.shopBillingPreferences.currency === "EUR";
  return { eur, test: process.env.SHOPIFY_BILLING_TEST === "1" || Boolean(d?.shop.plan.partnerDevelopment) };
}

export async function oneTimeCheckoutUrl(user: UserRow, kind: OneTime, storeId: string | null, adPack = false) {
  const conn = await connectionFor(user.id, null);
  const { eur, test } = await shopBilling(conn.shop, conn.token);
  const base = ONE_TIME[kind].price + (kind === "single" && adPack ? ADPACK.price : 0);
  const amount = eur ? base : Math.round(base * USD_PER_EUR);
  const q = new URLSearchParams({ purchase: kind, ...(storeId ? { store: storeId } : {}), ...(adPack ? { ad: "1" } : {}) });
  const res = await graphql<{ appPurchaseOneTimeCreate: { confirmationUrl: string | null; userErrors: { message: string }[] } }>(conn.shop, conn.token,
    `mutation ($name: String!, $price: MoneyInput!, $returnUrl: URL!, $test: Boolean) {
      appPurchaseOneTimeCreate(name: $name, price: $price, returnUrl: $returnUrl, test: $test) { confirmationUrl userErrors { message } }
    }`,
    { name: oneTimeName(kind, adPack), price: { amount, currencyCode: eur ? "EUR" : "USD" }, returnUrl: adminAppUrl(conn.shop, `?${q}`), test });
  const err = res.appPurchaseOneTimeCreate.userErrors[0];
  if (err || !res.appPurchaseOneTimeCreate.confirmationUrl) throw new HttpError(502, "billing_failed", `Shopify n'a pas pu préparer le paiement : ${err?.message ?? "réessaie dans un instant"}.`);
  return res.appPurchaseOneTimeCreate.confirmationUrl;
}

// Retour du paiement unique : on relit l'achat chez Shopify (il doit être accepté et correspondre à l'offre),
// puis on donne les droits une seule fois.
export async function confirmOneTime(userId: string, chargeId: string, kind: OneTime, storeId: string | null, adPack: boolean) {
  if (!/^\d+$/.test(chargeId)) throw new HttpError(400, "invalid_input", "Paiement introuvable.");
  const conn = await connectionFor(userId, null);
  const d = await graphql<{ node: { status: string; name: string; test: boolean; price: { amount: string; currencyCode: string } } | null }>(conn.shop, conn.token,
    `query ($id: ID!) { node(id: $id) { ... on AppPurchaseOneTime { status name test price { amount currencyCode } } } }`,
    { id: `gid://shopify/AppPurchaseOneTime/${chargeId}` });
  const p = d.node;
  if (!p || p.status !== "ACTIVE") return false;
  if (p.name !== oneTimeName(kind, adPack)) throw new HttpError(400, "invalid_input", "Ce paiement ne correspond pas à cette offre.");
  const { error } = await db().from("webhook_events").insert({ id: `shopify-charge:${chargeId}` });
  if (error) return true; // déjà pris en compte
  if (storeId) {
    const own = must(await db().from("stores").select("id").eq("id", storeId).eq("user_id", userId).maybeSingle());
    if (!own) throw new HttpError(404, "not_found", "Boutique introuvable.");
  }
  await applyOneTimePurchase({ userId, kind, storeId, adPack, amountCents: Math.round(Number(p.price.amount) * 100), currency: p.price.currencyCode, live: !p.test, externalId: `${kind}:shopify:${chargeId}` });
  return true;
}
