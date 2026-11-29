import "server-only";
import type { PlanId, Usage } from "@/lib/api/types";
import { aiBudgetStatus } from "./budget";
import { HttpError } from "./http";
import { db, must } from "./supabase";

// Quotas par offre (doivent correspondre à lib/content/pricing.ts).
// « lite » : offre « À vie » après ses 3 premiers mois (limites réduites, voir LITE dans lib/content/pricing.ts).
export type QuotaPlan = PlanId | "lite";
export const quotaPlan = (u: { plan: PlanId; lite?: boolean }): QuotaPlan => (u.lite ? "lite" : u.plan);
export const LIMITS: Record<QuotaPlan, { stores: number; conversations: number; images: number; shops: number }> = {
  free: { stores: 0, conversations: 0, images: 0, shops: 1 }, // sans abonnement
  pro: { stores: 999, conversations: 150, images: 100, shops: 1 }, // offre Starter
  agency: { stores: 999, conversations: 400, images: 300, shops: 3 }, // offre Pro
  lite: { stores: 1, conversations: 50, images: 30, shops: 1 }, // « À vie », après 3 mois
};

export const period = () => new Date().toISOString().slice(0, 7);

export async function getUsage(userId: string, plan: QuotaPlan): Promise<Usage> {
  const monthStart = `${period()}-01T00:00:00Z`;
  const [u, stores, aiBudget, made] = await Promise.all([
    db().from("usage").select("conversations, images").eq("user_id", userId).eq("period", period()).maybeSingle(),
    db().from("stores").select("id", { count: "exact", head: true }).eq("user_id", userId).neq("status", "failed"), // une génération ratée ne compte pas
    aiBudgetStatus(userId, plan),
    // Toutes les photos créées par l'IA ce mois-ci (boutiques + studio), pour un compteur vrai.
    db().from("assets").select("id, stores!inner(user_id)", { count: "exact", head: true }).eq("stores.user_id", userId).neq("kind", "upload").gte("created_at", monthStart),
  ]);
  const row = must(u) as { conversations: number; images: number } | null;
  const now = new Date();
  const l = LIMITS[plan];
  return {
    conversations: { used: row?.conversations ?? 0, limit: l.conversations },
    images: { used: row?.images ?? 0, limit: l.images, generated: made.count ?? 0 },
    stores: { used: stores.count ?? 0, limit: l.stores },
    resetsAt: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString(),
    aiBudget,
  };
}

export async function assertQuota(userId: string, plan: QuotaPlan, kind: "conversations" | "images" | "stores") {
  const u = await getUsage(userId, plan);
  if (u[kind].used >= u[kind].limit) {
    const what = { conversations: "messages à l'IA", images: "images", stores: "boutiques" }[kind];
    throw new HttpError(402, "quota_exceeded", `Tu as atteint la limite de ${what} de ton offre. Passe à l'offre supérieure pour continuer.`);
  }
}

export async function consume(userId: string, kind: "conversations" | "images", by = 1) {
  must(await db().rpc("increment_usage", { p_user: userId, p_period: period(), p_field: kind, p_by: by }));
}

// Limitation de débit stockée en base (fonctionne entre les instances serverless).
export async function rateLimit(key: string, max: number, windowSeconds: number) {
  const allowed = must(await db().rpc("hit_rate_limit", { p_key: key, p_window_seconds: windowSeconds, p_max: max })) as boolean;
  if (!allowed) throw new HttpError(429, "rate_limited", "Trop de tentatives, réessaie dans quelques minutes.");
}
