"use client";

import { Check, Sparkles, Timer } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { PAID_PLANS, SINGLE, euro, showBarred, type Plan } from "@/lib/content/pricing";
import { planPrice, type Interval, type Left } from "./PlanCards";

export type Choice = "pro" | "agency" | "single";

// Ce que contient chaque offre, en clair (le Pro a plus de lignes : c'est l'offre la plus complète).
const POINTS: Record<Choice, string[]> = {
  pro: [
    "Ta boutique Shopify prête en 3 minutes, à partir de ton idée ou d'un lien",
    "Photos pro, textes qui donnent envie d'acheter et vrais avis clients",
    "Offres par lot (1, 2, 3 produits) pour vendre plus",
    "Modifie tout en parlant à l'IA, quand tu veux",
    "1 boutique Shopify connectée, 100 photos et 150 messages par mois",
  ],
  agency: [
    "Tout ce qu'il y a dans le Starter",
    "3 boutiques Shopify : teste 3 produits en même temps, garde le gagnant",
    "300 photos par mois (3× plus que le Starter)",
    "400 messages à l'IA par mois et 2× plus de crédit IA",
    "Refais tes photos et tes textes dès qu'un produit change",
    "Support prioritaire : on te répond en premier",
  ],
  single: [
    "Ta boutique complète créée par l'IA, à toi pour toujours",
    "Une quinzaine de photos pro et tous les textes de vente",
    "Les vrais avis clients et les offres par lot, déjà prêts",
    "Le thème Shopify à tes couleurs, à télécharger",
    "7 jours pour tout retoucher avec l'IA",
    "Aucun abonnement, rien à résilier",
  ],
};
const TONE = { pro: "text-[#3dff9a]", agency: "text-[#7dd3fc]", single: "text-[#fde047]" } as const;

const perDay = (amount: number, interval: Interval) => (amount / (interval === "year" ? 365 : 30)).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Choix de l'offre, version minimaliste : une liste à cocher, le prix par jour à droite,
// et une barre en bas (collée à l'écran sur téléphone) avec le prix choisi et « Continuer ».
export function PlanPicker({ interval, onInterval, left, offer = false, waitlist = false, withSingle = false, percent = 0, cta }: {
  interval: Interval; onInterval?: (v: Interval) => void; left?: Left | null; offer?: boolean; waitlist?: boolean; withSingle?: boolean; percent?: number;
  cta: (choice: Choice, interval: Interval) => ReactNode;
}) {
  const [choice, setChoice] = useState<Choice>("pro");
  const singlePrice = SINGLE.price;
  const rows: { id: Choice; name: string; badge?: { text: string; tone: "green" | "yellow" }; price: ReactNode; short?: ReactNode; right: ReactNode }[] = PAID_PLANS.map((plan: Plan) => {
    const std = planPrice(plan, interval, offer || !!left, waitlist);
    // Réduction personnelle (envoyée par e-mail) : prix réduit, et le prix normal barré.
    const base = interval === "year" ? plan.yearly : plan.monthly;
    const { billed, was } = percent ? { billed: Math.min(std.billed, Math.round(base * (1 - percent / 100))), was: base } : std;
    return {
      id: plan.id as Choice,
      name: plan.name,
      badge: plan.featured ? { text: "Le plus avantageux", tone: "green" as const } : undefined,
      short: <><span className="font-semibold text-white">{euro(billed)}</span> {interval === "year" ? "/ an" : "/ mois"}{was !== null && <span className="ml-1.5 text-fg-faint line-through decoration-[#ef4444] decoration-2">{euro(was)}</span>}</>,
      price: <><span className="font-semibold text-white">{euro(billed)}</span> {interval === "year" ? "/ an" : "/ mois"}{was !== null && <span className="ml-1.5 text-fg-faint line-through decoration-[#ef4444] decoration-2">{euro(was)}</span>}{was !== null && interval === "year" && <span className="ml-1 whitespace-nowrap text-[12px] text-fg-faint">au mois</span>}{was !== null && <span className="ml-1.5 rounded-full bg-[#f87171]/15 px-1.5 py-0.5 text-[11px] font-bold text-[#fca5a5]">−{Math.round((1 - billed / was) * 100)} %</span>}</>,
      right: <><span className="block text-[1.55rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-white">{perDay(billed, interval)} €</span><span className="mt-1 block text-[13px] text-fg-muted">/ jour</span></>,
    };
  });
  if (withSingle) rows.push({
    id: "single",
    name: "Ma boutique",
    badge: { text: "Recommandé", tone: "yellow" },
    price: <><span className="font-semibold text-white">{euro(singlePrice)}</span> une fois{showBarred() && <span className="ml-1.5 text-fg-faint line-through decoration-[#ef4444] decoration-2">{euro(SINGLE.was)}</span>}</>,
    right: <><span className="block text-[1.35rem] font-semibold leading-none tracking-[-0.03em] text-white">Une fois</span><span className="mt-1 block text-[13px] text-fg-muted">à vie</span></>,
  });

  const current = rows.find((r) => r.id === choice) ?? rows[0];
  const subs = rows.filter((r) => r.id !== "single");
  const single = rows.find((r) => r.id === "single");
  // Dernière offre d'abonnement choisie (Starter par défaut), gardée quand on passe par « Ma boutique ».
  const [subPick, setSubPick] = useState<Choice>("pro");
  const sub = subs.find((r) => r.id === subPick) ?? subs[0];
  const subOn = current.id !== "single";
  const pickSub = (id: Choice) => { setSubPick(id); setChoice(id); };
  const dot = (on: boolean, tone: "green" | "yellow") => (
    <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-colors", on ? (tone === "green" ? "border-[#14b886] bg-[#14b886]" : "border-[#facc15] bg-[#facc15]") : "border-white/30")}>
      {on && <Check className={cn("h-4 w-4", tone === "green" ? "text-white" : "text-[#1f1d0c]")} strokeWidth={3.5} />}
    </span>
  );

  return (
    <div>
      <div role="radiogroup" aria-label="Choisis ton offre" className="space-y-5">
        {/* Abonnement : Starter et Pro regroupés, au mois ou à l'année. */}
        <div role="radio" aria-checked={subOn} tabIndex={0} onClick={() => !subOn && setChoice(sub.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setChoice(sub.id); }}
          className={cn("relative block w-full cursor-pointer rounded-[22px] border p-5 text-left transition-all sm:p-6",
            subOn ? "border-[1.5px] border-[#14b886] bg-[#0f1a17] shadow-[0_0_34px_-8px_rgb(20_184_134/0.75),inset_0_0_24px_-12px_rgb(20_184_134/0.5)]" : "border-white/10 bg-black/25 hover:border-white/20")}>
          <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-white"><Sparkles className="h-3.5 w-3.5" />Le plus avantageux</span>
          <span className="flex items-center gap-4">
            {dot(subOn, "green")}
            <span className="min-w-0 flex-1">
              <span className="block text-[1.25rem] font-semibold tracking-[-0.02em] text-white">Abonnement</span>
              <span className="mt-1 block text-[15px] text-fg-muted">{sub.price}</span>
            </span>
            <span className="shrink-0 text-right">{sub.right}</span>
          </span>
          {/* Deux gros boutons : Starter d'abord, Pro à côté. */}
          <span role="radiogroup" aria-label="Starter ou Pro" className="mt-4 grid grid-cols-2 gap-2 sm:ml-11">
            {subs.map((r) => {
              const on = subOn && r.id === sub.id;
              return (
                <button key={r.id} type="button" role="radio" aria-checked={on} onClick={(e) => { e.stopPropagation(); pickSub(r.id); }}
                  className={cn("rounded-[14px] border px-3 py-3 text-center transition-all",
                    on ? "border-[#14b886] bg-[#14b886]/15 text-white" : r.id === sub.id ? "border-white/25 bg-white/[0.04] text-white" : "border-white/10 bg-black/20 text-fg-muted hover:border-white/25 hover:text-white")}>
                  <span className="block text-[17px] font-semibold">{r.name}</span>
                  <span className="mt-0.5 block text-[12.5px] text-fg-muted">{r.short}</span>
                </button>
              );
            })}
          </span>
          {onInterval && (
            <span role="radiogroup" aria-label="Période" className="mt-2 grid grid-cols-2 gap-2 sm:ml-11">
              {(["month", "year"] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={interval === v} onClick={(e) => { e.stopPropagation(); onInterval(v); setChoice(sub.id); }}
                  className={cn("rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors", interval === v ? "border-white bg-white text-[#03140d]" : "border-white/10 text-fg-muted hover:text-white")}>
                  {v === "month" ? "Mensuel" : <>Annuel <span className={interval === v ? "text-[#00876a]" : "text-[#3dff9a]"}>−{Math.round((1 - PAID_PLANS[0].yearly / (PAID_PLANS[0].monthly * 12)) * 100)} %</span></>}
                </button>
              ))}
            </span>
          )}
          <span className="mt-3.5 block space-y-1.5 rounded-[14px] border border-white/10 bg-black/20 px-3.5 py-3 sm:ml-11">
            {POINTS[sub.id].map((t) => <span key={t} className="flex gap-2 text-[13.5px] leading-snug text-fg"><Check className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", TONE[sub.id])} strokeWidth={3} />{t}</span>)}
          </span>
        </div>

        {/* Ma boutique : paiement unique, dans une autre couleur (jaune doux). */}
        {single && (
          <button type="button" role="radio" aria-checked={!subOn} onClick={() => setChoice("single")}
            className={cn("relative block w-full rounded-[22px] border p-5 text-left transition-all sm:p-6",
              !subOn ? "border-[1.5px] border-[#facc15]/80 bg-[#1a180c] shadow-[0_0_30px_-10px_rgb(250_204_21/0.55)]" : "border-[#fde047]/20 bg-[#fde047]/[0.03] hover:border-[#fde047]/35")}>
            <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#fde047]/40 bg-[#1f1d0c] px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#fef08a]">Sans abonnement</span>
            <span className="flex items-center gap-4">
              {dot(!subOn, "yellow")}
              <span className="min-w-0 flex-1">
                <span className="block text-[1.25rem] font-semibold tracking-[-0.02em] text-white">{single.name}</span>
                <span className="mt-1 block text-[15px] text-fg-muted">{single.price}</span>
              </span>
              <span className="shrink-0 text-right">{single.right}</span>
            </span>
            <span className="mt-3.5 block space-y-1.5 rounded-[14px] border border-white/10 bg-black/20 px-3.5 py-3 sm:ml-11">
              {POINTS.single.map((t) => <span key={t} className="flex gap-2 text-[13.5px] leading-snug text-fg"><Check className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", TONE.single)} strokeWidth={3} />{t}</span>)}
            </span>
          </button>
        )}
      </div>

      {/* Barre du bas : collée en bas de l'écran pendant qu'on choisit. */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-white/10 bg-[#0d0d0d]/90 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-[18px] sm:border">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="whitespace-nowrap text-[15px] font-semibold text-white sm:text-[1.2rem]">{current.short ?? current.price}</p>
            <p className="mt-0.5 whitespace-nowrap text-[11px] text-[#3dff9a] sm:text-xs">🔒 Paiement sécurisé · ta boutique en 3 min</p>
          </div>
          <div className="w-[150px] shrink-0 sm:w-[240px]">{cta(current.id, interval)}</div>
        </div>
        {/* Accord exprès pour l'exécution immédiate (pas de droit de rétractation une fois la boutique créée). */}
        <p className="mt-2 text-center text-[10.5px] leading-snug text-fg-faint">En continuant, tu demandes la création immédiate de ta boutique et tu renonces à ton droit de rétractation.</p>
      </div>
    </div>
  );
}

// Bouton « Continuer » de la barre du bas.
export const pickerButtonClass = "group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover text-[15px] font-semibold text-white transition-all hover:-translate-y-px disabled:opacity-60";
