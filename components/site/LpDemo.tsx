"use client";

import { Link2, PenLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// Démo de l'accueil : deux vrais enregistrements de l'app (accélérés). Les onglets sont collés à la vidéo,
// une barre avance pendant la lecture, et à la fin on passe tout seul à l'autre démo.
const DEMOS = [
  { id: "start", label: "Décrire", icon: PenLine, title: "Une phrase, une boutique" },
  { id: "link", label: "Coller un lien", icon: Link2, title: "Un lien AliExpress, une boutique" },
] as const;

export function LpDemo() {
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  const ref = useRef<HTMLVideoElement>(null);
  const seen = useRef(false);
  const d = DEMOS[i];

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    setP(0);
    if (seen.current) v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.current = true; v.play().catch(() => {}); } else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [i]);

  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <div role="tablist" aria-label="Démonstrations" className="mx-auto mb-3 grid w-full max-w-[420px] grid-cols-2 gap-2">
        {DEMOS.map((x, k) => {
          const on = k === i; const I = x.icon;
          return (
            <button key={x.id} type="button" role="tab" aria-selected={on} onClick={() => setI(k)} className={cn("relative overflow-hidden rounded-full border px-4 py-2.5 text-[14px] font-semibold transition-colors", on ? "border-[#3dff9a]/50 bg-[#3dff9a]/10 text-white" : "border-white/10 bg-black/20 text-fg-muted hover:text-white")}>
              <span className="relative z-10 inline-flex items-center gap-2"><I className="h-4 w-4" />{x.label}</span>
              {/* Barre de progression de la démo en cours. */}
              {on && <span aria-hidden className="absolute bottom-0 left-0 h-[3px] bg-[#3dff9a] transition-[width] duration-200 ease-linear" style={{ width: `${p * 100}%` }} />}
            </button>
          );
        })}
      </div>
      <div className="overflow-hidden rounded-[22px] border border-[#3dff9a]/20 bg-[#0b1512] p-1.5 shadow-[0_40px_120px_-40px_rgb(20_184_134/0.55)]">
        <video
          key={d.id}
          ref={ref}
          muted
          playsInline
          preload="metadata"
          poster={`/videos/demo-${d.id}-end.jpg`}
          onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) setP(v.currentTime / v.duration); }}
          onEnded={() => setI((k) => (k + 1) % DEMOS.length)}
          className="block aspect-video w-full rounded-[16px] bg-black object-cover"
          aria-label={`Démonstration : ${d.title}`}
        >
          <source src={`/videos/demo-${d.id}.mp4`} type="video/mp4" />
          <source src={`/videos/demo-${d.id}.webm`} type="video/webm" />
        </video>
      </div>
      <p className="mt-3 text-center text-[13px] text-fg-faint">Vrai enregistrement de l'app, accéléré.</p>
    </div>
  );
}
