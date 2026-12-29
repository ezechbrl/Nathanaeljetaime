import "server-only";
import { db } from "./supabase";

// Quota quotidien de Resend (offre gratuite : 100 mails par jour). Nos relances en laissent toujours un peu pour les
// codes de connexion : au plus 97 mails sur 24 h glissantes, codes de connexion compris.
export const DAY_CAP = 97;

// Mails de relance qu'on peut encore envoyer maintenant sans dépasser le quota.
export async function mailsLeft(now = Date.now()) {
  const since = new Date(now - 86_400_000).toISOString();
  const [sent, logins] = await Promise.all([
    db().from("email_events").select("id", { count: "exact", head: true }).gte("sent_at", since),
    db().from("rate_limits").select("count").like("key", "email-link-to:%").gte("window_start", since),
  ]);
  const loginCount = (logins.data ?? []).reduce((n, r) => n + Number(r.count ?? 0), 0);
  return DAY_CAP - (sent.count ?? 0) - loginCount;
}
