import { NextResponse } from "next/server";
import { safeEqual } from "@/lib/server/crypto";
import { env } from "@/lib/server/env";
import { syncImpact } from "@/lib/server/impact";
import { sendLaunchEmails } from "@/lib/server/launch-mail";
import { sendOfferReminders } from "@/lib/server/offer-reminders";
import { sendHesitationFollowups } from "@/lib/server/hesitation-followup";
import { refreshEmailEvents } from "@/lib/server/email-tracking";
import { sendUpgradeOffers } from "@/lib/server/upgrade-mail";
import { sendPreviewRelance } from "@/lib/server/preview-relance";
import { sendOutbox } from "@/lib/server/outbox";

export const maxDuration = 120;

// Toutes les heures (voir vercel.json) : rappels de l'offre de lancement, e-mail « C'est ouvert » à la liste d'attente
// (seulement en mode open), parrainages Shopify (Impact) et état des mails envoyés (ouverts ou non).
export async function GET(req: Request) {
  const secret = env.cronSecret();
  if (!secret || !safeEqual(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) return new NextResponse("non autorisé", { status: 401 });
  const impact = await syncImpact().catch((e) => { console.warn("Impact", (e as Error).message); return -1; });
  const launch = await sendLaunchEmails().catch((e) => { console.warn("Lancement", (e as Error).message); return -1; });
  const reminders = await sendOfferReminders();
  // Mails écrits un par un (réponses aux clients, relances personnelles du topo) : en premier, avant les relances.
  const outbox = await sendOutbox().catch((e) => { console.warn("File d'envoi", (e as Error).message); return -1; });
  // Ceux qui hésitent (réponse sur l'aperçu ou paiement ouvert sans payer) : un e-mail rassurant + −15 %.
  const followups = await sendHesitationFollowups().catch((e) => { console.warn("Relance hésitation", (e as Error).message); return -1; });
  // Acheteurs « Ma boutique » au 5e jour : Starter avec le premier mois offert.
  const upgrades = await sendUpgradeOffers().catch((e) => { console.warn("Offre jour 5", (e as Error).message); return -1; });
  // Relances des aperçus non payés : 5 mails au plus par personne en 30 jours, 90 par jour au plus, jamais la nuit.
  const relance = await sendPreviewRelance().catch((e) => { console.warn("Relance aperçus", (e as Error).message); return -1; });
  // État des mails envoyés (délivré, ouvert, cliqué) relu chez Resend.
  const emails = await refreshEmailEvents().catch((e) => { console.warn("Suivi des mails", (e as Error).message); return -1; });
  return NextResponse.json({ reminders, outbox, followups, upgrades, relance, launch, impact, emails });
}
