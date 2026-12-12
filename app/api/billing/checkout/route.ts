import { after } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/server/auth";
import { checkoutUrl, singleCheckoutUrl, upgradeOffer } from "@/lib/server/stripe-billing";
import { must } from "@/lib/server/supabase";
import { ownedStore } from "@/lib/server/auth";
import { HttpError } from "@/lib/server/http";
import { body, json, noContent, route } from "@/lib/server/http";
import { db } from "@/lib/server/supabase";

// Entonnoir du tableau de bord : la personne a ouvert la page de paiement (enregistré après la réponse).
const logOpened = (userId: string, plan: string, interval?: string, source: "shopify" | "stripe" = "stripe") =>
  after(async () => {
    await db().from("revenue_events").insert({ user_id: userId, kind: "checkout", plan, billing_interval: interval ?? null, source }).then(() => {}, () => {});
  });

// Renvoie la page de paiement Stripe pour l'offre choisie (Starter ou Pro, au mois ou à l'année).
// prefetch : préparée dès le survol du bouton, pour que le clic ouvre Stripe tout de suite (pas comptée
// dans l'entonnoir tant que la personne n'a pas cliqué).
export const POST = route(async (req) => {
  const user = await requireUser();
  const input = await body(req, z.object({ plan: z.enum(["pro", "agency", "single", "lifetime", "extend", "upgrade"]), interval: z.enum(["month", "quarter", "year"]).default("month"), storeId: z.string().uuid().optional(), adPack: z.boolean().optional(), prefetch: z.boolean().optional(), opened: z.boolean().optional() }));
  if (input.opened) {
    logOpened(user.id, input.plan, input.interval, user.channel === "shopify_app" ? "shopify" : "stripe");
    return noContent();
  }
  // Compte arrivé par l'app Shopify : tout se paie par Shopify (règle 1.2 de l'App Store).
  if (user.channel === "shopify_app") {
    const shopify = await import("@/lib/server/shopify-billing");
    let url: string;
    if (input.plan === "pro" || input.plan === "agency") {
      if (input.interval === "quarter") throw new HttpError(400, "invalid_input", "Avec Shopify, choisis le paiement au mois ou à l'année.");
      url = await shopify.checkoutUrl(user, input.plan, input.interval);
    } else if (input.plan === "single") {
      if (!input.storeId) throw new HttpError(400, "invalid_input", "Choisis d'abord la boutique à débloquer.");
      const store = await ownedStore(user.id, input.storeId);
      if (store.status !== "locked") throw new HttpError(409, "conflict", "Cette boutique est déjà débloquée.");
      url = await shopify.oneTimeCheckoutUrl(user, "single", store.id, !!input.adPack);
    } else if (input.plan === "lifetime") {
      if (user.lifetime_since) throw new HttpError(409, "conflict", "Tu as déjà l'offre « À vie ».");
      if (user.plan !== "free" && !user.single) throw new HttpError(409, "conflict", "Tu as déjà un abonnement en cours.");
      url = await shopify.oneTimeCheckoutUrl(user, "lifetime", null);
    } else if (input.plan === "extend") {
      if (!user.single_store_id) throw new HttpError(409, "conflict", "Cette option est réservée aux acheteurs de « Ma boutique ».");
      url = await shopify.oneTimeCheckoutUrl(user, "extend", user.single_store_id);
    } else throw new HttpError(409, "conflict", "Cette offre n'est pas disponible avec l'app Shopify.");
    if (!input.prefetch) logOpened(user.id, input.plan, input.plan === "pro" || input.plan === "agency" ? input.interval : undefined, "shopify");
    return json({ url });
  }
  // Paiement unique « Ma boutique » : pour une boutique d'aperçu (pas encore débloquée).
  if (input.plan === "single") {
    if (!input.storeId) throw new HttpError(400, "invalid_input", "Choisis d'abord la boutique à débloquer.");
    const store = await ownedStore(user.id, input.storeId);
    if (store.status !== "locked") throw new HttpError(409, "conflict", "Cette boutique est déjà débloquée.");
    const url = await singleCheckoutUrl(user, store.id, "single", !!input.adPack);
    if (!input.prefetch) logOpened(user.id, "single");
    return json({ url });
  }
  // « À vie » : un seul paiement (pas pour un compte qui l'a déjà ou qui a un abonnement en cours).
  if (input.plan === "lifetime") {
    if (user.lifetime_since) throw new HttpError(409, "conflict", "Tu as déjà l'offre « À vie ».");
    if (user.plan !== "free" && !user.single) throw new HttpError(409, "conflict", "Tu as déjà un abonnement en cours.");
    const url = await singleCheckoutUrl(user, null, "lifetime");
    if (!input.prefetch) logOpened(user.id, "lifetime");
    return json({ url });
  }
  // +7 jours de retouches : seulement après un achat « Ma boutique ».
  if (input.plan === "extend") {
    if (!user.single_store_id) throw new HttpError(409, "conflict", "Cette option est réservée aux acheteurs de « Ma boutique ».");
    const url = await singleCheckoutUrl(user, user.single_store_id, "extend");
    if (!input.prefetch) logOpened(user.id, "extend");
    return json({ url });
  }
  // Après « Ma boutique » : Starter au mois, premier mois offert (du 5e au 14e jour).
  if (input.plan === "upgrade") {
    const [store, sub] = await Promise.all([
      user.single_store_id ? db().from("stores").select("single_paid_at").eq("id", user.single_store_id).maybeSingle() : null,
      db().from("subscriptions").select("status, plan").eq("user_id", user.id).maybeSingle(),
    ]);
    const s = store ? (must(store) as { single_paid_at: string | null } | null) : null;
    const active = (must(sub) as { status: string; plan: string } | null);
    if (!upgradeOffer(user, s?.single_paid_at, !!active && active.plan !== "free" && active.status !== "canceled")) throw new HttpError(409, "conflict", "Cette offre n'est plus disponible.");
    const url = await checkoutUrl(user, "pro", "month", null, true);
    if (!input.prefetch) logOpened(user.id, "upgrade", "month");
    return json({ url });
  }
  const url = await checkoutUrl(user, input.plan, input.interval, req.headers.get("cookie"));
  if (!input.prefetch) logOpened(user.id, input.plan, input.interval);
  return json({ url });
});
