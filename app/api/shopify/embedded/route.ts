import { after } from "next/server";
import { z } from "zod";
import { ownedStore } from "@/lib/server/auth";
import { body, HttpError, json, route } from "@/lib/server/http";
import { createJob, PUBLISH_STEPS, runPublish } from "@/lib/server/jobs";
import { checkoutUrl, confirmOneTime, oneTimeCheckoutUrl, syncFromShopify } from "@/lib/server/shopify-billing";
import { embeddedSession, loginLink, sectionLinks } from "@/lib/server/shopify-embedded";
import { db, must } from "@/lib/server/supabase";

export const maxDuration = 300;

// App Vigenia dans l'admin Shopify (App Bridge) : résumé du compte, boutiques, paiement par Shopify,
// publication et liens vers les sections Vigenia. Authentification : jeton d'identité d'App Bridge.

export const GET = route(async (req) => {
  const { shop, user, connectionId } = await embeddedSession(req);
  if (!user) return json({ shop, linked: false });
  const stores = must(await db().from("stores").select("id, name, status, shopify, shop_connection_id, single_paid_at, updated_at, teaser").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(20)) as { id: string; name: string; status: string; shopify: { productId?: string; productHandle?: string } | null; shop_connection_id: string | null; single_paid_at: string | null; updated_at: string; teaser: { image?: string } | null }[];
  // Dernier produit publié sur cette boutique Shopify : l'étape « Fiche produit » s'ouvre sur lui.
  const handle = (stores.find((s) => s.shopify?.productHandle && s.shop_connection_id === connectionId) ?? stores.find((s) => s.shopify?.productHandle))?.shopify?.productHandle ?? null;
  // Une photo par boutique pour la liste : la grande photo d'accueil, sinon la photo produit.
  const pics = new Map<string, string>();
  if (stores.length) {
    const rows = must(await db().from("assets").select("store_id, kind, storage_path, url").in("store_id", stores.map((s) => s.id)).in("kind", ["banner", "product"]).order("created_at", { ascending: true })) as { store_id: string; kind: string; storage_path: string | null; url: string }[];
    for (const r of rows) if (r.kind === "banner" || /\/hero-/.test(r.storage_path ?? "")) pics.set(r.store_id, r.url);
    for (const r of rows) if (!pics.has(r.store_id)) pics.set(r.store_id, r.url);
  }
  return json({
    shop, linked: true, email: user.email, plan: user.plan, single: !!user.single, lifetime: !!user.lifetime,
    singleStoreId: user.single_store_id ?? null, connectionId,
    stores: stores.map((s) => ({ id: s.id, name: s.name, status: s.status, published: !!s.shopify?.productId, paid: !!s.single_paid_at, image: pics.get(s.id) ?? s.teaser?.image ?? null })),
    links: sectionLinks(shop, handle),
  });
});

const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("login"), next: z.string().regex(/^\/[^/]/).optional() }),
  z.object({ action: z.literal("sync") }),
  z.object({ action: z.literal("subscribe"), plan: z.enum(["pro", "agency"]), interval: z.enum(["month", "year"]) }),
  z.object({ action: z.literal("buy"), kind: z.enum(["single", "lifetime", "extend"]), storeId: z.string().uuid().optional(), adPack: z.boolean().optional() }),
  z.object({ action: z.literal("confirm"), chargeId: z.string().regex(/^\d+$/), kind: z.enum(["single", "lifetime", "extend"]), storeId: z.string().uuid().optional(), adPack: z.boolean().optional() }),
  z.object({ action: z.literal("publish"), storeId: z.string().uuid() }),
  z.object({ action: z.literal("job"), jobId: z.string().uuid() }),
]);

export const POST = route(async (req) => {
  const { user, connectionId } = await embeddedSession(req);
  if (!user) throw new HttpError(409, "conflict", "Relie d'abord ta boutique à ton compte Vigenia.");
  const input = await body(req, Action);
  const opened = (plan: string, interval?: string) =>
    after(async () => { await db().from("revenue_events").insert({ user_id: user.id, kind: "checkout", plan, billing_interval: interval ?? null, source: "shopify" }).then(() => {}, () => {}); });

  switch (input.action) {
    case "login":
      return json({ url: await loginLink(user.email, input.next ?? "/app") });
    case "sync":
      await syncFromShopify(user.id);
      return json({ ok: true });
    case "subscribe":
      opened(input.plan, input.interval);
      return json({ url: await checkoutUrl(user, input.plan, input.interval) });
    case "buy": {
      if (input.kind === "single") {
        if (!input.storeId) throw new HttpError(400, "invalid_input", "Choisis d'abord la boutique à débloquer.");
        const store = await ownedStore(user.id, input.storeId);
        if (store.status !== "locked") throw new HttpError(409, "conflict", "Cette boutique est déjà débloquée.");
      }
      if (input.kind === "lifetime" && user.lifetime_since) throw new HttpError(409, "conflict", "Tu as déjà l'offre « À vie ».");
      if (input.kind === "extend" && !user.single_store_id) throw new HttpError(409, "conflict", "Cette option est réservée aux acheteurs de « Ma boutique ».");
      opened(input.kind);
      const storeId = input.kind === "extend" ? user.single_store_id ?? null : input.storeId ?? null;
      return json({ url: await oneTimeCheckoutUrl(user, input.kind, storeId, !!input.adPack) });
    }
    case "confirm":
      return json({ ok: await confirmOneTime(user.id, input.chargeId, input.kind, input.storeId ?? null, !!input.adPack) });
    case "publish": {
      const store = await ownedStore(user.id, input.storeId);
      if (!store.plan) throw new HttpError(409, "conflict", "La boutique est encore en cours de génération.");
      if (store.status === "locked") throw new HttpError(402, "subscription_required", "Débloque d'abord cette boutique.");
      if (store.status === "publishing") throw new HttpError(409, "conflict", "Une publication est déjà en cours.");
      await db().from("stores").update({ status: "publishing", shop_connection_id: connectionId }).eq("id", store.id);
      const job = await createJob(store.id, user.id, "publish", PUBLISH_STEPS, { publishTheme: false });
      after(() => runPublish(job, { ...store, shop_connection_id: connectionId }));
      return json({ ok: true, jobId: job.id }, 202);
    }
    case "job": {
      // Suivi d'une publication lancée depuis l'app : l'app attend la fin pour dire « publiée » seulement si c'est vrai.
      const job = must(await db().from("jobs").select("status, error, created_at").eq("id", input.jobId).eq("user_id", user.id).maybeSingle()) as { status: string; error: string | null; created_at: string } | null;
      if (!job) throw new HttpError(404, "not_found", "Publication introuvable.");
      const stuck = (job.status === "queued" || job.status === "running") && Date.now() - new Date(job.created_at).getTime() > 10 * 60_000;
      return json({ status: stuck ? "failed" : job.status, error: stuck ? "La publication a été interrompue. Réessaie." : job.error });
    }
  }
});
