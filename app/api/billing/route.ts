import { requireUser } from "@/lib/server/auth";
import { billingFor, launchOffer, syncFromStripe } from "@/lib/server/billing";
import { json, route } from "@/lib/server/http";
import { activeDiscount, oneTimeDiscount, upgradeOffer } from "@/lib/server/stripe-billing";
import { db, must } from "@/lib/server/supabase";
import { EXTEND, LIFETIME } from "@/lib/content/pricing";
import { getUsage, quotaPlan } from "@/lib/server/quota";

export const GET = route(async (req) => {
  let user = await requireUser();
  // ?sync=1 : on relit l'abonnement chez Stripe (retour du paiement, bouton « Actualiser »).
  if (new URL(req.url).searchParams.get("sync")) {
    await syncFromStripe(user.id).catch((e) => console.error("Abonnement Stripe", e));
    user = await requireUser();
  }
  const [{ subscription, invoices, billingUrl }, usage, offer] = await Promise.all([billingFor(user), getUsage(user.id, quotaPlan(user)), launchOffer(user, req.headers.get("cookie"))]);
  const discountPercent = activeDiscount(user);
  // −10 % sur « Ma boutique » et « À vie » (relances de ceux qui ont hésité au paiement).
  const oneTimePercent = user.channel === "shopify_app" ? 0 : oneTimeDiscount(user);
  // « Ma boutique » : offre Starter 1er mois offert (jour 5 à 14) et +7 jours de retouches.
  const store = user.single_store_id ? (must(await db().from("stores").select("single_paid_at").eq("id", user.single_store_id).maybeSingle()) as { single_paid_at: string | null } | null) : null;
  const subscribed = subscription.plan !== "free" && subscription.status !== "canceled";
  const upgrade = upgradeOffer(user, store?.single_paid_at, subscribed);
  const liteFrom = user.lifetime_since ? (() => { const d = new Date(user.lifetime_since); d.setMonth(d.getMonth() + LIFETIME.fullMonths); return d.toISOString(); })() : null;
  const extras = {
    lifetime: user.lifetime_since ? { since: user.lifetime_since, liteFrom: liteFrom!, lite: !!user.lite } : null,
    upgrade,
    singleUntil: user.single_until ?? null,
    // +7 jours : pendant les retouches ou jusqu'à 30 jours après leur fin, sans abonnement.
    canExtend: !!user.single_store_id && !subscribed && !user.lifetime_since && !!user.single_until && Date.now() < new Date(user.single_until).getTime() + 30 * 86_400_000,
    extendDays: EXTEND.days,
  };
  return json({ subscription, usage, invoices, offerEndsAt: offer.endsAt, offerKind: offer.kind, billingUrl, discountPercent, discountUntil: discountPercent ? user.discount_until : null, oneTimePercent, oneTimeUntil: oneTimePercent ? user.single_discount_until : null, extras });
});
