"use client";

import Link from "next/link";
import { ArrowRight, Check, Mail, MessageCircle, Phone } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@/components/ui/Button";
import { sendFounderRequest, type FounderRequestInput } from "@/lib/api/client";
import { cn } from "@/lib/cn";

type Channel = FounderRequestInput["channel"];
const CHANNELS: { id: Channel; label: string; hint: string; icon: typeof Phone }[] = [
  { id: "message", label: "Message WhatsApp", hint: "Je t'écris, tu réponds quand tu veux", icon: MessageCircle },
  { id: "appel", label: "Appel 10-15 min", hint: "Choisis un moment qui t'arrange", icon: Phone },
  { id: "email", label: "E-mail", hint: "Si tu préfères écrire", icon: Mail },
];
// Créneaux d'appel proposés (heure de Paris) : de 10 h à 20 h, toutes les 30 minutes.
const SLOTS = Array.from({ length: 21 }, (_, i) => `${String(10 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
const ISO_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });
const NOW_HM = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const DAY_LABEL = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric", month: "short" });

// Les 14 prochains jours, à l'heure de Paris.
function nextDays() {
  const out: { value: string; label: string }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(Date.now() + i * 86_400_000);
    out.push({ value: ISO_DAY.format(d), label: i === 0 ? "Aujourd'hui" : i === 1 ? "Demain" : DAY_LABEL.format(d).replace(/\.$/, "") });
  }
  return out;
}

function longDate(day: string, time: string) {
  const [y, m, d] = day.split("-").map(Number);
  const label = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
  return `${label} à ${time.replace(":", " h ")}`;
}

// « Parler au créateur » : formulaire pour les personnes qui hésitent. Aucun numéro personnel n'est affiché :
// c'est le créateur qui écrit à la personne. Les demandes arrivent sur son téléphone, dans Ventes et dans les topos.
export function FounderTalk({ source = "page" }: { source?: string }) {
  const [channel, setChannel] = useState<Channel>("message");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [from, setFrom] = useState(source);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const days = useMemo(nextDays, []);
  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get("from");
    if (f) setFrom(f.slice(0, 40));
  }, []);
  // Aujourd'hui : seulement les créneaux qui commencent dans plus d'une heure.
  const slots = useMemo(() => {
    if (day !== days[0]?.value) return SLOTS;
    const [h, m] = NOW_HM.format(new Date()).split(":").map(Number);
    const limit = h * 60 + m + 60;
    return SLOTS.filter((s) => { const [sh, sm] = s.split(":").map(Number); return sh * 60 + sm >= limit; });
  }, [day, days]);
  const needsSlot = channel === "appel";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (needsSlot && (!day || !time)) { setError("Choisis un jour et une heure pour l'appel."); setState("error"); return; }
    const f = new FormData(e.currentTarget);
    setState("loading");
    try {
      await sendFounderRequest({
        name: String(f.get("name") ?? ""),
        whatsapp: String(f.get("whatsapp") ?? ""),
        email: String(f.get("email") ?? ""),
        channel,
        day: day && time ? day : "",
        time: day && time ? time : "",
        message: String(f.get("message") ?? ""),
        source: from,
        website: String(f.get("website") ?? ""),
      });
      setName(String(f.get("name") ?? "").trim());
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="surface grid min-h-[360px] place-items-center rounded-card p-10 text-center">
        <div>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-accent/40 bg-accent-deep/50"><Check className="h-5 w-5 text-accent" /></span>
          <p className="mt-5 text-xl tracking-tight">C&apos;est noté{name ? `, ${name}` : ""} !</p>
          <p className="mx-auto mt-2 max-w-sm text-fg-muted">
            {channel === "email" ? "Je te réponds moi-même par e-mail, très vite." : day && time ? `Je t'écris sur WhatsApp pour confirmer le ${longDate(day, time)}.` : "Je t'écris moi-même sur WhatsApp, très vite."}
          </p>
          <Link href="/quiz" className="mt-6 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">En attendant, voir l&apos;aperçu gratuit de ma boutique <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="surface min-w-0 space-y-6 rounded-card p-6 sm:p-8">
      <label className="block text-sm">Ton prénom<input name="name" required maxLength={60} autoComplete="given-name" className="field mt-1.5" /></label>

      <fieldset>
        <legend className="text-sm">Comment tu préfères qu&apos;on se parle ?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {CHANNELS.map((c) => (
            <button key={c.id} type="button" onClick={() => setChannel(c.id)} aria-pressed={channel === c.id}
              className={cn("rounded-[14px] border p-3 text-left transition-colors", channel === c.id ? "border-accent/60 bg-accent-deep/40" : "border-white/10 bg-white/[0.03] hover:border-white/25")}>
              <span className="flex items-center gap-2 text-[14px] font-medium"><c.icon className="h-4 w-4 text-accent" />{c.label}</span>
              <span className="mt-1 block text-xs text-fg-muted">{c.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      {channel === "email"
        ? <label className="block text-sm">Ton e-mail<input name="email" type="email" required maxLength={200} autoComplete="email" className="field mt-1.5" /></label>
        : <label className="block text-sm">Ton numéro WhatsApp<input name="whatsapp" type="tel" required maxLength={30} inputMode="tel" autoComplete="tel" placeholder="06 12 34 56 78" className="field mt-1.5" /></label>}

      <div>
        <p className="text-sm">{needsSlot ? "Quand ça t'arrange ?" : "Un moment précis pour discuter ? (facultatif)"}</p>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {!needsSlot && (
            <button type="button" onClick={() => { setDay(""); setTime(""); }} aria-pressed={!day}
              className={cn("shrink-0 rounded-full border px-3.5 py-2 text-[13px] transition-colors", !day ? "border-accent/60 bg-accent-deep/40 text-white" : "border-white/10 text-fg-muted hover:border-white/25")}>Dès que possible</button>
          )}
          {days.map((d) => (
            <button key={d.value} type="button" onClick={() => { setDay(d.value); setTime(""); }} aria-pressed={day === d.value}
              className={cn("shrink-0 rounded-full border px-3.5 py-2 text-[13px] capitalize transition-colors", day === d.value ? "border-accent/60 bg-accent-deep/40 text-white" : "border-white/10 text-fg-muted hover:border-white/25")}>{d.label}</button>
          ))}
        </div>
        {day && (
          <>
            {slots.length ? (
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {slots.map((s) => (
                  <button key={s} type="button" onClick={() => setTime(s)} aria-pressed={time === s}
                    className={cn("rounded-[10px] border py-2 text-[13px] tabular-nums transition-colors", time === s ? "border-accent/60 bg-accent-deep/40 text-white" : "border-white/10 text-fg-muted hover:border-white/25")}>{s.replace(":", " h ")}</button>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-fg-muted">Plus de créneau aujourd&apos;hui : choisis un autre jour.</p>}
            <p className="mt-2 text-xs text-fg-faint">Heure de Paris. Je te confirme le créneau par message.</p>
          </>
        )}
      </div>

      <label className="block text-sm">Ta question ou ce qui te fait hésiter (facultatif)<textarea name="message" maxLength={1000} rows={3} placeholder="Ex. : je ne sais pas si mon produit est une bonne idée, ou si c'est fait pour moi" className="field mt-1.5 resize-y" /></label>
      {/* Champ piège pour les robots : invisible pour les humains. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      {state === "error" && <p role="alert" className="text-sm text-bad">{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={state === "loading"} className="w-full sm:w-auto">
          {state === "loading" ? <><Spinner /> Envoi…</> : "Envoyer ma demande"}
        </Button>
        <p className="text-xs text-fg-faint">Gratuit et sans engagement. Ton numéro sert seulement à te répondre, il n&apos;est jamais partagé.</p>
      </div>
    </form>
  );
}

// Encart « Tu hésites ? » à poser sur les autres pages (tarifs, contact…) : il mène au formulaire.
export function FounderTalkCta({ from, className }: { from: string; className?: string }) {
  return (
    <Link href={`/parler-au-createur?from=${encodeURIComponent(from)}`}
      className={cn("surface group mx-auto flex max-w-[760px] flex-col items-start gap-4 rounded-card p-6 transition-colors hover:border-white/20 sm:flex-row sm:items-center sm:p-7", className)}>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-accent/40 bg-accent-deep/50"><MessageCircle className="h-5 w-5 text-accent" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg tracking-tight">Tu hésites ? Parle directement au créateur de Vigenia</span>
        <span className="mt-1 block text-sm text-fg-muted">Une question sur le prix, ton produit ou ce que tu vas recevoir ? Je te réponds moi-même par message, ou on s&apos;appelle 10-15 minutes.</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] px-5 py-2.5 text-sm font-semibold text-white glow-hover">Me contacter <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
    </Link>
  );
}
