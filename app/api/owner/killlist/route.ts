import { HttpError, json, route } from "@/lib/server/http";
import { randomToken } from "@/lib/server/crypto";
import { requireOwner } from "@/lib/server/owner";
import { db, must } from "@/lib/server/supabase";

// Kill list d'Ezechiel (dans l'app Ventes) : calculée en direct à partir des vraies ventes (hors comptes de test).
// Paliers au total, en 24 h glissantes et dans un même mois ; les rêves sont cochés à la main (owner_settings « dreams »).
const TEST = /^(ezechiel\.barrellon|zouzou\.barrellon)|@shopify\.com$/i;
const STEPS = {
  total: [50, 100, 200, 500, 1000, 2000, 5000, 10000, 25000, 50000, 100000],
  day: [100, 200, 500, 1000, 2000, 5000],
  month: [500, 1000, 2000, 5000, 10000, 20000, 50000],
};
const paris = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", ...opts }).format(new Date(iso));
const dateOf = (iso: string) => paris(iso, { day: "numeric", month: "short", year: "numeric" });

export const GET = route(async () => {
  await requireOwner();
  const rows = must(await db().from("revenue_events").select("amount_cents, created_at, users(email)").eq("kind", "payment").order("created_at").limit(10000)) as { amount_cents: number; created_at: string; users: { email: string } | null }[];
  const sales = rows.filter((r) => r.users?.email && !TEST.test(r.users.email)).map((r) => ({ eur: r.amount_cents / 100, at: r.created_at }));
  const done: Record<string, string> = {};
  // Au total : la vente qui fait passer le cumul au-dessus du palier.
  let cum = 0;
  for (const s of sales) {
    cum += s.eur;
    for (const v of STEPS.total) if (cum >= v && !done[`total-${v}`]) done[`total-${v}`] = dateOf(s.at);
  }
  // En 24 h glissantes : somme des ventes des 24 h qui précèdent chaque vente.
  let best24 = 0;
  sales.forEach((s, i) => {
    const t = new Date(s.at).getTime();
    const sum = sales.slice(0, i + 1).filter((x) => t - new Date(x.at).getTime() < 86_400_000).reduce((a, x) => a + x.eur, 0);
    best24 = Math.max(best24, sum);
    for (const v of STEPS.day) if (sum >= v && !done[`day-${v}`]) done[`day-${v}`] = dateOf(s.at);
  });
  // Dans un même mois (heure de Paris).
  const months: Record<string, number> = {};
  for (const s of sales) {
    const m = paris(s.at, { year: "numeric", month: "2-digit" });
    months[m] = (months[m] ?? 0) + s.eur;
    for (const v of STEPS.month) if (months[m] >= v && !done[`month-${v}`]) done[`month-${v}`] = dateOf(s.at);
  }
  const setting = must(await db().from("owner_settings").select("value").eq("key", "dreams").maybeSingle()) as { value: string | null } | null;
  let dreams: Record<string, string> = {};
  try { dreams = setting?.value ? JSON.parse(setting.value) : {}; } catch { dreams = {}; }
  return json({ total: cum, sales: sales.length, best24, bestMonth: Math.max(0, ...Object.values(months)), steps: STEPS, done, dreams, shots: await shotUrls() });
});

// Captures d'écran (une par palier ou rêve), dans un stockage privé : liens valables 1 heure.
async function shotMap(): Promise<Record<string, string>> {
  const row = must(await db().from("owner_settings").select("value").eq("key", "killshots").maybeSingle()) as { value: string | null } | null;
  try { return row?.value ? JSON.parse(row.value) : {}; } catch { return {}; }
}
async function shotUrls() {
  const map = await shotMap();
  const out: Record<string, string> = {};
  await Promise.all(Object.entries(map).map(async ([id, path]) => {
    const { data } = await db().storage.from("owner-private").createSignedUrl(path, 3600);
    if (data?.signedUrl) out[id] = data.signedUrl;
  }));
  return out;
}

export const POST = route(async (req) => {
  await requireOwner();
  const form = await req.formData();
  const id = String(form.get("id") ?? "");
  const file = form.get("file");
  if (!/^(total|day|month)-\d+$|^dream-[a-z]+$/.test(id) || !(file instanceof File)) throw new HttpError(400, "invalid_input", "Capture invalide.");
  if (!/^image\//.test(file.type) || file.size > 10_000_000) throw new HttpError(400, "invalid_input", "Envoie une image de moins de 10 Mo.");
  const ext = file.type.includes("png") ? "png" : file.type.includes("webp") ? "webp" : "jpg";
  const path = `killlist/${id}-${Date.now()}-${randomToken(6)}.${ext}`;
  must(await db().storage.from("owner-private").upload(path, new Uint8Array(await file.arrayBuffer()), { contentType: file.type }));
  const map = { ...(await shotMap()), [id]: path };
  await db().from("owner_settings").upsert({ key: "killshots", value: JSON.stringify(map), updated_at: new Date().toISOString() });
  return json({ shots: await shotUrls() });
});
