import "server-only";
import { sendEmail } from "./email";
import { trackEmail } from "./email-tracking";
import { env } from "./env";
import { hesitationHtml } from "./hesitation-mails";
import { mailsLeft } from "./mail-budget";
import { mailLink } from "./mail-link";
import { db } from "./supabase";
import { unsubscribeHeaders, unsubscribeLink } from "./unsubscribe";

// File d'envoi des mails écrits un par un : réponses aux clients, relances personnelles préparées par le topo du
// matin. Demandé par Ezechiel le 1er janv. 2027 (« les mails, je veux que tu les envoies tout seul »). Une ligne
// dans mail_outbox suffit : la tâche horaire l'envoie depuis contact@vigenia.com (jamais depuis une adresse perso),
// dans le quota de Resend, et jamais à qui a demandé « stop ».
//   body : le texte, signature comprise. Une ligne « {bouton} » y place le lien (button_path, adresse interne
//   « /app/... ») ; sans elle, le lien va à la fin. kind « reply » (réponse à un client) : sans pied de page.
const PER_RUN = 10;
const MAX_ATTEMPTS = 3;
const TOKEN = "{bouton}";

type Row = { id: string; to_email: string; user_id: string | null; subject: string; body: string; button_label: string | null; button_path: string | null; kind: string; attempts: number };

// Texte : « Libellé :\nlien ». HTML : le lien seul sur sa ligne devient un bouton portant le libellé.
export function composeOutbox(body: string, link: string | null, label: string, footer: string | null) {
  const place = (block: string) => {
    const b = body.trim();
    if (!link) return b.replace(TOKEN, "").replace(/\n{3,}/g, "\n\n").trim();
    return b.includes(TOKEN) ? b.replace(TOKEN, block) : `${b}\n\n${block}`;
  };
  const text = [place(link ? `${label} :\n${link}` : ""), footer].filter(Boolean).join("\n\n");
  const html = hesitationHtml([place(link ?? ""), footer].filter(Boolean).join("\n\n"), link ?? "\u0000", label, null);
  return { text, html };
}

export async function sendOutbox(now = Date.now()) {
  const left = Math.min(PER_RUN, await mailsLeft(now));
  if (left <= 0) return 0;
  const { data } = await db().from("mail_outbox").select("id, to_email, user_id, subject, body, button_label, button_path, kind, attempts")
    .eq("status", "pending").lte("send_after", new Date(now).toISOString()).order("send_after").limit(left);
  let sent = 0;
  for (const row of (data ?? []) as Row[]) {
    // Réservé avant l'envoi : deux passages en même temps n'envoient jamais deux fois le même mail.
    const claim = await db().from("mail_outbox").update({ status: "sending" }).eq("id", row.id).eq("status", "pending").select("id");
    if (!claim.data?.length) continue;
    const email = row.to_email.trim().toLowerCase();
    const { data: user } = row.user_id
      ? await db().from("users").select("id, emails_off").eq("id", row.user_id).maybeSingle()
      : await db().from("users").select("id, emails_off").eq("email", email).maybeSingle();
    if (user?.emails_off) {
      await db().from("mail_outbox").update({ status: "skipped", error: "stop demandé" }).eq("id", row.id);
      continue;
    }
    const uid = (user?.id as string | undefined) ?? null;
    const reply = row.kind === "reply";
    const path = row.button_path && row.button_path.startsWith("/") && !row.button_path.startsWith("//") ? row.button_path : null;
    const link = path ? (uid ? mailLink(path, uid, row.kind) : `${env.appUrl()}${path}`) : null;
    const label = row.button_label?.trim() || "Ouvrir";
    const footer = uid && !reply ? `Tu reçois cet e-mail car tu as un compte Vigenia. Pour ne plus recevoir mes mails, réponds « stop » ou ouvre ce lien :\n${unsubscribeLink(uid)}` : null;
    const { text, html } = composeOutbox(row.body, link, label, footer);
    const id = await sendEmail(email, row.subject, text, undefined, html, footer && uid ? unsubscribeHeaders(uid) : undefined);
    if (!id) {
      // Refusé (quota atteint, panne, adresse invalide) : on réessaie au passage suivant, 3 fois au plus.
      const attempts = row.attempts + 1;
      await db().from("mail_outbox").update({ status: attempts >= MAX_ATTEMPTS ? "failed" : "pending", attempts, error: "refusé par Resend" }).eq("id", row.id);
      break;
    }
    sent++;
    await db().from("mail_outbox").update({ status: "sent", sent_at: new Date().toISOString(), attempts: row.attempts + 1, error: null }).eq("id", row.id);
    await trackEmail(id, row.kind, email, uid);
    await new Promise((r) => setTimeout(r, 600)); // limite de Resend : 2 envois par seconde
  }
  return sent;
}
