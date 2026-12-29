import "server-only";
import { hmacHex, safeEqual } from "./crypto";
import { env } from "./env";
import { db } from "./supabase";

// Lien « ne plus recevoir nos mails » des relances : signé (impossible de désinscrire quelqu'un d'autre), il coupe
// tous nos mails de suivi (colonne users.emails_off, respectée par chaque relance). Les codes de connexion continuent.
const sig = (userId: string) => hmacHex(env.encryptionKey(), `stop:${userId}`).slice(0, 24);

export function unsubscribeLink(userId: string) {
  return `${env.appUrl()}/r/stop?${new URLSearchParams({ u: userId, s: sig(userId) })}`;
}

// En-têtes pour le bouton « Se désabonner » de Gmail ou d'Apple Mail (désinscription en un clic).
export function unsubscribeHeaders(userId: string) {
  return { "List-Unsubscribe": `<${unsubscribeLink(userId)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
}

export function validStop(userId: string, s: string) {
  try {
    return /^[0-9a-f-]{36}$/i.test(userId) && !!s && safeEqual(s, sig(userId));
  } catch {
    return false; // clé de signature absente : lien refusé plutôt qu'une erreur
  }
}

export async function stopEmails(userId: string) {
  await db().from("users").update({ emails_off: true }).eq("id", userId);
}
