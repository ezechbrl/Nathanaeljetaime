import { json, route } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/owner";
import { db, must } from "@/lib/server/supabase";

// Quiz (Ventes) : combien commencent, combien finissent, et où les autres s'arrêtent.
// Période : 7 derniers jours, ou depuis la dernière remise à zéro si elle est plus récente (owner_settings.quiz_since).
async function stats() {
  const setting = must(await db().from("owner_settings").select("value").eq("key", "quiz_since").maybeSingle()) as { value: string | null } | null;
  const week = Date.now() - 7 * 86_400_000;
  const reset = setting?.value ? new Date(setting.value).getTime() : 0;
  const since = new Date(Math.max(week, reset)).toISOString();
  const runs = must(await db().from("quiz_runs").select("last_step, finished, max_index, total").gte("started_at", since).limit(5000)) as { last_step: string | null; finished: boolean; max_index: number; total: number | null }[];
  const stops: Record<string, number> = {};
  for (const r of runs) if (!r.finished) stops[r.last_step ?? "income"] = (stops[r.last_step ?? "income"] ?? 0) + 1;
  return { started: runs.length, finished: runs.filter((r) => r.finished).length, stops, since: reset > week ? since : undefined };
}

export const GET = route(async () => {
  await requireOwner();
  return json(await stats());
});

// Remise à zéro : on garde les anciennes données, on compte seulement à partir de maintenant.
export const POST = route(async () => {
  await requireOwner();
  await db().from("owner_settings").upsert({ key: "quiz_since", value: new Date().toISOString(), updated_at: new Date().toISOString() });
  return json(await stats());
});
