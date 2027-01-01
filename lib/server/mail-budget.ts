import "server-only";
import { db } from "./supabase";

// Quotas de l'offre gratuite de Resend : 100 mails par jour et 3 000 par mois, codes de connexion compris. Nos
// relances vont jusqu'au bout du quota (demandé par Ezechiel le 1er janv. 2027 : « au max de l'essai gratuit »),
// mais gardent toujours une réserve pour les codes de connexion et les mails de service, qui ne doivent jamais
// être bloqués. Compté sur 24 h et 30 jours glissants, plus prudent que le jour et le mois du calendrier.
export const DAY_CAP = 100;
export const MONTH_CAP = 3000;
const DAY_RESERVE = 8;
const MONTH_RESERVE = 150;
const DAY = 86_400_000;

// Mails de relance qu'on peut encore envoyer maintenant sans entamer la réserve.
export async function mailsLeft(now = Date.now()) {
  const day = now - DAY;
  const month = now - 30 * DAY;
  const [sentDay, sentMonth, logins] = await Promise.all([
    db().from("email_events").select("id", { count: "exact", head: true }).gte("sent_at", new Date(day).toISOString()),
    db().from("email_events").select("id", { count: "exact", head: true }).gte("sent_at", new Date(month).toISOString()),
    db().from("rate_limits").select("count, window_start").like("key", "email-link-to:%").gte("window_start", new Date(month).toISOString()),
  ]);
  const rows = (logins.data ?? []) as { count: number | null; window_start: string }[];
  const loginMonth = rows.reduce((n, r) => n + Number(r.count ?? 0), 0);
  const loginDay = rows.filter((r) => Date.parse(r.window_start) >= day).reduce((n, r) => n + Number(r.count ?? 0), 0);
  return Math.min(
    DAY_CAP - DAY_RESERVE - (sentDay.count ?? 0) - loginDay,
    MONTH_CAP - MONTH_RESERVE - (sentMonth.count ?? 0) - loginMonth,
  );
}
