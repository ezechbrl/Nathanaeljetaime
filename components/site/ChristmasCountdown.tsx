"use client";

import { useEffect, useState } from "react";

// Jours restants avant Noël, calculés chez le visiteur (la page est générée à l'avance).
export function ChristmasCountdown() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const now = new Date();
    let xmas = new Date(now.getFullYear(), 11, 25);
    if (now > new Date(now.getFullYear(), 11, 26)) xmas = new Date(now.getFullYear() + 1, 11, 25);
    setDays(Math.max(0, Math.ceil((xmas.getTime() - now.getTime()) / 86_400_000)));
  }, []);
  if (days === null) return null;
  return (
    <div className="flex items-center gap-4 rounded-[18px] border border-[#ff5c7a]/30 bg-[#ff5c7a]/[0.08] p-4">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[14px] bg-[#ff5c7a] text-2xl font-black text-black tabular-nums">{days}</span>
      <p className="text-[15px] leading-snug"><b>{days > 1 ? `jours avant Noël.` : days === 1 ? "jour avant Noël." : "C'est Noël !"}</b> Pense au délai de livraison : ta date limite de commande doit tomber plusieurs jours avant le 25 décembre.</p>
    </div>
  );
}
