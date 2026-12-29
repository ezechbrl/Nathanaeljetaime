"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

// Bouton « Copier » pour un texte prêt à reprendre (kit presse).
export function CopyButton({ text, label = "Copier" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  function copy() {
    navigator.clipboard?.writeText(text).then(() => { setDone(true); window.setTimeout(() => setDone(false), 1600); }).catch(() => {});
  }
  return (
    <button type="button" onClick={copy} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors", done ? "border-accent/50 bg-accent/15 text-accent" : "border-white/10 text-fg-muted hover:border-accent/40 hover:text-fg")}>
      {done ? <><Check className="h-3.5 w-3.5" /> Copié</> : <><Copy className="h-3.5 w-3.5" /> {label}</>}
    </button>
  );
}
