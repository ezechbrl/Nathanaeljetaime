"use client";

import Link from "next/link";
import { Megaphone, RotateCcw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { eur, fr, num, pct } from "@/lib/calc-format";

// Calculateur de ROAS (outil gratuit) : ROAS, coût par vente, panier moyen et bénéfice après publicité.
// Tout se calcule dans le navigateur, rien n'est envoyé ni enregistré.
type Key = "revenue" | "spend" | "orders" | "margin";

const FIELDS: { key: Key; label: string; hint?: React.ReactNode; suffix: string }[] = [
  { key: "revenue", label: "Ventes obtenues grâce à la publicité", hint: "Le chiffre d'affaires attribué à tes pubs sur la période.", suffix: "€" },
  { key: "spend", label: "Budget publicitaire dépensé", suffix: "€" },
  { key: "orders", label: "Nombre de commandes obtenues", suffix: "" },
  { key: "margin", label: "Marge avant publicité, par vente", hint: <>Facultatif, pour savoir si la pub est rentable. <Link href="/outils-gratuits/calculateur-de-marge" className="underline underline-offset-2 hover:text-fg">La calculer</Link></>, suffix: "€" },
];

// Chiffres d'exemple, à remplacer par les tiens.
const EXAMPLE: Record<Key, string> = { revenue: "450", spend: "150", orders: "15", margin: "17" };

export function RoasCalculator() {
  const [v, setV] = useState<Record<Key, string>>(EXAMPLE);
  const revenue = num(v.revenue);
  const spend = num(v.spend);
  const orders = Math.round(num(v.orders));
  const margin = num(v.margin);
  const ready = revenue > 0 && spend > 0;
  const roas = ready ? revenue / spend : 0;
  const basket = orders > 0 ? revenue / orders : 0;
  const minRoas = margin > 0 && basket > 0 ? basket / margin : 0;
  const profit = orders > 0 && margin > 0 ? orders * margin - spend : null;
  const good = ready && minRoas > 0 ? roas >= minRoas : null;

  const results: { label: string; value: string; note: string }[] = [
    { label: "Coût par vente", value: ready && orders > 0 ? eur(spend / orders) : "—", note: "budget ÷ commandes" },
    { label: "Panier moyen", value: basket > 0 ? eur(basket) : "—", note: "ventes ÷ commandes" },
    { label: "Part de la pub dans les ventes", value: ready ? pct((spend / revenue) * 100) : "—", note: "budget ÷ ventes (aussi appelé ACoS)" },
    { label: "ROAS minimum", value: minRoas > 0 ? fr(minRoas) : "—", note: "panier moyen ÷ marge avant pub" },
    { label: "Bénéfice après publicité", value: profit === null ? "—" : eur(profit), note: "commandes × marge − budget" },
  ];

  return (
    <div className="grid gap-6 rounded-[20px] border border-white/[0.08] bg-black/25 p-5 backdrop-blur sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <p className="flex items-center gap-2 text-lg tracking-tight"><Megaphone className="h-5 w-5 text-accent" /> Les chiffres de ta campagne</p>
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
        <div className={cn("rounded-card border p-5", good === null ? "border-white/[0.08] bg-white/[0.03]" : good ? "border-accent/30 bg-accent/[0.07]" : "border-bad/30 bg-bad/5")}>
          <p className="text-sm text-fg-muted">ROAS</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{ready ? fr(roas) : "—"}</p>
          <p className="mt-2 text-[14px] text-fg-muted">
            {!ready
              ? "Entre tes ventes et ton budget publicitaire."
              : good === null
                ? `Chaque euro de publicité a rapporté ${eur(roas)} de ventes. Ajoute ta marge et tes commandes pour savoir si c'est rentable.`
                : good
                  ? `Rentable : ton ROAS dépasse le minimum de ${fr(minRoas)} calculé avec ta marge.`
                  : `Pas rentable : il faudrait un ROAS d'au moins ${fr(minRoas)} avec cette marge.`}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {results.map((r, i) => (
            <div key={r.label} className={cn("rounded-card border border-white/[0.08] bg-white/[0.03] p-4", i === results.length - 1 && "sm:col-span-2")}>
              <p className="text-[13px] text-fg-muted">{r.label}</p>
              <p className={cn("mt-1 text-xl font-semibold tracking-tight", r.label === "Bénéfice après publicité" && profit !== null && profit < 0 && "text-bad")}>{r.value}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-fg-faint">{r.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
