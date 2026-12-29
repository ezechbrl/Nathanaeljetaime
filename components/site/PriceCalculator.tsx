"use client";

import { RotateCcw, Tag } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { eur, fr, num, pct } from "@/lib/calc-format";

// Calculateur de prix de vente (outil gratuit) : à partir des coûts et de la marge voulue, le prix minimum à afficher.
// Tout se calcule dans le navigateur, rien n'est envoyé ni enregistré.
type Key = "cost" | "shipping" | "feePct" | "feeFixed" | "ads" | "target";
type Mode = "euros" | "percent";

const FIELDS: { key: Exclude<Key, "target">; label: string; hint?: string; suffix: string }[] = [
  { key: "cost", label: "Coût du produit chez le fournisseur", suffix: "€" },
  { key: "shipping", label: "Frais d'envoi payés au fournisseur", suffix: "€" },
  { key: "feePct", label: "Frais de paiement", hint: "Le taux exact dépend de ton moyen de paiement : regarde-le dans tes réglages.", suffix: "%" },
  { key: "feeFixed", label: "Frais fixes par commande", suffix: "€" },
  { key: "ads", label: "Publicité par vente", hint: "Mets 0 si tu ne fais pas de publicité.", suffix: "€" },
];

// Chiffres d'exemple, à remplacer par les tiens.
const EXAMPLE: Record<Key, string> = { cost: "8,50", shipping: "3,20", feePct: "2", feeFixed: "0,25", ads: "6", target: "10" };
const EXAMPLE_PERCENT = "35";

// Arrondi vers le haut au prix en ,90 suivant (28,52 → 28,90 ; 28,95 → 29,90).
const roundUp90 = (p: number) => Math.ceil(p + 0.1 - 1e-9) - 0.1;

export function PriceCalculator() {
  const [v, setV] = useState<Record<Key, string>>(EXAMPLE);
  const [mode, setMode] = useState<Mode>("euros");
  const [vat, setVat] = useState(false);

  const buy = num(v.cost) + num(v.shipping); // coût d'achat : produit + envoi
  const f = num(v.feePct) / 100;
  const fixed = num(v.feeFixed) + num(v.ads);
  const k = vat ? 1 / 1.2 : 1; // part du prix payé qui reste après la TVA
  const target = num(v.target);
  // Prix payé par le client (TTC) tel que : prix × k − prix × f − coûts = marge voulue.
  const denom = mode === "euros" ? k - f : k * (1 - target / 100) - f;
  const top = mode === "euros" ? target + buy + fixed : buy + fixed;
  const possible = buy > 0 && denom > 0 && (mode === "euros" || target < 100);
  const price = possible ? top / denom : 0;
  const rounded = possible ? roundUp90(price) : 0;
  const marginAt = (p: number) => p * k - p * f - buy - fixed;
  const margin = marginAt(rounded);

  const results: { label: string; value: string; note: string }[] = [
    { label: "Prix arrondi conseillé", value: possible ? eur(rounded) : "—", note: "arrondi vers le haut en ,90" },
    { label: "Marge à ce prix", value: possible ? eur(margin) : "—", note: "ce qu'il te reste sur chaque vente" },
    { label: "Taux de marque à ce prix", value: possible ? pct((margin / (rounded * k)) * 100) : "—", note: "marge ÷ prix de vente hors TVA" },
    { label: "Coefficient", value: possible ? `× ${fr(rounded / buy)}` : "—", note: "prix de vente ÷ coût d'achat" },
  ];

  const field = (key: Key, label: string, suffix: string, hint?: string) => (
    <label key={key} className="block text-sm">
      {label}
      <span className="relative mt-1.5 block">
        <input inputMode="decimal" autoComplete="off" value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} className="field pr-10" />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-fg-faint">{suffix}</span>
      </span>
      {hint && <span className="mt-1 block text-[12.5px] text-fg-faint">{hint}</span>}
    </label>
  );

  return (
    <div className="grid gap-6 rounded-[20px] border border-white/[0.08] bg-black/25 p-5 backdrop-blur sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <p className="flex items-center gap-2 text-lg tracking-tight"><Tag className="h-5 w-5 text-accent" /> Tes coûts et ta marge</p>
        {FIELDS.map((x) => field(x.key, x.label, x.suffix, x.hint))}
        <div>
          <p className="text-sm">Marge voulue</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2" role="group" aria-label="Type de marge">
            {([["euros", "En euros par vente"], ["percent", "En taux de marque"]] as const).map(([m, label]) => (
              <button key={m} type="button" aria-pressed={mode === m}
                onClick={() => { if (mode !== m) { setMode(m); setV({ ...v, target: m === "euros" ? EXAMPLE.target : EXAMPLE_PERCENT }); } }}
                className={cn("rounded-ctl border px-3 py-2 text-[13.5px] transition-colors", mode === m ? "border-accent/50 bg-accent/15 text-fg" : "border-white/10 bg-white/[0.03] text-fg-muted hover:text-fg")}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {field("target", mode === "euros" ? "Marge à garder sur chaque vente" : "Taux de marque voulu", mode === "euros" ? "€" : "%")}
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={vat} onChange={(e) => setVat(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-500" />
          <span>
            Je facture la TVA (20 %)
            <span className="mt-0.5 block text-[12.5px] text-fg-faint">En micro-entreprise sous le seuil de franchise, on ne la facture pas : vérifie ta situation sur service-public.fr.</span>
          </span>
        </label>
        <button type="button" onClick={() => { setV(EXAMPLE); setMode("euros"); setVat(false); }} className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
          <RotateCcw className="h-3.5 w-3.5" /> Remettre l&apos;exemple
        </button>
      </form>

      <div aria-live="polite" className="min-w-0 space-y-3">
        <div className={cn("rounded-card border p-5", possible ? "border-accent/30 bg-accent/[0.07]" : "border-white/[0.08] bg-white/[0.03]")}>
          <p className="text-sm text-fg-muted">Prix de vente minimum</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{possible ? eur(price) : "—"}</p>
          <p className="mt-2 text-[14px] text-fg-muted">
            {buy <= 0
              ? "Entre au moins le coût du produit."
              : !possible
                ? "Avec ces frais, cette marge est impossible à atteindre : baisse le taux de marque voulu."
                : `Prix à faire payer au client${vat ? ", TVA comprise," : ""} pour garder la marge choisie après tous les frais.`}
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
