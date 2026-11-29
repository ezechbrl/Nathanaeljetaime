"use client";

import { useState } from "react";
import { ChristmasCountdown } from "@/components/site/ChristmasCountdown";
import { TierBoard } from "@/components/site/TierBoard";
import { boardItems } from "@/lib/content/ranking-board";
import { APP_RANKINGS } from "@/lib/content/app-rankings";
import { ALL_RANKINGS as PUBLIC_RANKINGS } from "@/lib/content/rankings";

// Connecté : les niches de Noël (réservées à l'espace client) d'abord, puis toutes les tier lists du site.
const ALL_RANKINGS = [PUBLIC_RANKINGS[0], ...APP_RANKINGS, ...PUBLIC_RANKINGS.slice(1)];

// Espace client : toutes les tier lists, interactives. Un produit → sa fiche (pourquoi, à qui, vidéo, à vérifier)
// et un bouton pour créer sa boutique avec ce produit (le quiz garde l'idée et saute les questions de produit).
const short = (h1: string) => h1.replace(/ \(tier list.*\)$/, "").replace(/^Les meilleur(e)?s /, "").replace(/^./, (c) => c.toUpperCase());

export default function IdeasPage() {
  const [slug, setSlug] = useState(ALL_RANKINGS[0].slug);
  const r = ALL_RANKINGS.find((x) => x.slug === slug)!;
  return (
    <div className="relative mx-auto max-w-[1000px] px-5 pb-20 pt-8 sm:px-8">
      <div aria-hidden className="pointer-events-none absolute -left-20 -top-10 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgb(61_255_154/0.10),transparent)]" />
      <h1 className="relative text-[clamp(1.7rem,1.2rem+1.6vw,2.4rem)] font-semibold tracking-[-0.03em]">Idées de <span className="serif-accent accent-line">produits</span></h1>
      <p className="relative mt-1 text-fg-muted">Nos classements S, A, B, C. Touche un produit pour voir pourquoi il est bien classé, à qui le vendre et quelle vidéo faire, puis crée ta boutique en un clic.</p>

      <div className="relative mt-5 flex gap-2 overflow-x-auto pb-2">
        {ALL_RANKINGS.map((x) => (
          <button key={x.slug} type="button" onClick={() => setSlug(x.slug)} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition ${x.slug === slug ? "border-[#3dff9a] bg-[#3dff9a]/10 font-semibold text-white" : "border-white/15 text-fg-muted hover:text-white"}`}>
            {x.slug.includes("noel") ? "🎄 " : ""}{x.slug.startsWith("noel-") ? x.title.replace("Noël : ", "") : short(x.h1)}
          </button>
        ))}
      </div>

      <h2 className="mt-6 text-xl font-semibold">{r.h1}</h2>
      <p className="mt-1 text-sm text-fg-muted">{r.intro}</p>
      {r.slug.includes("noel") && <div className="mt-5"><ChristmasCountdown /></div>}
      <div className="mt-6"><TierBoard key={r.slug} items={boardItems(r, true)} /></div>
      {r.note && <p className="mt-6 rounded-[16px] border border-[#ffa94d]/40 bg-[#ffa94d]/10 p-4 text-[15px]"><b>Important :</b> {r.note}</p>}
    </div>
  );
}
