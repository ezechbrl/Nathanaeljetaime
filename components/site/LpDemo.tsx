"use client";

import { Check, Link2, PenLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { cn } from "@/lib/cn";

// Démo de l'accueil : deux vrais enregistrements de l'app. Les deux onglets sont sous la vidéo, une ligne verte avance dessous pendant
// la lecture (environ 12 s par démo), une liste se coche au fil de la vidéo, puis on passe à l'autre démo.
const DEMOS = [
  { id: "start", label: "Décrire", icon: PenLine, title: "Une phrase, une boutique", steps: ["Tu décris ton idée en une phrase", "L'IA écrit les textes et crée les photos", "Ta boutique est prête", "Tu modifies tout en parlant à l'IA"] },
  { id: "link", label: "Coller un lien", icon: Link2, title: "Un lien AliExpress, une boutique", steps: ["Tu colles le lien de ton produit", "L'IA lit le produit et ses avis", "Ta boutique est prête", "Tu la publies sur Shopify"] },
] as const;
const SECONDS = 12;

export function LpDemo() {
  // L'image de la démo est le plus grand élément du haut de l'accueil : chargée en premier, en WebP (plus légère que le JPEG).
  preload("/videos/demo-start-end.webp", { as: "image", fetchPriority: "high" });
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  const ref = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  // La vidéo (plus d'1 Mo) ne se charge qu'en approchant de la démo : sur téléphone, le haut de l'accueil s'affiche
  // et répond plus vite, et ceux qui repartent tout de suite ne la téléchargent pas.
  const [near, setNear] = useState(false);
  const d = DEMOS[i];

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "0px 0px -100px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Lecture automatique (sans son) dès que la démo est proche de l'écran, sans rien toucher ; on enchaîne les deux démos.
  useEffect(() => {
    const v = ref.current;
    if (!v || !near) return;
    v.muted = true;
    setP(0);
    const speed = () => { if (v.duration) v.playbackRate = Math.max(1, Math.min(2.5, v.duration / SECONDS)); };
    const start = () => { speed(); v.play().catch(() => {}); };
    v.addEventListener("loadedmetadata", start);
    start();
    return () => v.removeEventListener("loadedmetadata", start);
  }, [i, near]);

  const step = Math.min(d.steps.length - 1, Math.floor(p * d.steps.length));
  return (
    <div ref={box} className="mx-auto w-full max-w-[1000px]">
      <div className="overflow-hidden rounded-[24px] border border-[#3dff9a]/25 bg-[#0b1512] p-1.5 shadow-[0_40px_120px_-40px_rgb(20_184_134/0.55)]">
        <video
          key={d.id}
          ref={ref}
          muted
          playsInline
          preload={near ? "auto" : "none"}
          poster={`/videos/demo-${d.id}-end.webp`}
          onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) setP(v.currentTime / v.duration); }}
          onEnded={() => setI((k) => (k + 1) % DEMOS.length)}
          className="block aspect-video w-full rounded-[18px] bg-black object-cover"
          aria-label={`Démonstration : ${d.title}`}
        >
          <source src={`/videos/demo-${d.id}.mp4`} type="video/mp4" />
          <source src={`/videos/demo-${d.id}.webm`} type="video/webm" />
        </video>
        {/* Ce qui se passe dans la vidéo, coché au fur et à mesure. */}
        <ul className="grid gap-2.5 px-4 pb-4 pt-5 sm:grid-cols-2 sm:px-6">
          {d.steps.map((t, k) => {
            const done = k < step || p > 0.97; const now = k === step && !done;
            return (
              <li key={t} className={cn("flex items-center gap-3 text-[15px] transition-colors sm:text-[16px]", done ? "text-white/60" : now ? "text-white" : "text-white/35")}>
                <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-all", done ? "border-[#3dff9a] bg-[#3dff9a] text-black" : now ? "border-[#3dff9a] shadow-[0_0_10px_#3dff9a]" : "border-white/25")}>{done && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}</span>
                {t}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mx-auto mt-6 w-full max-w-[560px]">
        <div role="tablist" aria-label="Démonstrations" className="grid grid-cols-2 gap-3">
          {DEMOS.map((x, k) => {
            const on = k === i; const I = x.icon;
            return (
              <button key={x.id} type="button" role="tab" aria-selected={on} onClick={() => setI(k)} className={cn("inline-flex items-center justify-center gap-2.5 rounded-full border px-5 py-3.5 text-[15px] font-semibold transition-colors sm:py-4 sm:text-[17px]", on ? "border-[#3dff9a]/60 bg-[#3dff9a]/15 text-white shadow-[0_0_24px_-8px_#3dff9a]" : "border-white/15 bg-black/25 text-fg-muted hover:text-white")}>
                <I className="h-5 w-5" />{x.label}
              </button>
            );
          })}
        </div>
        {/* Ligne vert électrique sous les deux onglets : elle avance avec la démo (comme avant). */}
        <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-[#3dff9a] shadow-[0_0_12px_#3dff9a] transition-[width] duration-200 ease-linear" style={{ width: `${p * 100}%` }} />
        </div>
      </div>
      <p className="mt-4 text-center text-[13px] text-fg-faint">Vrai enregistrement de l'app, accéléré.</p>
    </div>
  );
}
