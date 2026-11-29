"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Eye, Search, Video } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

export type TierKey = "S" | "A" | "B" | "C";
export type BoardItem = {
  id: string; name: string; tier: TierKey; why: string;
  // Fiche du produit (si elle existe) : à qui / pourquoi ça se vend, la vidéo à faire, ce qu'il faut vérifier.
  audience?: string; video?: string; watch?: string; href?: string;
  examples?: { name: string; href?: string }[];
  create?: string; // espace client : lien pour créer sa boutique avec ce produit
};

export const TIERS: Record<TierKey, { color: string; label: string; short: string }> = {
  S: { color: "#ff5c7a", label: "À lancer en priorité", short: "Fonce" },
  A: { color: "#ffa94d", label: "Très bon choix", short: "Très bon" },
  B: { color: "#ffe066", label: "Possible, avec un bon angle", short: "Possible" },
  C: { color: "#8ce99a", label: "À éviter pour l'instant", short: "Plus tard" },
};
const ORDER: TierKey[] = ["S", "A", "B", "C"];

// Tier list interactive : un clic sur un produit ouvre sa fiche (pourquoi, à qui, quelle vidéo, quoi vérifier).
// Toutes les fiches restent dans la page (repliées) pour Google.
export function TierBoard({ items }: { items: BoardItem[] }) {
  const [filter, setFilter] = useState<TierKey | "all">("all");
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const shown = filter === "all" ? items : items.filter((i) => i.tier === filter);
  const pick = (id: string) => {
    setOpen(id);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  return (
    <div>
      {/* Légende : ce que veut dire chaque lettre. */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ORDER.map((t) => (
          <button key={t} type="button" onClick={() => setFilter(filter === t ? "all" : t)} aria-pressed={filter === t}
            className={cn("flex items-center gap-2.5 rounded-[14px] border p-2.5 text-left transition", filter === t ? "border-white/50 bg-white/[0.08]" : "border-white/10 bg-white/[0.03] hover:border-white/25")}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-lg font-black text-black" style={{ background: TIERS[t].color }}>{t}</span>
            <span className="min-w-0 leading-tight"><span className="block text-[13.5px] font-semibold">{TIERS[t].short}</span><span className="block text-[11.5px] text-fg-muted">{items.filter((i) => i.tier === t).length} · {TIERS[t].label}</span></span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-fg-faint">Touche une lettre pour ne voir que ce niveau, puis un produit pour ouvrir sa fiche.</p>

      {/* La tier list en un coup d'œil. */}
      <div className="mt-4 overflow-hidden rounded-[18px] border border-white/10">
        {ORDER.filter((t) => filter === "all" || filter === t).map((t) => {
          const row = items.filter((i) => i.tier === t);
          if (!row.length) return null;
          return (
            <div key={t} className="flex border-b border-white/10 last:border-b-0">
              <div className="grid w-14 shrink-0 place-items-center text-2xl font-black text-black sm:w-20" style={{ background: TIERS[t].color }}>{t}</div>
              <div className="flex flex-1 flex-wrap gap-2 bg-white/[0.03] p-3">
                {row.map((i) => (
                  <button key={i.id} type="button" onClick={() => pick(i.id)}
                    className={cn("rounded-full border px-3 py-1.5 text-[13px] transition", open === i.id ? "border-white bg-white text-black" : "border-white/15 bg-black/20 hover:border-white/40")}>{i.name}</button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Les fiches, dans l'ordre du classement. */}
      <div className="mt-8 space-y-3">
        {shown.map((i, n) => {
          const isOpen = open === i.id;
          return (
            <div key={i.id} id={i.id} className={cn("surface scroll-mt-24 overflow-hidden rounded-card transition", isOpen && "ring-1 ring-white/25")}>
              <button type="button" onClick={() => setOpen(isOpen ? null : i.id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-4 text-left sm:p-5">
                <span className="w-6 shrink-0 text-right text-sm tabular-nums text-fg-faint">{n + 1}</span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-lg font-black text-black" style={{ background: TIERS[i.tier].color }}>{i.tier}</span>
                <span className="min-w-0 flex-1"><span className="block text-[16.5px] font-semibold">{i.name}</span><span className="block truncate text-[13px] text-fg-muted">{i.why}</span></span>
                <ChevronDown className={cn("h-5 w-5 shrink-0 text-fg-faint transition-transform", isOpen && "rotate-180")} />
              </button>
              <div className={cn("grid gap-3 px-4 pb-5 sm:grid-cols-2 sm:px-5", !isOpen && "hidden")}>
                <Block icon={Check} title={`Pourquoi ${i.tier}`} text={i.why} />
                {i.audience && <Block icon={Search} title="À qui et pourquoi ça se vend" text={i.audience} />}
                {i.video && <Block icon={Video} title="La vidéo à faire" text={i.video} />}
                {i.watch && <Block icon={Eye} title="À vérifier avant de vendre" text={i.watch} />}
                {i.examples && (
                  <div className="rounded-[14px] bg-white/[0.04] p-3.5 sm:col-span-2">
                    <p className="text-[12.5px] font-semibold uppercase tracking-wide text-fg-faint">Produits à mettre dans la boutique</p>
                    <p className="mt-2 flex flex-wrap gap-1.5">{i.examples.map((e) => e.href ? <Link key={e.name} href={e.href} className="rounded-full border border-white/15 px-3 py-1 text-xs hover:border-white/40 hover:text-accent">{e.name} →</Link> : <span key={e.name} className="rounded-full border border-white/10 px-3 py-1 text-xs text-fg-muted">{e.name}</span>)}</p>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  {i.create && <Link href={i.create} className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] px-4 py-2.5 text-sm font-semibold text-white">Créer ma boutique avec ce produit <ArrowRight className="h-4 w-4" /></Link>}
                  {i.href && <Link href={i.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">Le guide complet pour le vendre <ArrowRight className="h-4 w-4" /></Link>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Block({ icon: Icon, title, text }: { icon: React.ComponentType<{ className?: string }>; title: string; text: string }) {
  return (
    <div className="rounded-[14px] bg-white/[0.04] p-3.5">
      <p className="flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-wide text-fg-faint"><Icon className="h-3.5 w-3.5 text-accent" /> {title}</p>
      <p className="mt-1.5 text-[14.5px] leading-relaxed">{text}</p>
    </div>
  );
}
