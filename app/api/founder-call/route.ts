import { z } from "zod";
import { env } from "@/lib/server/env";
import { sendEmail } from "@/lib/server/email";
import { badRequest, body, clientIp, noContent, route } from "@/lib/server/http";
import { notifyOwner } from "@/lib/server/notify";
import { parisToDate } from "@/lib/server/paris-time";
import { rateLimit } from "@/lib/server/quota";
import { db } from "@/lib/server/supabase";
import { site } from "@/lib/site";

// « Parler au créateur » : une personne qui hésite demande un message WhatsApp, un appel de 10 à 15 minutes
// ou un e-mail. Le fondateur est prévenu sur son téléphone, et la demande arrive dans Ventes et dans les topos.
const CHANNEL = { message: "Message WhatsApp", appel: "Appel 10-15 min", email: "E-mail" } as const;
const Input = z.object({
  name: z.string().trim().min(1, "Indique ton prénom.").max(60),
  whatsapp: z.string().trim().max(30).regex(/^[+\d\s().-]*$/, "Numéro WhatsApp invalide.").optional().or(z.literal("")),
  email: z.string().trim().email("Adresse e-mail invalide.").max(200).optional().or(z.literal("")),
  channel: z.enum(["message", "appel", "email"]),
  day: z.string().max(10).optional().or(z.literal("")),
  time: z.string().max(5).optional().or(z.literal("")),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
  source: z.string().trim().max(80).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")), // champ piège anti-robots
});
const PARIS = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export const POST = route(async (req) => {
  const input = await body(req, Input);
  if (input.website) return noContent(); // robot : on fait comme si tout allait bien
  const whatsapp = input.whatsapp?.replace(/[^\d+]/g, "") || null;
  const email = input.email || null;
  if (input.channel === "email" ? !email : !whatsapp) {
    throw input.channel === "email" ? badRequest("Indique ton adresse e-mail.", "email") : badRequest("Indique ton numéro WhatsApp.", "whatsapp");
  }
  await rateLimit(`founder:${clientIp(req)}`, 3, 3600);
  const at = input.day && input.time ? parisToDate(input.day, input.time) : null;
  const when = at && at.getTime() > Date.now() ? at : null;
  await db().from("founder_requests").insert({ name: input.name, whatsapp, email, channel: input.channel, preferred_at: when?.toISOString() ?? null, message: input.message || null, source: input.source || null });
  const lines = [
    `${CHANNEL[input.channel]}${when ? ` · ${PARIS.format(when)}` : " · dès que possible"}`,
    whatsapp ? `WhatsApp : ${whatsapp}` : null,
    email ? `E-mail : ${email}` : null,
    input.message ? `« ${input.message} »` : null,
    input.source ? `Depuis : ${input.source}` : null,
  ].filter(Boolean).join("\n");
  await Promise.allSettled([
    notifyOwner(`📞 ${input.name} veut te parler`, lines),
    sendEmail(env.contactEmail() ?? site.email, `[Parler au créateur] ${input.name}`, `${lines}\n\nRéponds-lui vite : les demandes sont aussi dans l'app Ventes.`, email ?? undefined),
  ]);
  return noContent();
});
