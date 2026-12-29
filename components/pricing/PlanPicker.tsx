"use client";

import { Check, Sparkles, Timer } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ADPACK, LIFETIME, LITE, PAID_PLANS, QUARTER, SINGLE, euro, showBarred, type Plan } from "@/lib/content/pricing";
import { planPrice, type Interval, type Left } from "./PlanCards";

export type Choice = "pro" | "agency" | "single" | "lifetime";

// Ce que contient chaque offre, en clair (le Pro a plus de lignes : c'est l'offre la plus complète).
const POINTS: Record<Choice, string[]> = {
  pro: [
    "1 boutique Shopify connectée, prête en 3 minutes à partir d'un lien",
    "100 photos pro et 150 messages à l'IA chaque mois",
    "Textes de vente, vrais avis clients et offres par lot déjà prêts",
    "Tu modifies tout en parlant à l'IA, quand tu veux",
  ],
  agency: [
    "3 boutiques Shopify connectées : teste 3 produits en même temps",
    "300 photos pro par mois (3× plus que Starter)",
    "400 messages à l'IA par mois et 2× plus de crédit IA",
    "Tout ce qu'il y a dans Starter",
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
  lifetime: [
    "Un seul paiement : plus jamais de prélèvement chaque mois",
    `Les ${LIFETIME.fullMonths} premiers mois : tout le Starter (boutiques, photos, IA)`,
    `Ensuite, à vie : ${LITE.stores} boutique, ${LITE.images} photos et ${LITE.conversations} messages à l'IA par mois`,
    "Tes textes, photos et thème Shopify restent téléchargeables",
    "Ta boutique reste à toi pour toujours",
  ],
};
const TONE = { pro: "text-[#3dff9a]", agency: "text-[#7dd3fc]", single: "text-[#fde047]", lifetime: "text-[#c4b5fd]" } as const;

const perDay = (amount: number, interval: Interval) => (amount / (interval === "year" ? 365 : interval === "quarter" ? 91 : 30)).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const per = (iv: Interval) => (iv === "year" ? "/ an" : iv === "quarter" ? "/ 3 mois" : "/ mois");
const IV_LABEL: Record<Interval, string> = { month: "Mois", quarter: "3 mois", year: "Année" };

// Choix de l'offre : 1) l'abonnement (Starter en grand, Pro en petit dessous ; mois, 3 mois ou année),
// 2) « Ma boutique » (paiement unique, option visuels pub), 3) « À vie ». Barre en bas avec le prix et « Continuer ».
export function PlanPicker({ interval, onInterval, left, offer = false, waitlist = false, withSingle = false, withLifetime = withSingle, percent = 0, oneTime = 0, adPack, onAdPack, cta }: {
  interval: Interval; onInterval?: (v: Interval) => void; left?: Left | null; offer?: boolean; waitlist?: boolean; withSingle?: boolean; withLifetime?: boolean; percent?: number;
  oneTime?: number; // réduction personnelle sur « Ma boutique » et « À vie », en % (même arrondi que le paiement Stripe)
  adPack?: boolean; onAdPack?: (v: boolean) => void;
  cta: (choice: Choice, interval: Interval) => ReactNode;
}) {
  const [choice, setChoice] = useState<Choice>("pro");
  const iv: Interval = interval;
  // 3 mois : Starter seulement.
  const current: Choice = choice === "agency" && iv === "quarter" ? "pro" : choice;

  const priceOf = (id: "pro" | "agency") => {
    const plan = PAID_PLANS.find((p: Plan) => p.id === id)!;
    const std = planPrice(plan, iv, offer || !!left, waitlist);
    const base = iv === "year" ? plan.yearly : iv === "quarter" ? QUARTER.price : plan.monthly;
    return percent ? { billed: Math.min(std.billed, Math.round(base * (1 - percent / 100))), was: base, name: plan.name } : { ...std, name: plan.name };
  };
  const main = priceOf("pro");
  const singlePrice = oneTime ? Math.round(SINGLE.price * (1 - oneTime / 100)) : SINGLE.price;
  const lifePrice = oneTime ? Math.round(LIFETIME.price * (1 - oneTime / 100)) : LIFETIME.price;
  const barred = (euros: number) => <span className="ml-1.5 text-fg-faint line-through decoration-[#ef4444] decoration-2">{euro(euros)}</span>;
  const pro = priceOf("agency");
  const save = (b: number, w: number | null) => (w ? Math.round((1 - b / w) * 100) : 0);
  const pick = (c: Choice) => setChoice(c);
  const dot = (on: boolean, tone: string) => (
    <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-colors", on ? tone : "border-white/30")}>
      {on && <Check className="h-4 w-4 text-white" strokeWidth={3.5} />}
    </span>
  );
  const points = (id: keyof typeof POINTS) => (
    <span className="mt-3.5 block space-y-1.5 rounded-[14px] border border-white/10 bg-black/20 px-3.5 py-3 sm:ml-11">
      {POINTS[id].map((t) => <span key={t} className="flex gap-2 text-[13.5px] leading-snug text-fg"><Check className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", TONE[id])} strokeWidth={3} />{t}</span>)}
    </span>
  );
  const sel = current === "agency" ? pro : main;
  const barPrice: ReactNode = current === "single"
    ? <><span className="font-semibold text-white">{euro(singlePrice + (adPack ? ADPACK.price : 0))}</span> une fois{oneTime > 0 && barred(SINGLE.price + (adPack ? ADPACK.price : 0))}</>
    : current === "lifetime" ? <><span className="font-semibold text-white">{euro(lifePrice)}</span> une fois{oneTime > 0 && barred(LIFETIME.price)}</>
      : <><span className="font-semibold text-white">{euro(sel.billed)}</span> {per(iv)}{sel.was !== null && <span className="ml-1.5 text-fg-faint line-through decoration-[#ef4444] decoration-2">{euro(sel.was)}</span>}</>;
  const track = useRef<HTMLDivElement>(null);
  // Onglet ou point touché : on fait glisser jusqu'à l'offre et on la choisit.
  const goTo = (id: "pro" | "agency") => {
    pick(id);
    const el = track.current;
    if (el) el.scrollTo({ left: id === "agency" ? el.scrollWidth : 0, behavior: "smooth" });
  };
  // Glissé au doigt : l'offre visible devient l'offre choisie (si l'abonnement est déjà choisi).
  const onSwipe = () => {
    const el = track.current;
    if (!el || iv === "quarter") return;
    const id = el.scrollLeft > el.clientWidth / 2 ? "agency" : "pro";
    if ((current === "pro" || current === "agency") && current !== id) pick(id);
  };
  const card = "relative block w-full cursor-pointer rounded-[22px] border p-5 text-left transition-all sm:p-6";
  const keys = (c: Choice) => ({ tabIndex: 0, onClick: () => pick(c), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") pick(c); } });

  return (
    <div>
      {/* Période, bien visible au-dessus de tout : mois, 3 mois ou année. */}
      {onInterval && (
        <div role="radiogroup" aria-label="Période de l'abonnement" className="mb-7 grid grid-cols-3 gap-2">
          {(["month", "quarter", "year"] as const).map((v) => {
            const off = v === "quarter" ? save(QUARTER.price, PAID_PLANS[0].monthly * 3) : v === "year" ? save(PAID_PLANS[0].yearly, PAID_PLANS[0].monthly * 12) : 0;
            const on = iv === v;
            return (
              <button key={v} type="button" role="radio" aria-checked={on} onClick={() => onInterval(v)}
                className={cn("relative rounded-[16px] border px-2 pb-2.5 pt-3 text-center transition-all",
                  on ? "border-[1.5px] border-[#14b886] bg-[#14b886]/15 text-white shadow-[0_0_24px_-8px_rgb(20_184_134/0.8)]" : "border-white/15 bg-black/30 text-fg-muted hover:border-white/30 hover:text-white")}>
                {off > 0 && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#3dff9a] px-2 py-0.5 text-[11px] font-bold text-[#03140d]">−{off} %</span>}
                <span className="block text-[16px] font-semibold">{IV_LABEL[v]}</span>
                <span className="block text-[12px] text-fg-muted">{v === "month" ? `${PAID_PLANS[0].monthly} €/mois` : v === "quarter" ? `${Math.round(QUARTER.price / 3)} €/mois` : `${Math.round(PAID_PLANS[0].yearly / 12)} €/mois`}</span>
              </button>
            );
          })}
        </div>
      )}

      <div role="radiogroup" aria-label="Choisis ton offre" className="space-y-5">
        {/* 1. Abonnement : Starter et Pro côte à côte, on glisse de l'un à l'autre (onglets au-dessus, points dessous). */}
        <div>
          {iv !== "quarter" && (
            <div role="tablist" aria-label="Starter ou Pro" className="mb-3 flex justify-center gap-2">
              {(["pro", "agency"] as const).map((id) => {
                const on = (current === "agency" ? "agency" : "pro") === id;
                return (
                  <button key={id} type="button" role="tab" aria-selected={on} onClick={() => goTo(id)}
                    className={cn("rounded-full border px-4 py-1.5 text-[13.5px] font-semibold transition-colors",
                      id === "pro" ? (on ? "border-[#14b886] bg-[#14b886]/20 text-white" : "border-white/15 text-fg-muted hover:text-white")
                        : (on ? "border-[#38bdf8] bg-[#0284c7]/25 text-[#e0f2fe]" : "border-[#7dd3fc]/35 text-[#7dd3fc] hover:bg-[#0284c7]/15"))}>
                    {id === "pro" ? "Starter" : "Pro"}
                  </button>
                );
              })}
            </div>
          )}
          <div ref={track} onScroll={onSwipe} className="-mx-1 flex snap-x snap-mandatory overflow-x-auto px-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(iv === "quarter" ? (["pro"] as const) : (["pro", "agency"] as const)).map((id) => {
              const on = current === id;
              const pr = id === "pro" ? main : pro;
              const green = id === "pro";
              return (
                <div key={id} className="w-full shrink-0 snap-center px-0.5">
                  <div role="radio" aria-checked={on} {...keys(id)}
                    className={cn(card, on
                      ? green ? "border-[1.5px] border-[#14b886] bg-[#0f1a17] shadow-[0_0_34px_-8px_rgb(20_184_134/0.75),inset_0_0_24px_-12px_rgb(20_184_134/0.5)]" : "border-[1.5px] border-[#38bdf8] bg-[#0c1a24] shadow-[0_0_30px_-10px_rgb(56_189_248/0.7)]"
                      : green ? "border-white/10 bg-black/25 hover:border-white/20" : "border-[#7dd3fc]/25 bg-[#7dd3fc]/[0.04] hover:border-[#7dd3fc]/45")}>
                    <span className={cn("absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-white",
                      green ? "bg-[linear-gradient(180deg,#14b886,#00876a)]" : "bg-[linear-gradient(180deg,#0ea5e9,#0369a1)]")}>
                      {green ? <><Sparkles className="h-3.5 w-3.5" />Le plus avantageux</> : "Pour aller plus loin"}
                    </span>
                    <span className="flex items-center gap-4">
                      {dot(on, green ? "border-[#14b886] bg-[#14b886]" : "border-[#38bdf8] bg-[#0284c7]")}
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-[1.6rem] font-semibold leading-tight tracking-[-0.02em]", green ? "text-white" : "text-[#e0f2fe]")}>{green ? "Starter" : "Pro"}</span>
                        <span className="mt-0.5 block text-[15px] text-fg-muted">
                          <span className="font-semibold text-white">{euro(pr.billed)}</span> {per(iv)}
                          {pr.was !== null && <span className="ml-1.5 text-fg-faint line-through decoration-[#ef4444] decoration-2">{euro(pr.was)}</span>}
                        </span>
                      </span>
                      <span className="shrink-0 text-right"><span className="block text-[1.55rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-white">{perDay(pr.billed, iv)} €</span><span className="mt-1 block text-[13px] text-fg-muted">/ jour</span></span>
                    </span>
                    {points(id)}
                  </div>
                </div>
              );
            })}
          </div>
          {iv !== "quarter" && (
            <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
              {(["pro", "agency"] as const).map((id) => (
                <span key={id} className={cn("h-2 rounded-full transition-all", (current === "agency" ? "agency" : "pro") === id ? (id === "pro" ? "w-5 bg-[#14b886]" : "w-5 bg-[#38bdf8]") : "w-2 bg-white/25")} />
              ))}
            </div>
          )}
        </div>

        {/* 2. Ma boutique : paiement unique, jaune doux. */}
        {withSingle && (
          <div role="radio" aria-checked={choice === "single"} {...keys("single")}
            className={cn("relative block w-full cursor-pointer rounded-[22px] border p-5 text-left transition-all sm:p-6",
              choice === "single" ? "border-[1.5px] border-[#facc15]/80 bg-[#1a180c] shadow-[0_0_30px_-10px_rgb(250_204_21/0.55)]" : "border-[#fde047]/20 bg-[#fde047]/[0.03] hover:border-[#fde047]/35")}>
            <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center whitespace-nowrap rounded-full border border-[#fde047]/40 bg-[#1f1d0c] px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#fef08a]">Sans abonnement</span>
            <span className="flex items-center gap-4">
              {dot(choice === "single", "border-[#facc15] bg-[#ca8a04]")}
              <span className="min-w-0 flex-1">
                <span className="block text-[1.25rem] font-semibold tracking-[-0.02em] text-white">Ma boutique</span>
                <span className="mt-1 block text-[15px] text-fg-muted"><span className="font-semibold text-white">{euro(singlePrice)}</span> une fois{oneTime > 0 ? barred(SINGLE.price) : showBarred() && barred(SINGLE.was)}</span>
              </span>
              <span className="shrink-0 text-right"><span className="block text-[1.35rem] font-semibold leading-none tracking-[-0.03em] text-white">Une fois</span><span className="mt-1 block text-[13px] text-fg-muted">sans abonnement</span></span>
            </span>
            {points("single")}
            {choice === "single" && onAdPack && (
              <label onClick={(e) => e.stopPropagation()} className="mt-3 flex cursor-pointer items-start gap-3 rounded-[14px] border border-dashed border-[#fde047]/40 bg-[#fde047]/[0.05] px-3.5 py-3 sm:ml-11">
                <input type="checkbox" checked={!!adPack} onChange={(e) => onAdPack(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#ca8a04]" />
                <span className="text-[13.5px] leading-snug"><span className="font-semibold text-white">+ {ADPACK.count} visuels pour tes pubs : {euro(ADPACK.price)}</span><span className="block text-fg-muted">Des images verticales de ton produit avec une accroche, prêtes à poster sur TikTok et Instagram.</span></span>
              </label>
            )}
          </div>
        )}

        {/* 3. À vie : un seul paiement, violet doux. */}
        {withLifetime && (
          <div role="radio" aria-checked={choice === "lifetime"} {...keys("lifetime")}
            className={cn("relative block w-full cursor-pointer rounded-[22px] border p-5 text-left transition-all sm:p-6",
              choice === "lifetime" ? "border-[1.5px] border-[#a78bfa]/80 bg-[#15111f] shadow-[0_0_30px_-10px_rgb(167_139_250/0.55)]" : "border-[#c4b5fd]/20 bg-[#c4b5fd]/[0.03] hover:border-[#c4b5fd]/35")}>
            <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[linear-gradient(180deg,#8b5cf6,#6d28d9)] px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-white"><Sparkles className="h-3.5 w-3.5" />Le plus recommandé</span>
            <span className="flex items-center gap-4">
              {dot(choice === "lifetime", "border-[#a78bfa] bg-[#7c3aed]")}
              <span className="min-w-0 flex-1">
                <span className="block text-[1.25rem] font-semibold tracking-[-0.02em] text-white">À vie</span>
                <span className="mt-1 block text-[15px] text-fg-muted"><span className="font-semibold text-white">{euro(lifePrice)}</span> une fois{oneTime > 0 && barred(LIFETIME.price)}</span>
              </span>
              <span className="shrink-0 text-right"><span className="block text-[1.35rem] font-semibold leading-none tracking-[-0.03em] text-white">0 €</span><span className="mt-1 block text-[13px] text-fg-muted">par mois</span></span>
            </span>
            {points("lifetime")}
          </div>
        )}
      </div>

      {/* Barre du bas : collée en bas de l'écran pendant qu'on choisit. */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-white/10 bg-[#0d0d0d]/90 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-[18px] sm:border">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="whitespace-nowrap text-[15px] text-fg-muted sm:text-[1.2rem]">{barPrice}</p>
            <p className="mt-0.5 truncate text-[11px] text-[#3dff9a] sm:text-xs">🔒 Paiement sécurisé<span className="hidden sm:inline"> · ta boutique en 3 min</span></p>
          </div>
          <div className="w-[160px] shrink-0 sm:w-[240px]">{cta(current, iv)}</div>
        </div>
        {/* Accord exprès pour l'exécution immédiate (pas de droit de rétractation une fois la boutique créée). */}
        <p className="mt-2 text-center text-[10.5px] leading-snug text-fg-faint">En continuant, tu demandes la création immédiate de ta boutique et tu renonces à ton droit de rétractation.</p>
      </div>
    </div>
  );
}

// Bouton « Continuer » de la barre du bas.
export const pickerButtonClass = "group inline-flex h-12 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[14px] sm:text-[15px] bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover font-semibold text-white transition-all hover:-translate-y-px disabled:opacity-60";
