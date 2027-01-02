"use client";

import { RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

// Aperçu Google (outil gratuit) : comment un titre et une méta-description risquent de s'afficher dans les résultats.
// Google coupe selon la largeur en pixels, pas selon un nombre fixe de caractères : on l'estime avec la largeur
// des lettres de la police Arial. C'est une estimation ; rien n'est envoyé ni enregistré.

// Largeur des caractères en Arial, en millièmes de la taille de la police (les lettres accentuées comptent comme leur lettre de base).
const W: Record<string, number> = {
  " ": 278, "!": 278, '"': 355, "'": 191, "’": 222, "(": 333, ")": 333, ",": 278, "-": 333, ".": 278, "/": 278, ":": 278, ";": 278, "?": 556, "@": 1015, "&": 667, "%": 889, "+": 584, "=": 584, "_": 556, "|": 260, "·": 278, "«": 556, "»": 556, "€": 556, "–": 556, "—": 1000, "…": 1000,
  A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
};
const charW = (ch: string) => W[ch] ?? W[ch.normalize("NFD")[0]] ?? 556;
const width = (s: string, px: number) => Math.round((Array.from(s).reduce((n, ch) => n + charW(ch), 0) * px) / 1000);

// Repères courants : titre en 20 px coupé vers 580 px, description en 14 px coupée vers 920 px (ordinateur).
const TITLE_PX = 20, TITLE_MAX = 580, DESC_PX = 14, DESC_MAX = 920;

function cut(s: string, px: number, max: number) {
  if (width(s, px) <= max) return s;
  let out = "";
  for (const ch of Array.from(s)) {
    if (width(`${out}${ch} …`, px) > max) break;
    out += ch;
  }
  return `${out.replace(/\s+\S*$/, "") || out} …`;
}

// Fil d'adresse tel que Google l'affiche : « www.exemple.com › products › bougie ».
function crumbs(raw: string) {
  try {
    const u = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
    const parts = u.pathname.split("/").filter(Boolean).map((p) => decodeURIComponent(p));
    return { host: u.hostname, trail: [u.hostname, ...parts].join(" › ") };
  } catch {
    return { host: "", trail: raw };
  }
}

type Key = "title" | "description" | "url";
const EXAMPLE: Record<Key, string> = {
  title: "Bougie parfumée vanille en cire végétale | Ta Boutique",
  description: "Une bougie à la vanille douce, en cire végétale, pour une ambiance chaleureuse. Livraison suivie et retours sous 14 jours.",
  url: "https://www.example.com/products/bougie-vanille",
};

function Meter({ label, chars, px, max, min, minChars, maxChars, fem }: { label: string; chars: number; px: number; max: number; min: number; minChars: number; maxChars: number; fem?: boolean }) {
  const state = chars === 0 ? "empty" : px > max ? "long" : chars < min ? "short" : "ok";
  const text = state === "empty" ? "À remplir" : state === "long" ? `Trop long${fem ? "ue" : ""} : la fin risque d'être coupée` : state === "short" ? `Un peu court${fem ? "e" : ""} : tu peux préciser` : "Bonne longueur";
  return (
    <div className="rounded-card border border-white/[0.08] bg-white/[0.03] p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[13px] text-fg-muted">{label}</p>
        <p className={cn("text-[12.5px] font-medium", state === "ok" ? "text-accent" : state === "long" ? "text-[#f87171]" : "text-[#fbbf24]")}>{text}</p>
      </div>
      <p className="mt-1 text-xl font-semibold tracking-tight">{chars} caractère{chars > 1 ? "s" : ""}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className={cn("h-full rounded-full", state === "long" ? "bg-[#f87171]" : state === "ok" ? "bg-accent" : "bg-[#fbbf24]")} style={{ width: `${Math.min(100, (px / max) * 100)}%` }} />
      </div>
      <p className="mt-1.5 text-[12.5px] leading-snug text-fg-faint">≈ {px} px sur environ {max} px · repère : {minChars} à {maxChars} caractères</p>
    </div>
  );
}

export function SerpPreview() {
  const [v, setV] = useState<Record<Key, string>>(EXAMPLE);
  const title = v.title.trim(), desc = v.description.trim();
  const tPx = width(title, TITLE_PX), dPx = width(desc, DESC_PX);
  const { host, trail } = crumbs(v.url);
  const site = host.replace(/^www\./, "");

  return (
    <div className="grid gap-6 rounded-[20px] border border-white/[0.08] bg-black/25 p-5 backdrop-blur sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <p className="flex items-center gap-2 text-lg tracking-tight"><Search className="h-5 w-5 text-accent" /> Les textes de ta page</p>
        <label className="block text-sm">
          Titre (balise title)
          <input autoComplete="off" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} className="field mt-1.5" />
        </label>
        <label className="block text-sm">
          Méta-description
          <textarea rows={4} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} className="field mt-1.5 h-auto py-2.5 leading-relaxed" />
        </label>
        <label className="block text-sm">
          Adresse de la page
          <input inputMode="url" autoComplete="off" spellCheck={false} value={v.url} onChange={(e) => setV({ ...v, url: e.target.value })} className="field mt-1.5" />
        </label>
        <button type="button" onClick={() => setV(EXAMPLE)} className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
          <RotateCcw className="h-3.5 w-3.5" /> Remettre l&apos;exemple
        </button>
      </form>

      <div aria-live="polite" className="min-w-0 space-y-3">
        <p className="text-sm text-fg-muted">Aperçu estimé dans les résultats (ordinateur)</p>
        <div className="rounded-card bg-white p-5 text-left" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
          <div className="flex items-center gap-3">
            <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f1f3f4] text-[13px] font-bold text-[#5f6368]">{(site[0] ?? "?").toUpperCase()}</span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] text-[#202124]">{site || "ton-site.fr"}</span>
              <span className="block truncate text-[12px] text-[#4d5156]">{trail || "Adresse de la page"}</span>
            </span>
          </div>
          <p className="mt-2 text-[20px] leading-[1.3] text-[#1a0dab]">{title ? cut(title, TITLE_PX, TITLE_MAX) : "Le titre de ta page"}</p>
          <p className="mt-1 text-[14px] leading-[1.58] text-[#4d5156]">{desc ? cut(desc, DESC_PX, DESC_MAX) : "La méta-description de ta page s'affichera ici."}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Meter label="Titre" chars={Array.from(title).length} px={tPx} max={TITLE_MAX} min={30} minChars={50} maxChars={60} />
          <Meter label="Méta-description" chars={Array.from(desc).length} px={dPx} max={DESC_MAX} min={70} minChars={120} maxChars={160} fem />
        </div>
        <p className="text-[12.5px] leading-snug text-fg-faint">Estimation : Google adapte l&apos;affichage à l&apos;appareil et à la recherche, et peut réécrire un titre ou une description.</p>
      </div>
    </div>
  );
}
