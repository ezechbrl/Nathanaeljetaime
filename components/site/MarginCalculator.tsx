"use client";

import { Calculator, RotateCcw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

// Calculateur de marge (outil gratuit) : tout se calcule dans le navigateur, rien n'est envoyé ni enregistré.
type Key = "price" | "cost" | "shipping" | "feePct" | "feeFixed" | "ads";

const FIELDS: { key: Key; label: string; hint?: string; suffix: string }[] = [
  { key: "price", label: "Prix de vente payé par le client", suffix: "€" },
  { key: "cost", label: "Coût du produit chez le fournisseur", suffix: "€" },
  { key: "shipping", label: "Frais d'envoi payés au fournisseur", suffix: "€" },
  { key: "feePct", label: "Frais de paiement", hint: "Le taux exact dépend de ton moyen de paiement : regarde-le dans tes réglages.", suffix: "%" },
  { key: "feeFixed", label: "Frais fixes par commande", suffix: "€" },
  { key: "ads", label: "Publicité par vente", hint: "Mets 0 si tu ne fais pas de publicité.", suffix: "€" },
];

// Chiffres d'exemple, à remplacer par les tiens.
const EXAMPLE: Record<Key, string> = { price: "29,90", cost: "8,50", shipping: "3,20", feePct: "2", feeFixed: "0,25", ads: "6" };

const num = (v: string) => {
  const n = Number.parseFloat(v.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const fr = (n: number, digits = 2) => n.toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const eur = (n: number) => `${fr(n)} €`;
const pct = (n: number) => `${fr(n, 1)} %`;

export function MarginCalculator() {
  const [v, setV] = useState<Record<Key, string>>(EXAMPLE);
  const [vat, setVat] = useState(false);

  const price = num(v.price);
  const buy = num(v.cost) + num(v.shipping); // coût d'achat : produit + envoi
  const fees = (price * num(v.feePct)) / 100 + num(v.feeFixed);
  const net = vat ? price / 1.2 : price; // prix de vente hors TVA
  const beforeAds = net - buy - fees; // marge avant publicité
  const margin = beforeAds - num(v.ads);
  const ready = price > 0 && buy > 0;

  const results: { label: string; value: string; note: string }[] = [
    { label: "Taux de marque", value: ready ? pct((margin / net) * 100) : "—", note: "marge ÷ prix de vente hors TVA" },
    { label: "Taux de marge", value: ready ? pct((margin / buy) * 100) : "—", note: "marge ÷ coût d'achat" },
    { label: "Coefficient", value: ready ? `× ${fr(price / buy)}` : "—", note: "prix de vente ÷ coût d'achat" },
    { label: "Publicité maximum par vente", value: ready ? eur(Math.max(beforeAds, 0)) : "—", note: "au-delà, la vente te coûte de l'argent" },
    { label: "ROAS minimum", value: ready && beforeAds > 0 ? fr(price / beforeAds) : "—", note: "ventes à obtenir pour 1 € de publicité" },
  ];

  return (
    <div className="grid gap-6 rounded-[20px] border border-white/[0.08] bg-black/25 p-5 backdrop-blur sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <p className="flex items-center gap-2 text-lg tracking-tight"><Calculator className="h-5 w-5 text-accent" /> Tes chiffres pour une vente</p>
        {FIELDS.map((f) => (
          <label key={f.key} className="block text-sm">
            {f.label}
            <span className="relative mt-1.5 block">
              <input
                inputMode="decimal"
                autoComplete="off"
                value={v[f.key]}
                onChange={(e) => setV({ ...v, [f.key]: e.target.value })}
                className="field pr-10"
              />
              <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-fg-faint">{f.suffix}</span>
            </span>
            {f.hint && <span className="mt-1 block text-[12.5px] text-fg-faint">{f.hint}</span>}
          </label>
        ))}
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={vat} onChange={(e) => setVat(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-500" />
          <span>
            Je facture la TVA (20 %)
            <span className="mt-0.5 block text-[12.5px] text-fg-faint">En micro-entreprise sous le seuil de franchise, on ne la facture pas : vérifie ta situation sur service-public.fr.</span>
          </span>
        </label>
        <button type="button" onClick={() => { setV(EXAMPLE); setVat(false); }} className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
          <RotateCcw className="h-3.5 w-3.5" /> Remettre l&apos;exemple
        </button>
      </form>

      <div aria-live="polite" className="min-w-0 space-y-3">
        <div className={cn("rounded-card border p-5", !ready ? "border-white/[0.08] bg-white/[0.03]" : margin >= 0 ? "border-accent/30 bg-accent/[0.07]" : "border-bad/30 bg-bad/5")}>
          <p className="text-sm text-fg-muted">Marge par vente</p>
          <p className={cn("mt-1 text-4xl font-semibold tracking-tight", ready && margin < 0 && "text-bad")}>{ready ? eur(margin) : "—"}</p>
          <p className="mt-2 text-[14px] text-fg-muted">
            {!ready
              ? "Entre au moins le prix de vente et le coût du produit."
              : margin < 0
                ? `Avec ces chiffres, tu perds ${eur(-margin)} à chaque vente : augmente ton prix ou réduis tes coûts.`
                : `Il te reste ${eur(margin)} par vente, avant les retours, tes outils et tes cotisations.`}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {results.map((r, i) => (
            <div key={r.label} className={cn("rounded-card border border-white/[0.08] bg-white/[0.03] p-4", i === results.length - 1 && "sm:col-span-2")}>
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
