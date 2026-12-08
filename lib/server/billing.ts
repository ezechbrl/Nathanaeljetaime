import "server-only";
import type { UserRow } from "./auth";
import * as shopify from "./shopify-billing";
import * as stripe from "./stripe-billing";

// Abonnements : par carte sur vigenia.com (Stripe), ou par Shopify pour les comptes arrivés par l'app Shopify
// (règle 1.2 de l'App Store). Voir lib/server/stripe-billing.ts et lib/server/shopify-billing.ts.
export { checkoutUrl, singleCheckoutUrl, launchOffer, launchOfferEndsAt, syncFromStripe } from "./stripe-billing";

export const billingFor = (user: UserRow) => (user.channel === "shopify_app" ? shopify.billingFor(user) : stripe.billingFor(user));

// Arrêt d'abonnement : celui qui est en cours, chez Stripe ou chez Shopify.
export async function cancelSubscriptionNow(userId: string) {
  await stripe.cancelSubscriptionNow(userId);
  await shopify.cancelSubscriptionNow(userId).catch((e) => console.warn("Arrêt de l'abonnement Shopify", (e as Error).message));
}

// Gestion de l'abonnement : portail Stripe, ou page Facturation de l'admin Shopify.
export async function portalUrl(user: UserRow) {
  if (user.channel === "shopify_app") {
    const b = await shopify.billingFor(user);
    if (b.billingUrl) return b.billingUrl;
  }
  return stripe.portalUrl(user);
}
