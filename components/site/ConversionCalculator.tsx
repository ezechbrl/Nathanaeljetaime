"use client";

import { MousePointerClick, RotateCcw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { eur, fr, num } from "@/lib/calc-format";

// Calculateur de taux de conversion (outil gratuit) : taux, valeur d'une visite et visites nécessaires pour un objectif.
// Tout se calcule dans le navigateur, rien n'est envoyé ni enregistré.
type Key = "visits" | "orders" | "revenue" | "goal";

const FIELDS: { key: Key; label: string; hint?: string; suffix: string }[] = [
  { key: "visits", label: "Visites sur la période", hint: "Le nombre de sessions affiché par les statistiques de ta boutique.", suffix: "" },
  { key: "orders", label: "Commandes sur la même période", suffix: "" },
  { key: "revenue", label: "Chiffre d'affaires de la période", hint: "Facultatif : pour le panier moyen et la valeur d'une visite.", suffix: "€" },
  { key: "goal", label: "Commandes visées", hint: "Facultatif : pour savoir combien de visites il te faudrait.", suffix: "" },
];

// Chiffres d'exemple, à remplacer par les tiens.
const EXAMPLE: Record<Key, string> = { visits: "1200", orders: "18", revenue: "540", goal: "30" };

export function ConversionCalculator() {
  const [v, setV] = useState<Record<Key, string>>(EXAMPLE);
  const visits = Math.round(num(v.visits));
  const orders = Math.round(num(v.orders));
  const revenue = num(v.revenue);
  const goal = Math.round(num(v.goal));
  const ready = visits > 0 && orders > 0;
  const rate = ready ? orders / visits : 0;
  const visitsNeeded = ready && goal > 0 ? Math.ceil(goal / rate - 1e-9) : 0;

  const results: { label: string; value: string; note: string }[] = [
    { label: "Visites pour une commande", value: ready ? fr(visits / orders, 0) : "—", note: "en moyenne, sur cette période" },
    { label: "Visites nécessaires pour ton objectif", value: visitsNeeded > 0 ? visitsNeeded.toLocaleString("fr-FR") : "—", note: goal > 0 ? `pour ${goal} commandes, à ce taux` : "indique des commandes visées" },
    { label: "Panier moyen", value: orders > 0 && revenue > 0 ? eur(revenue / orders) : "—", note: "chiffre d'affaires ÷ commandes" },
    { label: "Valeur d'une visite", value: visits > 0 && revenue > 0 ? eur(revenue / visits) : "—", note: "chiffre d'affaires ÷ visites" },
  ];

  return (
    <div className="grid gap-6 rounded-[20px] border border-white/[0.08] bg-black/25 p-5 backdrop-blur sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <p className="flex items-center gap-2 text-lg tracking-tight"><MousePointerClick className="h-5 w-5 text-accent" /> Les chiffres de ta boutique</p>
        {FIELDS.map((f) => (
          <label key={f.key} className="block text-sm">
            {f.label}
            <span className="relative mt-1.5 block">
              <input inputMode="decimal" autoComplete="off" value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} className={cn("field", f.suffix && "pr-10")} />
              {f.suffix && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-fg-faint">{f.suffix}</span>}
            </span>
            {f.hint && <span className="mt-1 block text-[12.5px] text-fg-faint">{f.hint}</span>}
          </label>
        ))}
        <button type="button" onClick={() => setV(EXAMPLE)} className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
          <RotateCcw className="h-3.5 w-3.5" /> Remettre l&apos;exemple
        </button>
      </form>

      <div aria-live="polite" className="min-w-0 space-y-3">
        <div className={cn("rounded-card border p-5", ready ? "border-accent/30 bg-accent/[0.07]" : "border-white/[0.08] bg-white/[0.03]")}>
          <p className="text-sm text-fg-muted">Taux de conversion</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{ready ? `${fr(rate * 100)} %` : "—"}</p>
          <p className="mt-2 text-[14px] text-fg-muted">
            {ready
              ? `${orders} commande${orders > 1 ? "s" : ""} pour ${visits.toLocaleString("fr-FR")} visites. Compare ce taux d'une période à l'autre, après chaque changement sur ta boutique.`
              : "Entre tes visites et tes commandes sur une même période."}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {results.map((r) => (
            <div key={r.label} className="rounded-card border border-white/[0.08] bg-white/[0.03] p-4">
              <p className="text-[13px] text-fg-muted">{r.label}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight">{r.value}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-fg-faint">{r.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
