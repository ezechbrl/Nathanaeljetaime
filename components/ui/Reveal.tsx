"use client";

import { Children, isValidElement, useEffect, useLayoutEffect, useRef } from "react";

// Fait apparaître son contenu (fondu + légère montée + net) quand il entre dans l'écran.
// Le style est dans app/globals.css ([data-reveal] et [data-words]).
// Sans latence : tout est rendu visible (« auto », animation CSS jouée dès le premier affichage, sans attendre
// le JavaScript). Seuls les blocs encore sous l'écran sont masqués, puis révélés quand on y arrive.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const MAX_DELAY = 150; // ms : un délai plus long donne une impression de lenteur
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  as?: "div" | "section" | "li" | "span" | "p" | "h1" | "h2" | "h3";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  // Titres : les mots montent un par un (comme dans les boutiques). Ils sont découpés dès le rendu serveur,
  // donc l'animation part au premier affichage, sans attendre le JavaScript, et ne se rejoue pas ensuite.
  const words = Tag === "h1" || Tag === "h2";
  const base = Math.min(delay, MAX_DELAY);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (words) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return; // déjà à l'écran : l'animation CSS suffit
      el.dataset.words = ""; // titre plus bas : il attend qu'on arrive dessus
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.words = "in"; io.disconnect(); } }, { rootMargin: "0px 0px 6% 0px", threshold: 0 });
      io.observe(el);
      return () => io.disconnect();
    }
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return; // déjà à l'écran : rien à attendre
    el.dataset.reveal = "";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.reveal = "in";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      // @ts-expect-error ref générique selon la balise
      ref={ref}
      {...(words ? { "data-words": "auto" } : { "data-reveal": "auto" })}
      className={className}
      style={{ "--reveal-delay": `${base}ms` } as React.CSSProperties}
    >
      {words ? splitWords(children, base) : children}
    </Tag>
  );
}

// Découpe le titre en mots (les mots mis en avant restent d'un seul bloc) pour les faire monter un par un.
// Rendu identique côté serveur et navigateur. « , » ou « ? » collés à un mot mis en avant restent avec lui.
function splitWords(children: React.ReactNode, base: number): React.ReactNode[] {
  type Word = { word: React.ReactNode[] };
  const items: (Word | { space: string } | { raw: React.ReactNode })[] = [];
  let last: Word | null = null;
  Children.toArray(children).forEach((n) => {
    if (typeof n === "string" || typeof n === "number") {
      String(n).split(/(\s+)/).forEach((p, k) => {
        if (!p) return;
        if (/^\s+$/.test(p)) { items.push({ space: p }); last = null; return; }
        if (k === 0 && last) { last.word.push(p); return; } // collé au mot d'avant
        last = { word: [p] };
        items.push(last);
      });
    } else if (isValidElement(n) && n.type !== "br") {
      last = { word: [n] };
      items.push(last);
    } else {
      items.push({ raw: n });
      last = null;
    }
  });
  let i = 0;
  return items.map((it, k) =>
    "space" in it ? it.space : "raw" in it ? it.raw : (
      <span key={k} className="rw">
        <span style={{ "--wd": `${base + Math.min(i++, 12) * 45}ms` } as React.CSSProperties}>{it.word}</span>
      </span>
    ),
  );
}

// Titre qui apparaît mot par mot.
export function RevealWords({ text, className, delay = 0, step = 60 }: { text: string; className?: string; delay?: number; step?: number }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <Reveal key={i} as="span" delay={delay + i * step} className="inline-block whitespace-pre">
          {w + (i < text.split(" ").length - 1 ? " " : "")}
        </Reveal>
      ))}
    </span>
  );
}
