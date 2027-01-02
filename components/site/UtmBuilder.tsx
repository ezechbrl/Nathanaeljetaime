"use client";

import { Check, Copy, Link2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

// Générateur de lien UTM (outil gratuit) : assemble l'adresse suivie à partir de la page et des paramètres.
// Tout se passe dans le navigateur, rien n'est envoyé ni enregistré.
type Key = "url" | "source" | "medium" | "campaign" | "content";

const FIELDS: { key: Key; label: string; hint: string; chips?: string[] }[] = [
  { key: "url", label: "Adresse de la page", hint: "La page exacte où le lien doit mener, par exemple une fiche produit." },
  { key: "source", label: "Source (utm_source)", hint: "D'où vient le visiteur.", chips: ["instagram", "tiktok", "newsletter", "facebook", "pinterest", "colis"] },
  { key: "medium", label: "Support (utm_medium)", hint: "Le type de lien.", chips: ["bio", "story", "email", "qr-code", "social", "cpc"] },
  { key: "campaign", label: "Campagne (utm_campaign)", hint: "Le nom de ton opération, toujours écrit de la même façon." },
  { key: "content", label: "Contenu (utm_content)", hint: "Facultatif : pour distinguer deux liens d'une même campagne, comme deux visuels." },
];

// Exemple à remplacer (example.com est un domaine réservé aux exemples).
const EXAMPLE: Record<Key, string> = { url: "https://www.example.com/products/bougie-vanille", source: "instagram", medium: "bio", campaign: "soldes-hiver-2027", content: "" };

// Minuscules, sans accents ni espaces : « Soldes Hiver » devient « soldes-hiver ».
const clean = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");

function build(v: Record<Key, string>): { link?: string; error?: string; missing: string[] } {
  const raw = v.url.trim();
  if (!raw) return { error: "Colle l'adresse de la page à partager.", missing: [] };
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { error: "Cette adresse ne semble pas valide : vérifie-la.", missing: [] };
  }
  if (!u.hostname.includes(".")) return { error: "Cette adresse ne semble pas valide : vérifie-la.", missing: [] };
  const params: [string, string][] = [["utm_source", clean(v.source)], ["utm_medium", clean(v.medium)], ["utm_campaign", clean(v.campaign)], ["utm_content", clean(v.content)]];
  for (const [k, val] of params) {
    if (val) u.searchParams.set(k, val);
    else u.searchParams.delete(k);
  }
  return { link: u.toString(), missing: params.slice(0, 3).filter(([, val]) => !val).map(([k]) => k) };
}

export function UtmBuilder() {
  const [v, setV] = useState<Record<Key, string>>(EXAMPLE);
  const [copied, setCopied] = useState(false);
  const res = build(v);

  const copy = async () => {
    if (!res.link) return;
    try {
      await navigator.clipboard.writeText(res.link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid gap-6 rounded-[20px] border border-white/[0.08] bg-black/25 p-5 backdrop-blur sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <p className="flex items-center gap-2 text-lg tracking-tight"><Link2 className="h-5 w-5 text-accent" /> Ton lien à suivre</p>
        {FIELDS.map((f) => (
          <label key={f.key} className="block text-sm">
            {f.label}
            <input inputMode={f.key === "url" ? "url" : "text"} autoComplete="off" spellCheck={false} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} className="field mt-1.5" />
            <span className="mt-1 block text-[12.5px] text-fg-faint">{f.hint}</span>
            {f.chips && (
              <span className="mt-2 flex flex-wrap gap-1.5">
                {f.chips.map((c) => (
                  <button key={c} type="button" onClick={() => setV({ ...v, [f.key]: c })} className={cn("rounded-full border px-2.5 py-1 text-[12.5px] transition-colors", clean(v[f.key]) === c ? "border-accent/60 bg-accent/10 text-fg" : "border-white/15 text-fg-muted hover:border-white/40 hover:text-fg")}>
                    {c}
                  </button>
                ))}
              </span>
            )}
          </label>
        ))}
        <button type="button" onClick={() => setV(EXAMPLE)} className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
          <RotateCcw className="h-3.5 w-3.5" /> Remettre l&apos;exemple
        </button>
      </form>

      <div aria-live="polite" className="min-w-0 space-y-3">
        <div className={cn("rounded-card border p-5", res.link ? "border-accent/30 bg-accent/[0.07]" : "border-white/[0.08] bg-white/[0.03]")}>
          <p className="text-sm text-fg-muted">Ton lien suivi</p>
          {res.link ? (
            <>
              <p className="mt-2 break-all font-mono text-[14px] leading-relaxed text-fg">{res.link}</p>
              <button type="button" onClick={copy} className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] px-4 text-sm font-semibold text-white glow-hover">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Lien copié" : "Copier le lien"}
              </button>
            </>
          ) : (
            <p className="mt-2 text-[14px] text-fg-muted">{res.error}</p>
          )}
          {res.link && res.missing.length > 0 && <p className="mt-3 text-[13px] text-[#fbbf24]">Il manque {res.missing.join(", ")} : ajoute-le pour que tes statistiques classent bien ces visites.</p>}
        </div>
        <div className="rounded-card border border-white/[0.08] bg-white/[0.03] p-4">
          <p className="text-[13px] text-fg-muted">Ce que contient le lien</p>
          <dl className="mt-2 space-y-1.5 text-[13.5px]">
            {(["source", "medium", "campaign", "content"] as const).map((k) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="font-mono text-fg-faint">utm_{k}</dt>
                <dd className="truncate text-right text-fg">{clean(v[k]) || "—"}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[12.5px] leading-snug text-fg-faint">Les accents, majuscules et espaces sont retirés automatiquement, pour que chaque source apparaisse sur une seule ligne dans tes statistiques.</p>
        </div>
      </div>
    </div>
  );
}
