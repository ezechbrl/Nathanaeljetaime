import { NextResponse } from "next/server";
import { recommend } from "@/lib/server/ai";
import { withCostPurpose } from "@/lib/server/costs";
import { aiBlock } from "@/lib/server/budget";
import { safeEqual } from "@/lib/server/crypto";
import { env } from "@/lib/server/env";
import { sendOfferReminders } from "@/lib/server/offer-reminders";
import { syncFromStripe } from "@/lib/server/billing";
import { accessToken, dailyOrders, shopInfo } from "@/lib/server/shopify";
import { db, must } from "@/lib/server/supabase";
import type { StorePlan } from "@/lib/store-schema";

export const maxDuration = 300;

const TEST_ACCOUNT = /^(ezechiel\.barrellon|zouzou\.barrellon)|@shopify\.com$/i;

// Tâche quotidienne (Vercel Cron, voir vercel.json) : statistiques Shopify + recommandations de l'IA.
export async function GET(req: Request) {
  const secret = env.cronSecret();
  const auth = req.headers.get("authorization") ?? "";
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return new NextResponse("non autorisé", { status: 401 });

  const stores = must(await db().from("stores").select("id, user_id, plan, shop_connection_id, shop_connections(id, shop_domain, access_token_encrypted, status)").eq("status", "published")) as Record<string, any>[];
  const report: Record<string, string> = {};

  for (const s of stores) {
    const conn = s.shop_connections;
    if (!conn || conn.status !== "active" || !conn.access_token_encrypted) continue;
    try {
      const token = await accessToken(conn);
      // Plus de visites via ShopifyQL : ce champ exige l'accès de niveau 2 aux données clients, que l'app ne demande pas.
      // Chaque appel était refusé et comptait dans le taux d'erreurs GraphQL de l'app (Dev Dashboard Shopify).
      const orders = await dailyOrders(conn.shop_domain, token, 30).catch((e) => { console.warn("Commandes Shopify indisponibles :", (e as Error).message); return new Map<string, { orders: number; revenue: number }>(); });
      const sessions = new Map<string, number>();
      const days = new Set([...orders.keys(), ...sessions.keys()]);
      const rows = [...days].map((date) => ({ store_id: s.id, date, sessions: sessions.get(date) ?? 0, orders: orders.get(date)?.orders ?? 0, revenue_cents: orders.get(date)?.revenue ?? 0 }));
      if (rows.length) await db().from("metrics_daily").upsert(rows, { onConflict: "store_id,date" });

      // Sans abonnement : statistiques seulement, pas de recommandations (pas de coût d'IA).
      const owner = must(await db().from("users").select("plan, email").eq("id", s.user_id).maybeSingle()) as { plan: string; email: string | null } | null;
      if (!owner || owner.plan === "free") { report[s.id] = "sans abonnement"; continue; }
      // Comptes de test du fondateur : pas de recommandations (environ 0,68 $ d'IA par jour économisés).
      if (TEST_ACCOUNT.test(owner.email ?? "")) { report[s.id] = "compte de test"; continue; }
      // Client bloqué (budget d'IA atteint) : on enregistre les stats mais pas de nouvelles recommandations.
      if ((await aiBlock(s.user_id))?.reason === "week") { report[s.id] = "budget IA de la semaine atteint"; continue; }
      const previous = (must(await db().from("recommendations").select("title").eq("store_id", s.id).order("created_at", { ascending: false }).limit(15)) as { title: string }[]).map((r) => r.title);
      const metrics = rows.sort((a, b) => a.date.localeCompare(b.date)).map((r) => ({ date: r.date, sessions: r.sessions, orders: r.orders, revenue: r.revenue_cents }));
      const out = await withCostPurpose("recommandations", () => recommend({ plan: s.plan as StorePlan, metrics, previous, userId: s.user_id }));
      await db().from("insights").insert({ store_id: s.id, summary: out.insight });
      await db().from("recommendations").update({ status: "dismissed" }).eq("store_id", s.id).eq("status", "proposed");
      await db().from("recommendations").insert(out.recommendations.map((r) => ({ store_id: s.id, title: r.title, rationale: r.rationale, area: r.area, expected_impact: r.expectedImpact, instruction: r.instruction })));
      report[s.id] = "ok";
    } catch (e) {
      report[s.id] = (e as Error).message;
      console.error("Pilotage", s.id, e);
    }
  }
  // Forfait Shopify de chaque boutique connectée (pour le tableau de bord du fondateur).
  const conns = must(await db().from("shop_connections").select("id, shop_domain, access_token_encrypted").eq("status", "active")) as { id: string; shop_domain: string; access_token_encrypted: string | null }[];
  for (const c of conns) {
    if (!c.access_token_encrypted) continue;
    try {
      const info = await shopInfo(c.shop_domain, await accessToken({ ...c, access_token_encrypted: c.access_token_encrypted }));
      await db().from("shop_connections").update({ shopify_plan: info.planName }).eq("id", c.id);
    } catch (e) {
      console.warn("Forfait Shopify", c.shop_domain, (e as Error).message);
    }
  }
  const reminders = await sendOfferReminders();

  // Abonnements Stripe : rattrape un webhook manqué (annulation, renouvellement).
  const subs = must(await db().from("subscriptions").select("user_id").in("status", ["active", "past_due", "trialing"]).not("stripe_subscription_id", "is", null)) as { user_id: string }[];
  for (const r of subs) await syncFromStripe(r.user_id).catch((e) => console.error("Abonnement Stripe", r.user_id, e));
  return NextResponse.json({ processed: Object.keys(report).length, report, reminders, subscriptions: subs.length });
}
