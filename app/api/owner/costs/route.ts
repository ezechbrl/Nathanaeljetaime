import { z } from "zod";
import { body, json, route } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/owner";
import { db, must } from "@/lib/server/supabase";

// Ventes : ce que le fondateur paie pour faire tourner Vigenia (abonnements, services à l'usage).
export const GET = route(async () => {
  await requireOwner();
  const costs = must(await db().from("owner_costs").select("id, name, what, amount_cents, currency, period, method, essential, sort, last_cents, last_currency, last_at").order("sort").order("created_at"));
  // Aperçus et boutiques créés, et ce qu'ils ont coûté en IA (aujourd'hui et ce mois-ci, heure de Paris).
  const paris = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
  const now = new Date();
  const today = paris(now);
  const monthStart = new Date(`${today.slice(0, 7)}-01T00:00:00+01:00`).toISOString();
  const [costRows, previews, stores, events] = await Promise.all([
    db().from("ai_costs").select("at, provider, usd_micros, estimated").gte("at", monthStart).limit(20000),
    db().from("previews").select("created_at").gte("created_at", monthStart).limit(20000),
    db().from("stores").select("created_at").gte("created_at", monthStart).limit(20000),
    db().from("owner_cost_events").select("cost_name, amount_cents, currency, at").gte("at", monthStart),
  ]);
  const isToday = (s: string) => paris(new Date(s)) === today;
  const sum = (rows: { usd_micros: number; provider: string }[], p: string) => rows.filter((r) => r.provider === p).reduce((a, r) => a + Number(r.usd_micros), 0) / 1_000_000;
  const cr = (costRows.data ?? []) as { at: string; provider: string; usd_micros: number }[];
  const pv = (previews.data ?? []) as { created_at: string }[];
  const st = (stores.data ?? []) as { created_at: string }[];
  const block = (f: (s: string) => boolean) => {
    const rows = cr.filter((r) => f(r.at));
    return { previews: pv.filter((x) => f(x.created_at)).length, stores: st.filter((x) => f(x.created_at)).length, anthropicUsd: sum(rows, "anthropic"), falUsd: sum(rows, "fal") };
  };
  const firstLog = cr.length ? cr.map((r) => r.at).sort()[0] : null;
  const recharges: Record<string, { cents: number; currency: string; count: number }> = {};
  for (const e of (events.data ?? []) as { cost_name: string; amount_cents: number; currency: string }[]) {
    const r = (recharges[e.cost_name] ??= { cents: 0, currency: e.currency, count: 0 });
    r.cents += e.amount_cents; r.count += 1;
  }
  return json({ costs, usage: { today: block(isToday), month: block(() => true), since: firstLog }, recharges });
});

const Cost = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(80),
  what: z.string().trim().max(300).nullable().optional(),
  amount_cents: z.number().int().min(0).max(10_000_000).nullable(),
  currency: z.enum(["EUR", "USD"]),
  period: z.enum(["month", "year", "usage", "once"]),
  method: z.string().trim().max(120).nullable().optional(),
  essential: z.boolean().optional(),
});

export const POST = route(async (req: Request) => {
  await requireOwner();
  const c = await body(req, Cost);
  const row = { name: c.name, what: c.what ?? null, amount_cents: c.amount_cents, currency: c.currency, period: c.period, method: c.method ?? null, essential: c.essential ?? false };
  const saved = c.id
    ? must(await db().from("owner_costs").update(row).eq("id", c.id).select().single())
    : must(await db().from("owner_costs").insert({ ...row, sort: 100 }).select().single());
  return json({ cost: saved });
});

export const DELETE = route(async (req: Request) => {
  await requireOwner();
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return json({ ok: false }, 400);
  must(await db().from("owner_costs").delete().eq("id", id));
  return json({ ok: true });
});
