import { z } from "zod";
import { body, json, noContent, route } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/owner";
import { db, must } from "@/lib/server/supabase";

// Ventes : les demandes « Parler au créateur » des 30 derniers jours (les nouvelles d'abord).
export const GET = route(async () => {
  await requireOwner();
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const rows = must(await db().from("founder_requests").select("id, name, whatsapp, email, channel, preferred_at, message, source, status, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(30)) as any[];
  return json({ requests: rows });
});

// Marquer une demande comme traitée (ou la rouvrir).
export const PATCH = route(async (req) => {
  await requireOwner();
  const input = await body(req, z.object({ id: z.string().uuid(), status: z.enum(["new", "done"]) }));
  must(await db().from("founder_requests").update({ status: input.status }).eq("id", input.id).select("id"));
  return noContent();
});
