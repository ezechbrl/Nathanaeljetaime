"use client";

import { useEffect, useRef } from "react";

// Téléphone : une vraie démo verticale (lien collé → boutique Pulpe créée), qui se lance toute seule quand on la voit.
// L'image d'attente montre déjà la boutique finie, pour ne jamais afficher un cadre vide.
export function PhoneDemo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <figure className="mx-auto max-w-[340px]">
      <div className="overflow-hidden rounded-[28px] border border-white/15 bg-black shadow-[0_30px_80px_-30px_rgb(20_184_134/0.55)]">
        <video ref={ref} src="/videos/lp-phone.mp4" poster="/videos/lp-phone.jpg" muted loop playsInline preload="metadata" aria-label="Démonstration : un lien produit devient une boutique complète" className="block aspect-[9/16] w-full object-cover" />
      </div>
      <figcaption className="mt-3 text-center text-[13px] text-fg-muted">Vraie boutique créée avec Vigenia à partir d'un lien (accélérée).</figcaption>
    </figure>
  );
}
