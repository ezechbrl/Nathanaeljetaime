"use client";

import { BadgePercent, RotateCcw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { eur, fr, num, pct } from "@/lib/calc-format";

// Calculateur de remise (outil gratuit) : prix après remise ou pourcentage entre deux prix, marge pendant la promo,
// ventes en plus nécessaires pour gagner autant, remise maximale avant de vendre à perte.
// Tout se calcule dans le navigateur, rien n'est envoyé ni enregistré.
type Mode = "percent" | "euros";
type Key = "price" | "off" | "cost";

// Chiffres d'exemple, à remplacer par les tiens.
const EXAMPLE: Record<Key, string> = { price: "29,90", off: "20", cost: "14,50" };
const EXAMPLE_PROMO = "24,90";

export function DiscountCalculator() {
  const [v, setV] = useState<Record<Key, string>>(EXAMPLE);
  const [mode, setMode] = useState<Mode>("percent");
  const [vat, setVat] = useState(false);
  const price = num(v.price);
  const cost = num(v.cost);
  const raw = num(v.off);
  const k = vat ? 1 / 1.2 : 1; // part du prix qui reste après la TVA
  const valid = price > 0 && (mode === "percent" ? raw < 100 : raw > 0 && raw < price);
  const after = !valid ? 0 : mode === "percent" ? price * (1 - raw / 100) : raw;
  const off = !valid ? 0 : mode === "percent" ? raw : (1 - raw / price) * 100;
  const hasCost = cost > 0;
  const mBefore = price * k - cost;
  const mAfter = after * k - cost;
  const loss = valid && hasCost && mAfter <= 0;
  const extra = valid && hasCost && mBefore > 0 && mAfter > 0 ? (mBefore / mAfter - 1) * 100 : null;
  const maxOff = price > 0 && hasCost && cost < price * k ? (1 - cost / (price * k)) * 100 : null;
  const exVat = vat ? " hors TVA" : "";

  const results: { label: string; value: string; note: string; bad?: boolean }[] = [
    { label: "Marge par vente sans remise", value: price > 0 && hasCost ? eur(mBefore) : "—", note: `prix${exVat} − coût par commande`, bad: price > 0 && hasCost && mBefore < 0 },
    { label: "Marge par vente pendant la promo", value: valid && hasCost ? eur(mAfter) : "—", note: "ce qu'il te reste sur chaque commande", bad: loss },
    { label: "Ventes en plus pour gagner autant", value: extra !== null ? `+${fr(extra, 0)} %` : loss ? "impossible" : "—", note: "pour garder la même marge totale qu'avant la promo" },
    { label: "Remise maximale avant de vendre à perte", value: maxOff !== null ? pct(maxOff) : "—", note: "au-delà, chaque commande te coûte de l'argent" },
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
        <p className="flex items-center gap-2 text-lg tracking-tight"><BadgePercent className="h-5 w-5 text-accent" /> Ta promo</p>
        {field("price", "Prix de vente normal", "€")}
        <div>
          <p className="text-sm">Ta remise</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2" role="group" aria-label="Type de remise">
            {([["percent", "En pourcentage"], ["euros", "En prix promo"]] as const).map(([m, label]) => (
              <button key={m} type="button" aria-pressed={mode === m}
                onClick={() => { if (mode !== m) { setMode(m); setV({ ...v, off: m === "percent" ? EXAMPLE.off : EXAMPLE_PROMO }); } }}
                className={cn("rounded-ctl border px-3 py-2 text-[13.5px] transition-colors", mode === m ? "border-accent/50 bg-accent/15 text-fg" : "border-white/10 bg-white/[0.03] text-fg-muted hover:text-fg")}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {field("off", mode === "percent" ? "Remise" : "Prix pendant la promo", mode === "percent" ? "%" : "€")}
        {field("cost", "Coût par commande", "€", "Produit, emballage, livraison et frais de paiement, sans la publicité.")}
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={vat} onChange={(e) => setVat(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-500" />
          <span>
            Mes prix comprennent la TVA (20 %)
            <span className="mt-0.5 block text-[12.5px] text-fg-faint">La marge se calcule alors sur le prix hors taxe.</span>
          </span>
        </label>
        <button type="button" onClick={() => { setV(EXAMPLE); setMode("percent"); setVat(false); }} className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
          <RotateCcw className="h-3.5 w-3.5" /> Remettre l&apos;exemple
        </button>
      </form>

      <div aria-live="polite" className="min-w-0 space-y-3">
        <div className={cn("rounded-card border p-5", !valid ? "border-white/[0.08] bg-white/[0.03]" : loss ? "border-bad/30 bg-bad/5" : "border-accent/30 bg-accent/[0.07]")}>
          <p className="text-sm text-fg-muted">{mode === "percent" ? "Prix après remise" : "Pourcentage de remise"}</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{!valid ? "—" : mode === "percent" ? eur(after) : pct(off)}</p>
          <p className="mt-2 text-[14px] text-fg-muted">
            {!valid
              ? mode === "percent" ? "Entre ton prix normal et une remise de moins de 100 %." : "Entre un prix promo plus bas que ton prix normal."
              : mode === "percent"
                ? `${eur(price)} barré, ${eur(after)} affiché : ton client économise ${eur(price - after)}.`
                : `De ${eur(price)} à ${eur(after)}, soit ${eur(price - after)} d'économie. Sur ton badge, annonce −${Math.floor(off + 1e-9)} % : arrondir vers le bas évite d'annoncer plus que la vraie remise.`}
            {loss && ` Attention : à ce prix, chaque commande te fait perdre ${eur(-mAfter)}.`}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {results.map((r) => (
            <div key={r.label} className="rounded-card border border-white/[0.08] bg-white/[0.03] p-4">
              <p className="text-[13px] text-fg-muted">{r.label}</p>
              <p className={cn("mt-1 text-xl font-semibold tracking-tight", r.bad && "text-bad")}>{r.value}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-fg-faint">{r.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
