"use client";

import Link from "next/link";
import { RotateCcw, Target } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { eur, fr, num } from "@/lib/calc-format";

// Calculateur de seuil de rentabilité (outil gratuit) : combien de ventes par mois pour couvrir les frais fixes,
// puis pour atteindre un objectif. Tout se calcule dans le navigateur, rien n'est envoyé ni enregistré.
type Key = "margin" | "fixed" | "goal";

const FIELDS: { key: Key; label: string; hint: React.ReactNode }[] = [
  { key: "margin", label: "Marge par vente", hint: <>Ce qu&apos;il te reste après le produit, l&apos;envoi, les frais et la pub. <Link href="/outils-gratuits/calculateur-de-marge" className="underline underline-offset-2 hover:text-fg">La calculer</Link></> },
  { key: "fixed", label: "Frais fixes par mois", hint: "Abonnements, applications et outils que tu paies même sans vente." },
  { key: "goal", label: "Bénéfice visé par mois", hint: "Facultatif : mets 0 pour voir seulement le seuil." },
];

// Chiffres d'exemple, à remplacer par les tiens.
const EXAMPLE: Record<Key, string> = { margin: "12", fixed: "60", goal: "300" };

const sales = (amount: number, margin: number) => Math.ceil(amount / margin - 1e-9);
const perDay = (n: number) => fr(n / 30, 1);

export function BreakEvenCalculator() {
  const [v, setV] = useState<Record<Key, string>>(EXAMPLE);
  const margin = num(v.margin);
  const fixed = num(v.fixed);
  const goal = num(v.goal);
  const ready = margin > 0;
  const breakEven = ready ? sales(fixed, margin) : 0;
  const forGoal = ready ? sales(fixed + goal, margin) : 0;

  return (
    <div className="grid gap-6 rounded-[20px] border border-white/[0.08] bg-black/25 p-5 backdrop-blur sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <p className="flex items-center gap-2 text-lg tracking-tight"><Target className="h-5 w-5 text-accent" /> Ta marge et tes frais du mois</p>
        {FIELDS.map((f) => (
          <label key={f.key} className="block text-sm">
            {f.label}
            <span className="relative mt-1.5 block">
              <input inputMode="decimal" autoComplete="off" value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} className="field pr-10" />
              <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-fg-faint">€</span>
            </span>
            <span className="mt-1 block text-[12.5px] text-fg-faint">{f.hint}</span>
          </label>
        ))}
        <button type="button" onClick={() => setV(EXAMPLE)} className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
          <RotateCcw className="h-3.5 w-3.5" /> Remettre l&apos;exemple
        </button>
      </form>

      <div aria-live="polite" className="min-w-0 space-y-3">
        <div className={cn("rounded-card border p-5", ready ? "border-accent/30 bg-accent/[0.07]" : "border-white/[0.08] bg-white/[0.03]")}>
          <p className="text-sm text-fg-muted">Ventes par mois pour couvrir tes frais fixes</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{ready ? breakEven : "—"}</p>
          <p className="mt-2 text-[14px] text-fg-muted">
            {ready
              ? `Soit environ ${perDay(breakEven)} vente par jour. En dessous, la boutique te coûte de l'argent chaque mois.`
              : "Entre une marge par vente supérieure à 0 : avec une marge nulle ou négative, aucune quantité de ventes ne couvre tes frais."}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-card border border-white/[0.08] bg-white/[0.03] p-4">
            <p className="text-[13px] text-fg-muted">Ventes par mois pour ton objectif</p>
            <p className="mt-1 text-xl font-semibold tracking-tight">{ready ? forGoal : "—"}</p>
            <p className="mt-1 text-[12.5px] leading-snug text-fg-faint">{ready ? `environ ${perDay(forGoal)} par jour, pour ${eur(goal)} de bénéfice` : "frais fixes + bénéfice visé"}</p>
          </div>
          <div className="rounded-card border border-white/[0.08] bg-white/[0.03] p-4">
            <p className="text-[13px] text-fg-muted">Marge totale à ce rythme</p>
            <p className="mt-1 text-xl font-semibold tracking-tight">{ready ? eur(forGoal * margin) : "—"}</p>
            <p className="mt-1 text-[12.5px] leading-snug text-fg-faint">avant de retirer les frais fixes du mois</p>
          </div>
        </div>
        <p className="text-[12.5px] leading-snug text-fg-faint">C&apos;est un calcul, pas une prévision : le nombre de ventes dépend de ton produit, de ta boutique et de la façon dont tu la fais connaître.</p>
      </div>
    </div>
  );
}
