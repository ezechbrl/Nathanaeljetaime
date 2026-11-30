"use client";

import { Check, Link2, PenLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { LogoMark } from "@/components/ui/Logo";

// Démo de l'accueil : deux vrais enregistrements de l'app. Une ligne verte traverse les deux onglets pendant
// la lecture (environ 12 s par démo), une liste se coche au fil de la vidéo, puis on passe à l'autre démo.
const DEMOS = [
  { id: "start", label: "Décrire", icon: PenLine, title: "Une phrase, une boutique", steps: ["Tu décris ton idée en une phrase", "L'IA écrit les textes et crée les photos", "Ta boutique est prête", "Tu modifies tout en parlant à l'IA"] },
  { id: "link", label: "Coller un lien", icon: Link2, title: "Un lien AliExpress, une boutique", steps: ["Tu colles le lien de ton produit", "L'IA lit le produit et ses avis", "Ta boutique est prête", "Tu la publies sur Shopify"] },
] as const;
const SECONDS = 12;

export function LpDemo() {
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  const ref = useRef<HTMLVideoElement>(null);
  const d = DEMOS[i];

  // Lecture automatique dès l'arrivée sur la page (sans son), sans rien toucher ; on enchaîne les deux démos.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    setP(0);
    const speed = () => { if (v.duration) v.playbackRate = Math.max(1, Math.min(2.5, v.duration / SECONDS)); };
    const start = () => { speed(); v.play().catch(() => {}); };
    v.addEventListener("loadedmetadata", start);
    start();
    return () => v.removeEventListener("loadedmetadata", start);
  }, [i]);

  const step = Math.min(d.steps.length - 1, Math.floor(p * d.steps.length));
  const phase = p > 0.25 && p < 0.6 ? "make" : p >= 0.72 ? "done" : null;
  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <div className="mx-auto mb-4 w-full max-w-[440px]">
        <div role="tablist" aria-label="Démonstrations" className="grid grid-cols-2 gap-2">
          {DEMOS.map((x, k) => {
            const on = k === i; const I = x.icon;
            return (
              <button key={x.id} type="button" role="tab" aria-selected={on} onClick={() => setI(k)} className={cn("inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-[14px] font-semibold transition-colors", on ? "border-[#3dff9a]/50 bg-[#3dff9a]/10 text-white" : "border-white/10 bg-black/20 text-fg-muted hover:text-white")}>
                <I className="h-4 w-4" />{x.label}
              </button>
            );
          })}
        </div>
        {/* Ligne vert électrique sous les deux onglets : elle avance avec la démo. */}
        <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-[#3dff9a] shadow-[0_0_12px_#3dff9a] transition-[width] duration-200 ease-linear" style={{ width: `${p * 100}%` }} />
        </div>
      </div>
      <div className="overflow-hidden rounded-[24px] border border-[#3dff9a]/25 bg-[#0b1512] p-1.5 shadow-[0_40px_120px_-40px_rgb(20_184_134/0.55)]">
        <div className="relative">
        <video
          key={d.id}
          ref={ref}
          muted
          autoPlay
          playsInline
          preload="auto"
          poster={`/videos/demo-${d.id}-end.jpg`}
          onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) setP(v.currentTime / v.duration); }}
          onEnded={() => setI((k) => (k + 1) % DEMOS.length)}
          className="block aspect-video w-full rounded-[18px] bg-black object-cover"
          aria-label={`Démonstration : ${d.title}`}
        >
          <source src={`/videos/demo-${d.id}.mp4`} type="video/mp4" />
          <source src={`/videos/demo-${d.id}.webm`} type="video/webm" />
        </video>
        {/* « vigenia.com » en grand : pendant la création, puis sur la boutique terminée. */}
        {(phase === "make" || phase === "done") && (
          <div key={phase} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[8%] flex justify-center [animation:rise_.5s_cubic-bezier(.2,.8,.2,1)_both]">
            <span className="flex items-center gap-2.5 rounded-full border border-[#3dff9a]/40 bg-black/75 py-2 pl-2 pr-5 shadow-[0_10px_40px_-10px_rgb(61_255_154/0.7)] backdrop-blur-md sm:gap-3 sm:py-2.5 sm:pl-2.5 sm:pr-6">
              <LogoMark className="h-8 w-8 sm:h-11 sm:w-11" />
              <span className="text-left leading-tight">
                <span className="block text-[20px] font-bold tracking-[-0.02em] text-white sm:text-[30px]">vigenia<span className="text-[#3dff9a]">.com</span></span>
                <span className="block text-[11px] text-white/70 sm:text-[13px]">{phase === "make" ? "crée ta boutique en direct…" : "ta boutique est prête ✓"}</span>
              </span>
            </span>
          </div>
        )}
      </div>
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
      <p className="mt-3 text-center text-[13px] text-fg-faint">Vrai enregistrement de l'app, accéléré.</p>
    </div>
  );
}
