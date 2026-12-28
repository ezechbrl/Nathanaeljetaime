import "server-only";
import webpush from "web-push";
import { env } from "./env";
import { db } from "./supabase";

// D'où vient l'argent : le vrai logo de Shopify ou de Stripe (fichiers officiels pris sur shopify.com et stripe.com)
// est joint à la notification, et le canal est écrit dans le titre.
export type SaleSource = "shopify" | "stripe";
const LOGO: Record<SaleSource, string> = { shopify: "/brand/notif-shopify.png", stripe: "/brand/notif-stripe.png" };
const SOURCE_NAME: Record<SaleSource, string> = { shopify: "Shopify", stripe: "Stripe" };
// Un titre de notification ne peut contenir que du texte : un emoji proche de chaque logo remplace le 💰
// (sac d'argent pour Shopify, billets pour Stripe).
const SOURCE_EMOJI: Record<SaleSource, string> = { shopify: "💰", stripe: "💵" };

// Notifications sur le téléphone du fondateur : ventes et renouvellements (« Vente MRR »), jamais les arrêts d'abonnement.
// - Pushover (PUSHOVER_APP_TOKEN + PUSHOVER_USER_KEY) : son « caisse enregistreuse » ;
// - ntfy (NTFY_TOPIC) : gratuit, le son se choisit dans l'app ntfy ;
// - l'app « Vigenia Ventes » sur l'écran d'accueil (push web, VAPID_PRIVATE_KEY + NEXT_PUBLIC_VAPID_PUBLIC_KEY), avec la pastille rouge.
// Sans configuration, rien n'est envoyé. Une notification ratée ne bloque jamais le reste.
export async function notifyOwner(rawTitle: string, message: string, opts: { source?: SaleSource } = {}) {
  const sends: Promise<unknown>[] = [];
  // Le canal en premier : sur iPhone, la fin d'un titre long est coupée.
  const title = opts.source ? `${SOURCE_EMOJI[opts.source]} ${SOURCE_NAME[opts.source]} · ${rawTitle.replace(/^💰\s*/u, "")}` : rawTitle;
  const icon = opts.source ? `${env.appUrl()}${LOGO[opts.source]}` : null;
  const token = process.env.PUSHOVER_APP_TOKEN;
  const user = process.env.PUSHOVER_USER_KEY;
  if (token && user) {
    sends.push((async () => {
      const form = new FormData();
      for (const [k, v] of Object.entries({ token, user, title, message, sound: process.env.PUSHOVER_SOUND || "cashregister", priority: "1" })) form.append(k, v);
      // Logo Shopify ou Stripe en image jointe (visible sur iPhone dans Pushover).
      if (icon) {
        const img = await fetch(icon, { signal: AbortSignal.timeout(4000) }).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
        if (img) form.append("attachment", img, `${opts.source}.png`);
      }
      return fetch("https://api.pushover.net/1/messages.json", { method: "POST", signal: AbortSignal.timeout(8000), body: form });
    })());
  }
  const topic = process.env.NTFY_TOPIC;
  if (topic) {
    sends.push(fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: { Title: `=?UTF-8?B?${Buffer.from(title).toString("base64")}?=`, Priority: "high", "Content-Type": "text/plain; charset=utf-8", ...(icon && { Icon: icon, Attach: icon }) }, // l'emoji est déjà dans le titre
      body: message,
    }));
  }
  sends.push(webPush(title, message, icon));
  const results = await Promise.allSettled(sends);
  for (const r of results) if (r.status === "rejected") console.warn("Notification non envoyée :", r.reason);
}

// Ex. « marie@gmail.com vient de s'abonner à Starter (29 €/mois). »
export const saleMessage = (who: string, planName: string, price: string) => `${who} vient de s'abonner à ${planName} (${price}).`;
// Paiement unique (« Ma boutique », « À vie », +7 jours) : ce n'est pas un abonnement.
// Renouvellement d'un abonnement (2e paiement et suivants) : notification « Vente MRR ».
export const renewalMessage = (who: string, planName: string, price: string) => `${who} a renouvelé son abonnement ${planName} (${price}).`;
export const purchaseMessage = (who: string, label: string, price: string) => `${who} vient d'acheter ${label} (${price}).`;

// Push web vers chaque téléphone abonné ; les abonnements expirés (404/410) sont supprimés.
async function webPush(title: string, body: string, icon: string | null = null) {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return;
  webpush.setVapidDetails(`mailto:${process.env.OWNER_EMAIL ?? "contact@vigenia.com"}`, pub, priv);
  const { data } = await db().from("push_subscriptions").select("endpoint, keys");
  await Promise.all((data ?? []).map(async (s: { endpoint: string; keys: { p256dh: string; auth: string } }) => {
    try {
      await webpush.sendNotification(s, JSON.stringify({ title, body, ...(icon && { icon }) }), { TTL: 86_400, urgency: "high" });
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db().from("push_subscriptions").delete().eq("endpoint", s.endpoint);
      else throw e;
    }
  }));
}
