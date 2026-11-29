"use client";

import { Children, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// Fait apparaître ses éléments un par un (comme des messages qui arrivent) quand le bloc arrive à l'écran.
export function Sequence({ children, every = 900, className }: { children: React.ReactNode; every?: number; className?: string }) {
  const items = Children.toArray(children);
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(items.length); return; }
    let t: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || t) return;
      setShown(1);
      t = setInterval(() => setShown((n) => { if (n + 1 >= items.length && t) clearInterval(t); return Math.min(n + 1, items.length); }), every);
      io.disconnect();
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); if (t) clearInterval(t); };
  }, [items.length, every]);
  return (
    <div ref={ref} className={className}>
      {items.map((c, i) => (
        <div key={i} className={cn("transition-all duration-500 ease-out", i < shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0")}>{c}</div>
      ))}
    </div>
  );
}
