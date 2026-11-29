import { ownedStore, requireUser } from "@/lib/server/auth";
import { ensureAdVisuals } from "@/lib/server/ad-visuals";
import { HttpError, json, route } from "@/lib/server/http";
import { db, must } from "@/lib/server/supabase";

export const maxDuration = 120;

// Option « 5 visuels pub » : liste (GET) et création (POST, une seule fois, si l'option a été payée).
export const GET = route<{ params: Promise<{ id: string }> }>(async (_req, { params }) => {
  const user = await requireUser();
  const store = await ownedStore(user.id, (await params).id) as { id: string; ad_pack_paid_at?: string | null };
  const rows = must(await db().from("ad_visuals").select("url, hook, created_at").eq("store_id", store.id).order("created_at")) as { url: string; hook: string | null }[];
  return json({ paid: !!store.ad_pack_paid_at, visuals: rows.map((r) => ({ url: r.url, hook: r.hook ?? "" })) });
});

export const POST = route<{ params: Promise<{ id: string }> }>(async (_req, { params }) => {
  const user = await requireUser();
  const store = await ownedStore(user.id, (await params).id) as { id: string; status: string; ad_pack_paid_at?: string | null };
  if (!store.ad_pack_paid_at) throw new HttpError(402, "subscription_required", "Les visuels pub sont une option de « Ma boutique ».");
  if (store.status === "generating" || store.status === "locked") throw new HttpError(409, "conflict", "Ta boutique est encore en création : réessaie dans quelques minutes.");
  const count = await ensureAdVisuals(store.id, user.id);
  const rows = must(await db().from("ad_visuals").select("url, hook").eq("store_id", store.id).order("created_at")) as { url: string; hook: string | null }[];
  return json({ paid: true, count, visuals: rows.map((r) => ({ url: r.url, hook: r.hook ?? "" })) });
});
