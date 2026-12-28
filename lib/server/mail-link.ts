import "server-only";
import { hmacHex, safeEqual } from "./crypto";
import { env } from "./env";
import { db } from "./supabase";

// Suivi des clics dans nos e-mails, sans dépendre de Resend (sa clé ne permet que l'envoi, pas de relire si un
// mail a été ouvert). Chaque lien passe par /r/mail, qui note « cliqué » sur le mail puis renvoie vers la page.
const sig = (u: string, k: string, to: string) => hmacHex(env.encryptionKey(), `mail:${u}:${k}:${to}`).slice(0, 24);

// Seulement des adresses internes (« /app/... ») : jamais de redirection vers un autre site.
const safePath = (to: string | null) => (to && to.startsWith("/") && !to.startsWith("//") && !to.includes("\\") ? to : "/app");

export function mailLink(path: string, userId: string, kind: string) {
  const q = new URLSearchParams({ u: userId, k: kind, to: path, s: sig(userId, kind, path) });
  return `${env.appUrl()}/r/mail?${q}`;
}

export async function trackClick(params: URLSearchParams) {
  const [u, k, to, s] = ["u", "k", "to", "s"].map((x) => params.get(x) ?? "");
  const path = safePath(to);
  if (u && k && s && path === to && safeEqual(s, sig(u, k, to))) {
    await db().from("email_events").update({ last_event: "clicked", checked_at: new Date().toISOString() }).eq("user_id", u).eq("kind", k).then(() => {}, () => {});
  }
  return path;
}
