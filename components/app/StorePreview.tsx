"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  ArrowRight, Award, Check, ChevronLeft, ChevronRight, Clock, Droplet, Feather, Flame, Gift, Hand, Heart, Home, Leaf, Lock, Moon,
  Menu, Minus, Plus, RefreshCw, RotateCcw, ShieldCheck, ShoppingBag, Smile, Sparkles, Star, Sun, Truck, X, Zap, type LucideIcon,
} from "lucide-react";
import * as api from "@/lib/api/client";
import { useApi } from "@/lib/api/hooks";
import type { Asset, Store } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { shortReview } from "@/lib/format";
import { sanitizeHtml } from "@/lib/sanitize";
import { deliveryWindow } from "@/lib/store-delivery";
import type { IconName } from "@/lib/store-schema";
import { marqueeFor, marqueeStyle, marqueeTexts, onColor, orderFor } from "@/lib/store-style";
import { PayLogos } from "./PayLogos";

export type PreviewPage = "accueil" | "produit" | "faq" | "a-propos";
const NAV: [PreviewPage, string][] = [["accueil", "Accueil"], ["produit", "Boutique"], ["faq", "FAQ"]];

const SERIF = /serif|fraunces|playfair|cormorant|garamond|bodoni|lora/i;
const ICON: Record<IconName, LucideIcon> = {
  bolt: Zap, leaf: Leaf, heart: Heart, check: Check, shield: ShieldCheck, truck: Truck, star: Star, sparkle: Sparkles, drop: Droplet, sun: Sun,
  clock: Clock, gift: Gift, recycle: RefreshCw, hand: Hand, award: Award, feather: Feather, smile: Smile, home: Home, moon: Moon, flame: Flame,
};
const BENEFIT_ICONS: IconName[] = ["sparkle", "heart", "leaf", "shield", "clock", "star"];
const eur = (v: number) => v.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [0, 2, 4].map((i) => parseInt(h.replace("#", "").padEnd(6, "0").slice(i, i + 2), 16) || 0);
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};

const still = () => typeof window === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches;
// Déclenche une seule fois quand l'élément arrive à l'écran (tout de suite si le mouvement réduit est demandé).
function useSeen<T extends HTMLElement>(threshold = 0.6, anim = true) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(!anim);
  useEffect(() => {
    const el = ref.current;
    if (!el || !anim) return;
    if (still() || !("IntersectionObserver" in window)) { const t = setTimeout(() => setSeen(true), 0); return () => clearTimeout(t); }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, anim]);
  return [ref, seen] as const;
}
// Note qui monte de 0 jusqu'à la vraie note, et étoiles qui apparaissent une à une (comme dans la boutique).
function RatingCount({ value, suffix = "", anim = true }: { value: number; suffix?: string; anim?: boolean }) {
  const [ref, seen] = useSeen<HTMLSpanElement>(0.8, anim);
  const fmt = (v: number) => `${v.toFixed(1).replace(".", ",")}${suffix}`;
  useEffect(() => {
    const node = ref.current?.firstChild;
    if (!anim || !seen || !node || still()) return;
    let raf = 0, t0 = 0;
    const step = (t: number) => { t0 ||= t; const p = Math.min(1, (t - t0) / 1400); node.nodeValue = fmt(value * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); node.nodeValue = fmt(value); };
  }, [seen, value, anim]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{fmt(value)}</span>;
}
function PopStars({ rating, size = 15, anim = true }: { rating: number; size?: number; anim?: boolean }) {
  const [ref, seen] = useSeen<HTMLSpanElement>(0.8, anim);
  return (
    <span ref={ref} className="inline-flex gap-px" aria-label={`${rating}/5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} style={{ width: size, height: size, animation: seen && anim ? `sp-star .5s ${(i - 1) * 0.1}s cubic-bezier(.34,1.56,.64,1) both` : undefined, opacity: seen ? undefined : 0 }} className={rating >= i - 0.5 ? "fill-[#f5b301] text-[#f5b301]" : "fill-current opacity-20"} />)}
    </span>
  );
}
// Date de livraison : jours ouvrés à partir d'aujourd'hui, seulement si la boutique écrit un délai.
function addWorkdays(n: number) { const d = new Date(); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; }
function Eta({ min, max, accent, primary, background, anim = true }: { min: number; max: number; accent: string; primary: string; background: string; anim?: boolean }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.6, anim);
  const [dates, setDates] = useState<{ a: Date; z: Date; today: Date } | null>(null);
  useEffect(() => { const t = setTimeout(() => setDates({ a: addWorkdays(min), z: addWorkdays(max), today: new Date() }), 0); return () => clearTimeout(t); }, [min, max]);
  const long = (d: Date) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const short = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const same = dates ? dates.a.toDateString() === dates.z.toDateString() : false;
  return (
    <div ref={ref} className="mt-5 rounded-[18px] border p-4" style={{ background: mix(background, accent, 0.08), borderColor: `${accent}38`, visibility: dates ? undefined : "hidden" }}>
      <p className="flex items-start gap-2.5 text-[14px]"><Truck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: accent }} />
        {dates && (same ? <span>Commande aujourd&apos;hui, chez toi le <strong>{long(dates.z)}</strong></span> : <span>Commande aujourd&apos;hui, chez toi entre le <strong>{long(dates.a)}</strong> et le <strong>{long(dates.z)}</strong></span>)}
      </p>
      <div className="relative mx-2 mb-2.5 mt-4 h-1 rounded-full" style={{ background: `${primary}1f` }} aria-hidden>
        <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: seen ? "100%" : "0%", background: accent, transition: "width 1.4s cubic-bezier(.65,0,.35,1)" }} />
        {[0, 50, 100].map((l, i) => <span key={l} className="absolute top-1/2 -ml-[7px] -mt-[7px] h-3.5 w-3.5 rounded-full border-[3px]" style={{ left: `${l}%`, background, borderColor: seen ? accent : `${primary}33`, transform: seen ? "scale(1.15)" : undefined, transition: `border-color .3s ${0.15 + i * 0.6}s, transform .3s ${0.15 + i * 0.6}s` }} />)}
      </div>
      {dates && <div className="flex justify-between text-[12px] font-semibold" aria-hidden>
        <span className="grid">Commandé<small className="font-normal opacity-65">{short(dates.today)}</small></span>
        <span className="grid text-center">Expédié</span>
        <span className="grid text-right">Chez toi<small className="font-normal opacity-65">{same ? short(dates.z) : `${short(dates.a)} – ${short(dates.z)}`}</small></span>
      </div>}
    </div>
  );
}
// Envol dans le panier : la photo du produit vole jusqu'à l'icône du panier (ou vers le haut à droite si elle n'est pas à l'écran).
function flyToCart(img: HTMLImageElement | null | undefined, cart: HTMLElement | null, root: HTMLElement | null, btn: HTMLElement): number {
  if (!img || still() || !img.animate) return 0;
  // Photo pas à l'écran (on a défilé jusqu'au bouton) : une vignette part du bouton.
  let a: { left: number; top: number; width: number; height: number } = img.getBoundingClientRect();
  if (!a.width || a.top + a.height < 40 || a.top > innerHeight) { const r = btn.getBoundingClientRect(); a = { left: r.left + r.width / 2 - 45, top: r.top - 30, width: 90, height: 90 }; }
  const c = cart?.getBoundingClientRect();
  const r = root?.getBoundingClientRect();
  const visible = c && c.width && c.top >= 0 && c.bottom <= innerHeight;
  const tx = visible ? c.left + c.width / 2 : Math.min((r?.right ?? innerWidth) - 30, innerWidth - 30);
  const ty = visible ? c.top + c.height / 2 : 24;
  const el = img.cloneNode() as HTMLImageElement;
  el.removeAttribute("class"); el.removeAttribute("srcset"); el.src = img.currentSrc || img.src;
  Object.assign(el.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, objectFit: "cover", borderRadius: "16px", zIndex: "9999", pointerEvents: "none", boxShadow: "0 18px 40px -12px rgba(0,0,0,.45)" });
  document.body.appendChild(el);
  const dx = tx - (a.left + a.width / 2), dy = ty - (a.top + a.height / 2), k = 34 / a.width;
  el.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: `translate(${dx * 0.3}px,${dy * 0.3 - 90}px) scale(${Math.max(k * 3, 0.3)}) rotate(-8deg)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px,${dy}px) scale(${k})`, opacity: visible ? 0.7 : 0, borderRadius: "50%" },
  ], { duration: 800, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }).onfinish = () => {
    el.remove();
    if (visible) cart!.animate([{ transform: "scale(1)" }, { transform: "scale(1.3) rotate(-10deg)" }, { transform: "scale(1)" }], { duration: 500, easing: "cubic-bezier(.34,1.56,.64,1)" });
  };
  return 820;
}

// Visuels par emplacement (même logique que la publication) : héros, moments, histoire, galerie.
function pickImages(assets: Asset[]) {
  const by = (s: string) => assets.find((a) => a.slot === s);
  const rank: Record<string, number> = { packshot: 1, white: 2, life1: 3, studio: 4, moment1: 5, life2: 6, moment2: 7, detail: 8, inuse: 9 };
  const products = assets.filter((a) => a.kind === "upload" || a.kind === "product" || a.slot === "inuse" || a.slot === "life1" || a.slot === "life2").sort((x, y) => (rank[x.slot ?? ""] ?? 0) - (rank[y.slot ?? ""] ?? 0));
  const lifestyle = assets.filter((a) => a.kind === "lifestyle");
  return {
    hero: by("hero") ?? assets.find((a) => a.kind === "banner"),
    gallery: products.length ? products : assets.slice(0, 1),
    inuse: by("inuse") ?? lifestyle[0],
    moments: [1, 2, 3].map((i) => by(`moment${i}`) ?? lifestyle[i] ?? products[i]),
    story: by("story") ?? lifestyle.at(-1),
    life: [1, 2, 3].map((i) => by(`life${i}`)),
    faq: by("life4"), // photo réservée à la FAQ (pas déjà vue ailleurs dans la boutique)
    // « Comment ça marche » : le produit seul, un détail, puis le produit utilisé.
    steps: [by("white") ?? products[1], by("detail") ?? products[2], by("life1") ?? by("inuse") ?? lifestyle[0]],
  };
}

// Rendu de la boutique générée, fidèle au thème Vigenia installé dans Shopify.
export function StorePreview({ store, page: pageProp = "accueil", device = "auto", assets = [], className, animate = true, onPageChange, sections, footer = true }: { store: Store; page?: PreviewPage; device?: "desktop" | "mobile" | "auto"; assets?: Asset[]; className?: string; animate?: boolean; onPageChange?: (p: PreviewPage) => void; sections?: string[]; footer?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Aperçu cliquable comme une vraie boutique : menu, boutons vers la fiche produit, panier.
  const [page, setPageState] = useState<PreviewPage>(pageProp);
  useEffect(() => setPageState(pageProp), [pageProp]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useState<{ qty: number; unit: number; label: string } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const cartRef = useRef<HTMLElement>(null);
  // Le panier prend exactement la hauteur visible de l'aperçu (cadre qui défile ou fenêtre) : le total et le
  // bouton « Passer commande » restent toujours visibles, même dans un petit cadre.
  useEffect(() => {
    const root = rootRef.current;
    if (!cartOpen || !root) return;
    let sc: HTMLElement | null = root.parentElement;
    while (sc && sc !== document.body) {
      const o = getComputedStyle(sc).overflowY;
      if ((o === "auto" || o === "scroll") && sc.scrollHeight > sc.clientHeight) break;
      sc = sc.parentElement;
    }
    const box = sc && sc !== document.body ? sc : null;
    const fit = () => {
      const r = root.getBoundingClientRect();
      const b = box ? box.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const h = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
      if (cartRef.current) cartRef.current.style.height = `${Math.max(300, Math.round(h))}px`;
    };
    fit();
    const target: HTMLElement | Window = box ?? window;
    target.addEventListener("scroll", fit, { passive: true });
    window.addEventListener("resize", fit);
    return () => { target.removeEventListener("scroll", fit); window.removeEventListener("resize", fit); };
  }, [cartOpen]);
  const go = (p: PreviewPage) => {
    setPageState(p);
    setMenuOpen(false);
    onPageChange?.(p);
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) rootRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  // Menu ouvert : un appui ailleurs le referme (il ne reste plus bloqué ouvert).
  useEffect(() => {
    if (!menuOpen) return;
    const away = (e: PointerEvent) => { if (!(e.target as Element | null)?.closest?.("[data-preview-menu]")) setMenuOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [menuOpen]);
  // Comme dans la vraie boutique : titres, textes et images apparaissent quand on descend.
  useEffect(() => {
    const root = rootRef.current;
    if (!animate || !root || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...root.querySelectorAll<HTMLElement>("section h2, section h3, section p, section img, section blockquote, section li")]
      .filter((el) => !el.closest("[data-no-reveal]") && el.getBoundingClientRect().top > window.innerHeight * 0.6);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("sp-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px 6% 0px", threshold: 0 });
    els.forEach((el) => {
      el.classList.add("sp-rv");
      const i = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.transitionDelay = el.tagName === "IMG" ? "0ms" : `${Math.min(i, 3) * 40}ms`;
      io.observe(el);
    });
    return () => { io.disconnect(); els.forEach((el) => el.classList.remove("sp-rv", "sp-in")); };
  }, [animate, page, store.updatedAt, assets.length, device]);
  const [narrow, setNarrow] = useState(false);
  const [shot, setShot] = useState(0);
  const [bundle, setBundle] = useState(0);
  const [open, setOpen] = useState(-1);
  const [faqOpen, setFaqOpen] = useState(0);
  const cartBtnRef = useRef<HTMLButtonElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    const el = rootRef.current?.parentElement;
    if (!el || device !== "auto") return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, [device]);
  const plan = store.plan;
  if (!plan) return null;
  const { primary, accent, background } = store.theme.colors;
  // Fond du haut de page sur téléphone : la plus foncée des deux couleurs (texte blanc toujours lisible).
  const lum = (h: string) => { const x = h.replace("#", "").padEnd(6, "0"); return 0.299 * parseInt(x.slice(0, 2), 16) + 0.587 * parseInt(x.slice(2, 4), 16) + 0.114 * parseInt(x.slice(4, 6), 16); };
  const heroDark = lum(primary) < lum(background) ? primary : background;
  const layout = store.theme.heroLayout ?? "left";
  const tint = mix(background, accent, 0.14);
  const serif = SERIF.test(store.theme.headingFont);
  const style = store.theme.style;
  // Polices de la boutique (Google Fonts), comme dans le thème installé.
  const fontsUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(store.theme.headingFont)}${serif ? ":ital@0;1" : ":wght@500;600;700"}&family=${encodeURIComponent(store.theme.bodyFont)}:wght@400;500;600;700&display=swap`;
  const H = cn(serif ? "font-normal" : "font-bold", "[font-family:var(--sp-h)]", style === "tech" && "uppercase");
  const onAccent = onColor(accent);
  const mq = marqueeFor(style);
  const mobile = device === "mobile" || (device === "auto" && narrow);
  const home = plan.homepage;
  const prod = plan.product;
  const imgs = pickImages(assets);
  const price = Number(prod.price) || 0;
  const cmp = Number(prod.compareAtPrice) || 0;
  const bundles = (prod.bundles?.length ?? 0) > 1 ? prod.bundles! : [];
  const pad = mobile ? "px-5" : "px-12";
  const sec = mobile ? "py-12" : "py-20";
  const offers = plan.strategy.offers;
  const shipOffer = offers.find((o) => /livraison|shipping/i.test(o));
  const returnOffer = offers.find((o) => /retour|return|échange/i.test(o));
  // Livraison et retours, sans doublon (l'IA met parfois les deux dans la même phrase).
  const trustOffers = [...new Set([shipOffer, returnOffer].filter((t): t is string => !!t))];
  const shipFree = !!shipOffer && /offert|gratuit|free/i.test(shipOffer);
  const eta = deliveryWindow(plan);
  const freeFrom = shipFree ? Number(shipOffer!.match(/(\d+(?:[.,]\d{1,2})?)\s*€/)?.[1]?.replace(",", ".")) || 0 : 0;

  const Img = ({ a, className: c, ratio }: { a?: Asset; className?: string; ratio?: string }) => (
    <div className={cn("relative overflow-hidden rounded-[18px]", c)} style={{ aspectRatio: ratio, background: `linear-gradient(150deg, ${tint}, ${mix(background, accent, 0.35)})` }}>
      {a ? <img loading="lazy" decoding="async" src={a.url} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute left-1/2 top-1/2 h-[55%] w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-[22%] shadow-xl" style={{ background: `linear-gradient(160deg, ${accent}, ${primary})` }} />}
    </div>
  );
  const Frame = ({ a, ratio, light = false }: { a?: Asset; ratio: string; light?: boolean }) => (
    <div className="rounded-[22px] border p-1.5" style={{ borderColor: light ? "rgb(255 255 255 / .2)" : `${primary}1f`, background: light ? "rgb(255 255 255 / .06)" : `${primary}0a` }}><Img a={a} ratio={ratio} /></div>
  );
  const Btn = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
    <button type="button" onClick={() => go("produit")} className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold shadow-lg transition-transform hover:scale-[1.02]" style={light ? { background, color: primary } : { background: accent, color: onAccent }}>{children} <ArrowRight className="h-4 w-4" /></button>
  );
  const Eyebrow = ({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) => (
    <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: dark ? `${background}b3` : accent }}>{children}</p>
  );

  const reviews = plan.reviews;
  const Stars = ({ rating, size = 15 }: { rating: number; size?: number }) => (
    <span className="inline-flex gap-px" aria-label={`${rating}/5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} style={{ width: size, height: size }} className={rating >= i - 0.5 ? "fill-[#f5b301] text-[#f5b301]" : "fill-current opacity-20"} />)}</span>
  );
  const flag = (c?: string) => (c && /^[A-Za-z]{2}$/.test(c) ? String.fromCodePoint(...[...c.toUpperCase().replace("UK", "GB")].map((x) => 0x1f1a5 + x.charCodeAt(0))) : "");
  const bestReviews = [...(reviews?.items ?? [])].filter((r) => r.rating >= 4).sort((a, b) => b.rating - a.rating).slice(0, 8);
  const reviewsSection = bestReviews.length ? (
    <section className={cn(pad, sec)}>
      <div className="text-center">
        <h3 className={cn("text-[2rem] tracking-tight", H)}>Ce qu&apos;en disent les acheteurs</h3>
        <p className="mt-3 flex items-center justify-center gap-2 text-[15px]"><PopStars rating={reviews!.average} size={17} anim={animate} /><strong><RatingCount value={reviews!.average} suffix="/5" anim={animate} /></strong><span className="opacity-60">· {reviews!.total.toLocaleString("fr-FR")} avis</span></p>
      </div>
      {/* Les meilleurs avis (4 et 5 étoiles), en grand, qui défilent tout seuls (pause au survol). */}
      <div className="group mt-8 overflow-hidden [contain:inline-size] [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <div className="flex w-max gap-4 group-hover:[animation-play-state:paused]" style={{ animation: `sp-mq ${Math.max(24, bestReviews.length * 6)}s linear infinite` }}>
          {[...bestReviews, ...bestReviews].map((r, i) => (
            <figure key={i} aria-hidden={i >= bestReviews.length || undefined} className={cn("grid shrink-0 content-start gap-3 rounded-[20px] border p-6", mobile ? "w-[78vw] max-w-[320px]" : "w-[340px]")} style={{ borderColor: `${primary}1f`, background: `${primary}05` }}>
              <div className="flex items-start justify-between gap-3"><Stars rating={r.rating} size={18} />{r.photo && /^https:\/\//.test(r.photo) && <img loading="lazy" decoding="async" src={r.photo} alt="" className="-mb-2 h-16 w-16 shrink-0 rounded-[12px] object-cover" />}</div>
              <p className="text-[16px] leading-relaxed">« {shortReview(r.text)} »</p>
              <figcaption className="text-[13px]"><strong>{r.author || "Acheteur"}</strong> {flag(r.country)}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <p className="mt-2 text-center text-[12px] opacity-55">Avis d&apos;acheteurs de ce produit, traduits automatiquement.</p>
    </section>
  ) : null;
  const moments = (home.moments?.items ?? []).slice(0, 3).map((m, i) => ({ ...m, img: imgs.life[i] })).filter((m) => m.img);
  const momentsSection = moments.length ? (
    <section className={cn(pad, sec)}>
      <h3 className={cn("text-center text-[2rem] tracking-tight", H)}>{home.moments!.title}</h3>
      <div className={cn("mt-8 grid gap-5", mobile ? "grid-cols-1" : moments.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {moments.map((m) => <div key={m.title}><Frame a={m.img} ratio="4/5" /><p className="mt-3 text-[17px] font-semibold">{m.title}</p>{m.text && <p className="mt-1 text-sm opacity-70">{m.text}</p>}</div>)}
      </div>
    </section>
  ) : null;

  // Bandeau défilant (mêmes textes et photos que dans le thème).
  const mqTexts = marqueeTexts(home, [shipOffer, returnOffer].filter((t): t is string => !!t && t.length <= 40));
  const mqPics = [imgs.moments[0], imgs.life[0], imgs.moments[1], imgs.life[1], imgs.life[2]].filter((a): a is Asset => !!a);
  const SCHEMES = { base: { background, color: primary }, tint: { background: tint, color: primary }, dark: { background: primary, color: background }, accent: { background: accent, color: onAccent } };
  const marquee = (scheme: keyof typeof SCHEMES, reverse: boolean, big: boolean, withImages: boolean) => mqTexts.length >= 2 ? (
    // contain inline-size : la bande qui défile (très large) ne doit jamais élargir l'aperçu (sinon tout part hors écran).
    <div className="overflow-hidden border-y py-4 [contain:inline-size]" style={{ ...SCHEMES[scheme], borderColor: `${primary}1a` }}>
      <div className="flex w-max" style={{ animation: `sp-mq ${big ? 38 : 30}s linear infinite${reverse ? " reverse" : ""}` }}>
        {[0, 1].map((g) => (
          <div key={g} aria-hidden={g === 1} className="flex items-center gap-8 pr-8">
            {[0, 1, 2].flatMap((r) => mqTexts.map((t, i) => {
              const pic = withImages && mqPics.length ? mqPics[i % mqPics.length] : undefined;
              return (
                <span key={`${r}-${i}`} className="flex items-center gap-8 whitespace-nowrap">
                  <span className={cn("flex items-center gap-3", big ? cn("text-[2rem] leading-none", H) : "text-[15px] font-semibold")}>
                    {pic && <img src={pic.url} alt="" className={cn("rounded-full border-2 object-cover", big ? "h-12 w-12" : "h-10 w-10")} style={{ borderColor: `${primary}2e` }} />}
                    <MarqueeText text={t} kind={marqueeStyle(i + (reverse ? 1 : 0))} fg={SCHEMES[scheme].color} accent={scheme === "accent" ? undefined : accent} heading={store.theme.headingFont} />
                  </span>
                  <span className="text-sm" style={{ color: scheme === "accent" || scheme === "dark" ? undefined : accent, opacity: scheme === "accent" || scheme === "dark" ? 0.7 : 1 }}>✦</span>
                </span>
              );
            }))}
          </div>
        ))}
      </div>
    </div>
  ) : null;

  // Logos des moyens de paiement acceptés par Shopify Payments (affichés sous le bouton, comme sur Shopify).
  const PayBadges = () => <PayLogos className="mt-3" />;
  // Titre du haut de page : quelques mots en couleur (le cœur de la promesse), comme dans le thème.
  const heroTitle = (onDark: boolean) => {
    const w = home.heroAccent?.trim();
    const t = home.heroTitle;
    const at = w ? t.indexOf(w) : -1;
    if (!w || at < 0) return t;
    return <>{t.slice(0, at)}<span style={onDark ? { backgroundImage: `linear-gradient(transparent 62%, ${accent}b3 62%)`, padding: "0 .06em" } : { color: accent }}>{w}</span>{t.slice(at + w.length)}</>;
  };
  const how = home.howItWorks?.steps?.length ? home.howItWorks : null;
  const stepsSection = how ? (
    <section className={cn(pad, sec)}>
      <h3 className={cn("max-w-[22ch] text-[2rem] leading-tight tracking-tight", H, !mobile && "mx-auto text-center")}>{how.title}</h3>
      <div className={cn("mt-8 grid gap-5", mobile ? "grid-cols-1" : "grid-cols-3")}>
        {how.steps.slice(0, 3).map((st, i) => (
          <div key={st.title} className="rounded-[20px] border p-3" style={{ borderColor: `${primary}1a`, background: `${primary}06` }}>
            <p className="px-1 pb-2 text-[13px] font-bold tabular-nums" style={{ color: accent }}>0{i + 1}</p>
            <Img a={imgs.steps[i]} ratio="4/3" />
            <p className="mt-4 px-1 text-[17px] font-semibold">{st.title}</p>
            <p className="mt-1 px-1 pb-2 text-sm opacity-70">{st.text}</p>
          </div>
        ))}
      </div>
    </section>
  ) : null;

  const productBlock = (
    <div className={cn("grid gap-8", !mobile && "grid-cols-[1.08fr_1fr] items-start gap-12")}>
      <div className={cn("space-y-3", !mobile && "sticky top-4")}>
        <div className="relative" ref={galleryRef}>
          <Img a={imgs.gallery[shot % Math.max(imgs.gallery.length, 1)]} ratio="1" />
          {imgs.gallery.length > 1 && (
            <>
              <button type="button" onClick={() => setShot((s) => (s + imgs.gallery.length - 1) % imgs.gallery.length)} className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow" aria-label="Précédente"><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" onClick={() => setShot((s) => (s + 1) % imgs.gallery.length)} className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow" aria-label="Suivante"><ChevronRight className="h-4 w-4" /></button>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] text-white">{(shot % imgs.gallery.length) + 1} / {imgs.gallery.length}</span>
            </>
          )}
        </div>
        {imgs.gallery.length > 1 && (
          <div className="flex gap-2">{imgs.gallery.slice(0, 5).map((a, i) => <button type="button" key={a.id} onClick={() => setShot(i)} className="w-1/5 overflow-hidden rounded-xl border-2 transition-opacity" style={{ borderColor: i === shot % imgs.gallery.length ? accent : "transparent", opacity: i === shot % imgs.gallery.length ? 1 : 0.7 }}><img loading="lazy" decoding="async" src={a.url} alt="" className="aspect-square w-full object-cover" /></button>)}</div>
        )}
        {/* Vidéo du produit publiée par le fournisseur (quand le lien en avait une). */}
        {plan.productVideo && (
          <video src={plan.productVideo} className="aspect-square w-full rounded-[18px] bg-black object-cover" autoPlay muted loop playsInline controls preload="metadata" aria-label="Vidéo du produit" />
        )}
        {prod.highlights?.length ? (
          <div className="grid grid-cols-3 gap-2 rounded-[18px] p-4" style={{ background: mix(background, accent, 0.18) }}>
            {prod.highlights.slice(0, 3).map((h) => { const I = ICON[h.icon as IconName] ?? Check; return <div key={h.title} className="grid justify-items-center gap-2 text-center text-[12px] font-semibold"><span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background, color: accent }}><I className="h-4 w-4" /></span>{h.title}</div>; })}
          </div>
        ) : null}
      </div>
      <div>
        {/* Modèle « fiche produit qui vend » : note d'abord, petit nom de marque, puis le titre en grand. */}
        {reviews && reviews.average >= 1 && <p className="flex items-center gap-2 text-sm"><PopStars rating={reviews.average} anim={animate} /><span>Noté <strong><RatingCount value={reviews.average} suffix="/5" anim={animate} /></strong>{reviews.total > 0 && <span className="opacity-70"> · {reviews.total.toLocaleString("fr-FR")} avis</span>}</span></p>}
        <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: accent }}>{plan.brand.name}</p>
        <h2 className={cn("mt-1 text-[2rem] leading-[1.05] tracking-[-0.02em]", H, mobile && "text-[1.7rem]")}>{prod.title}</h2>
        <p className="mt-2 text-[15px] opacity-70">{prod.subtitle}</p>
        <p className="mt-4 flex items-center gap-3 text-2xl font-bold">
          {eur(bundles.length ? price * bundles[bundle].quantity * (1 - bundles[bundle].discountPercent / 100) : price)}
          {!bundles.length && cmp > price && <><s className="text-base font-normal opacity-50">{eur(cmp)}</s><span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: accent, color: onAccent }}>-{Math.round((1 - price / cmp) * 100)} %</span></>}
        </p>
        <hr className="my-5" style={{ borderColor: `${primary}24` }} />
        <ul className="space-y-3 text-[15px]">{prod.bulletPoints.map((b) => <li key={b} className="flex gap-2.5"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ background: accent, color: onAccent }}><Check className="h-3 w-3" strokeWidth={3.5} /></span>{b}</li>)}</ul>
        {bundles.length > 0 && (
          <div className="mt-6 space-y-3.5">
            <p className={cn("text-[1.15rem]", H)}>Choisis ton offre</p>
            {bundles.map((b, i) => {
              const total = price * b.quantity * (1 - b.discountPercent / 100);
              const full = (cmp > price ? cmp : price) * b.quantity;
              const on = i === bundle;
              return (
                <button type="button" key={b.quantity} onClick={() => setBundle(i)} className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[16px] border-[1.5px] p-3 text-left transition-all" style={{ borderColor: on ? accent : `${primary}29`, background: on ? mix(background, accent, 0.09) : "transparent", boxShadow: on ? `0 0 0 1px ${accent}` : undefined }}>
                  {b.badge && <span className="absolute -top-2.5 left-4 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: primary, color: background }}>{b.badge}</span>}
                  <span className="relative h-12 w-12 overflow-hidden rounded-[10px]"><Img a={imgs.gallery[0]} className="h-full rounded-none" /><span className="absolute bottom-0.5 right-0.5 rounded-full bg-white px-1.5 text-[10px] font-bold text-black">×{b.quantity}</span></span>
                  <span><span className="block text-[15px] font-bold">{b.label}</span>{full > total + 0.01 ? <span className="block text-xs font-semibold" style={{ color: accent }}>Tu économises {eur(full - total)}</span> : <span className="block text-xs opacity-60">{b.quantity > 1 ? `${eur(total / b.quantity)} l'unité` : "Pour essayer"}</span>}</span>
                  <span className="text-right"><strong className="block text-[16px]">{eur(total)}</strong>{full > total + 0.01 && <s className="text-xs opacity-50">{eur(full)}</s>}</span>
                </button>
              );
            })}
          </div>
        )}
        {eta && <Eta min={Math.min(eta.min, eta.max)} max={eta.max} accent={accent} primary={primary} background={background} anim={animate} />}
        {shipOffer && <p className="mt-5 flex items-center justify-center gap-2 text-[13px]"><span className="h-2 w-2 rounded-full bg-[#22c55e]" />{shipOffer}</p>}
        <button type="button" onClick={(e) => {
          const b = bundles[bundle];
          setCart({ qty: b?.quantity ?? 1, unit: b ? price * (1 - b.discountPercent / 100) : price, label: b ? b.label : prod.title });
          setAdded(true); setTimeout(() => setAdded(false), 1600);
          const wait = animate ? flyToCart(galleryRef.current?.querySelector("img"), cartBtnRef.current, rootRef.current, e.currentTarget) : 0;
          if (wait) setTimeout(() => setCartOpen(true), wait); else setCartOpen(true);
        }} className="mt-3 flex w-full items-center justify-center rounded-[14px] py-[18px] text-[15px] font-bold uppercase tracking-[0.06em] shadow-lg transition-all hover:scale-[1.01]" style={added ? { background: primary, color: background, animation: "sp-ok .45s cubic-bezier(.34,1.56,.64,1)" } : { background: accent, color: onAccent }}>
          {added ? "Ajouté au panier ✓" : <>Ajouter au panier{bundles.length ? ` — ${eur(price * bundles[bundle].quantity * (1 - bundles[bundle].discountPercent / 100))}` : ""}</>}
        </button>
        <PayBadges />
        {/* Garantie en grand, comme une bannière (texte réel de la boutique). */}
        {prod.guarantee && <div className="mt-5 flex items-center gap-3 rounded-[16px] p-4" style={{ background: accent, color: onAccent }}><ShieldCheck className="h-7 w-7 shrink-0" /><p className="text-[14px] font-semibold leading-snug">{prod.guarantee}</p></div>}
        <div className="mt-4 space-y-2.5 rounded-[18px] border p-4 text-[13px]" style={{ borderColor: `${primary}14`, background: `${primary}08` }}>
          {returnOffer && <p className="flex items-center gap-2.5"><RotateCcw className="h-4 w-4 opacity-70" />{returnOffer}</p>}
          <p className="flex items-center gap-2.5"><Lock className="h-4 w-4 opacity-70" />Paiement sécurisé</p>
        </div>
        <div className="mt-4">
          {[{ title: "Description", html: prod.descriptionHtml }, ...(prod.details ?? [])].map((d, i) => (
            <div key={d.title} className="border-b" style={{ borderColor: `${primary}24` }}>
              <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between py-4 text-left text-[15px] font-semibold">{d.title}<span className={cn("text-xl font-light transition-transform", open === i && "rotate-45")}>+</span></button>
              {open === i && <div className="prose-store pb-4 text-sm opacity-80" dangerouslySetInnerHTML={{ __html: sanitizeHtml(d.html) }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const features = home.features?.length ? home.features : home.benefits.map((b, i) => ({ icon: BENEFIT_ICONS[i % 6], title: b.title, text: b.text }));
  const faq = [...plan.faq, ...plan.strategy.objections.map((o) => ({ question: o.objection, answer: o.answer }))];
  // FAQ : une photo du produit en situation à côté, et des questions qui s'ouvrent au clic.
  const faqPic = imgs.faq ?? imgs.life[1] ?? imgs.moments[0] ?? imgs.inuse;
  const faqBlock = (n: number) => (
    <div className={cn("grid gap-8", !mobile && faqPic && "grid-cols-[.85fr_1.15fr] items-start gap-12")}>
      {faqPic && <div className={cn(!mobile && "sticky top-4")}><Frame a={faqPic} ratio={mobile ? "4/3" : "4/5"} /></div>}
      <div>
        <h3 className={cn("text-[2rem] tracking-tight", H, (mobile || !faqPic) && "text-center")}>Questions fréquentes</h3>
        <div className="mt-6">{faq.slice(0, n).map((f, i) => (
          <div key={f.question} className="border-b" style={{ borderColor: `${primary}24` }}>
            <button type="button" onClick={() => setFaqOpen(faqOpen === i ? -1 : i)} aria-expanded={faqOpen === i} className="flex w-full items-center justify-between gap-4 py-4 text-left font-semibold">{f.question}<span className={cn("text-xl font-light transition-transform", faqOpen === i && "rotate-45")}>+</span></button>
            {faqOpen === i && <p className="pb-4 text-sm opacity-75">{f.answer}</p>}
          </div>
        ))}</div>
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className={cn("relative overflow-clip text-left transition-[max-width] duration-500 ease-out", device === "mobile" ? "mx-auto max-w-[390px]" : "max-w-none", className)} style={{ background, color: primary, fontFamily: `'${store.theme.bodyFont}', system-ui, sans-serif`, ["--sp-h" as string]: `'${store.theme.headingFont}', ${serif ? "Georgia, serif" : "system-ui, sans-serif"}` }}>
      <link rel="stylesheet" href={fontsUrl} precedence="default" />
      <style>{"@keyframes sp-mq{to{transform:translateX(-50%)}}@keyframes sp-star{from{opacity:0;transform:scale(.2) rotate(-40deg)}to{opacity:1;transform:none}}@keyframes sp-ok{40%{transform:scale(.96)}to{transform:none}}.sp-rv{opacity:0;transform:translateY(16px);transition:opacity .5s ease-out,transform .55s cubic-bezier(.2,.8,.2,1)}img.sp-rv{transform:scale(1.04);transition:opacity .5s ease-out,transform .8s cubic-bezier(.2,.8,.2,1)}.sp-rv.sp-in{opacity:1;transform:none}@media (prefers-reduced-motion:reduce){[style*=sp-mq]{animation:none!important}.sp-rv{opacity:1;transform:none}}"}</style>
      <div className="flex h-9 items-center justify-center gap-2 px-4 text-center text-[11.5px]" style={{ background: primary, color: background }}>
        <Truck className="h-3.5 w-3.5" />{home.announcements?.[0] ?? offers[0] ?? plan.brand.tagline}
      </div>
      <div data-preview-menu className={cn("relative grid grid-cols-[1fr_auto_1fr] items-center border-b py-4", pad)} style={{ borderColor: `${primary}1a` }}>
        {mobile
          ? <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu" className="justify-self-start"><Menu className="h-5 w-5" /></button>
          : <button type="button" onClick={() => go("accueil")} className={cn("justify-self-start text-xl tracking-tight", H)}>{plan.brand.name}</button>}
        {!mobile
          ? <nav className="flex gap-7 text-[13px]">{NAV.map(([p, l]) => <button key={p} type="button" onClick={() => go(p)} className={cn("transition-opacity hover:opacity-100", page === p ? "font-semibold opacity-100 underline underline-offset-4" : "opacity-75")} style={page === p ? { textDecorationColor: accent } : undefined}>{l}</button>)}</nav>
          : <button type="button" onClick={() => go("accueil")} className={cn("text-xl tracking-tight", H)}>{plan.brand.name}</button>}
        <button ref={cartBtnRef} type="button" onClick={() => setCartOpen(true)} aria-label="Panier" className="relative justify-self-end"><ShoppingBag className="h-5 w-5" /><span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold" style={{ background: accent, color: onAccent }}>{cart?.qty ?? 0}</span></button>
        {mobile && menuOpen && (
          <nav className="absolute inset-x-0 top-full z-30 border-b shadow-lg" style={{ background, borderColor: `${primary}1a` }}>
            {NAV.map(([p, l]) => <button key={p} type="button" onClick={() => go(p)} className="flex w-full items-center justify-between border-t px-5 py-4 text-left text-[15px]" style={{ borderColor: `${primary}12`, fontWeight: page === p ? 600 : 400 }}>{l}<ChevronRight className="h-4 w-4 opacity-50" /></button>)}
          </nav>
        )}
      </div>

      {page === "accueil" && orderFor(store.theme.style).filter((key) => !sections || sections.includes(key)).map((key) => {
        const node = {
          hero: (
            <>{imgs.hero && mobile ? (
            // Téléphone : la photo en entier en haut (le produit bien visible), le texte en dessous.
            <section data-no-reveal className="overflow-hidden text-white" style={{ background: heroDark }}>
              <div className="relative aspect-[4/3.4] w-full">
                <img decoding="async" src={imgs.hero.url} alt="" className="h-full w-full object-cover" style={{ objectPosition: layout === "right" ? "28% center" : layout === "center" ? "50% center" : "72% center" }} />
                <div className="absolute inset-0" style={{ background: `linear-gradient(0deg, ${heroDark} 0%, transparent 35%)` }} />
              </div>
              <div className={cn("relative -mt-6 pb-10", pad)}>
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs"><span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />{plan.brand.tagline}</span>
                <h2 className={cn("text-[2.1rem] leading-[1.04]", H)}>{heroTitle(true)}</h2>
                <p className="mt-3 text-[15px] opacity-85">{home.heroSubtitle}</p>
                <div className="mt-6"><Btn light>{home.ctaLabel}</Btn></div>
                <div className="mt-5 flex flex-col gap-2 text-[13px] opacity-90">{trustOffers.map((t) => <span key={t} className="flex items-start gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />{t}</span>)}</div>
              </div>
            </section>
          ) : imgs.hero ? (
            // Toujours au format de la photo (16/9) : sur grand écran ou en plein écran, rien n'est coupé en haut ou
            // en bas (le produit et les objets derrière restent visibles). Le texte n'a pas d'animation d'apparition.
            <section data-no-reveal className="relative flex items-end overflow-hidden text-white sm:items-center" style={{ minHeight: 520, aspectRatio: "16 / 9" }}>
              <img decoding="async" src={imgs.hero.url} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: layout === "right" ? "28% center" : layout === "center" ? "50% center" : "72% center" }} />
              <div className="absolute inset-0" style={{ background: mobile ? "linear-gradient(0deg,rgba(0,0,0,.75),rgba(0,0,0,.15))" : layout === "center" ? "rgba(0,0,0,.48)" : `linear-gradient(${layout === "right" ? 270 : 90}deg,rgba(0,0,0,.62),rgba(0,0,0,.3) 45%,transparent 75%)` }} />
              <div className={cn("relative w-full pb-10 pt-24", pad, !mobile && layout === "right" && "flex justify-end text-right", !mobile && layout === "center" && "flex justify-center text-center")}><div className={cn(layout === "center" && !mobile ? "max-w-[720px]" : "max-w-[560px]")}>
                <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs backdrop-blur"><span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />{plan.brand.tagline}</span>
                <h2 className={cn("text-[2.9rem] leading-[1.02]", H, mobile && "text-[2.2rem]")}>{heroTitle(true)}</h2>
                <p className={cn("mt-4 max-w-[36ch] text-[16px] opacity-90", !mobile && layout === "center" && "mx-auto", !mobile && layout === "right" && "ml-auto")}>{home.heroSubtitle}</p>
                <div className="mt-7"><Btn light>{home.ctaLabel}</Btn></div>
                <div className={cn("mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] opacity-95", !mobile && layout === "right" && "justify-end", !mobile && layout === "center" && "justify-center")}>{trustOffers.map((t) => <span key={t} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5" />{t}</span>)}</div>
              </div></div>
            </section>
          ) : (
            <section className={cn("grid items-center gap-8", pad, sec, !mobile && layout !== "center" && "grid-cols-2", layout === "center" && "text-center")} style={{ background: tint }}>
              <div className={cn(!mobile && layout === "right" && "order-2", layout === "center" && "mx-auto max-w-[640px]")}>
                <span className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs" style={{ background: `${accent}24` }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />{plan.brand.tagline}</span>
                <h2 className={cn("text-[2.6rem] leading-[1.02]", H, mobile && "text-[2rem]")}>{heroTitle(false)}</h2>
                <p className="mt-4 text-[15px] opacity-70">{home.heroSubtitle}</p>
                <div className="mt-7"><Btn>{home.ctaLabel}</Btn></div>
              </div>
              <Frame a={imgs.gallery[0]} ratio="4/4.3" />
            </section>
          )}</>
          ),
          steps: stepsSection,
          marquee: marquee(mq.first, false, false, true),
          features: (
            <section className={cn("text-center", pad, sec)} style={{ background: tint }}>
            <h3 className={cn("text-[2rem] tracking-tight", H)}>{home.featuresTitle ?? plan.brand.tagline}</h3>
            {home.featuresSubtitle && <p className="mt-2 text-sm opacity-70">{home.featuresSubtitle}</p>}
            <div className={cn("mt-10 grid gap-6", mobile ? "grid-cols-2" : "grid-cols-5")}>
              {features.slice(0, mobile ? 4 : 5).map((f) => { const I = ICON[f.icon as IconName] ?? Check; return <div key={f.title}><I className="mx-auto h-7 w-7" style={{ color: accent }} /><p className="mt-3 text-sm font-semibold">{f.title}</p><p className="mt-1 text-xs opacity-65">{f.text}</p></div>; })}
            </div>
          </section>
          ),
          benefits: (
            <section className={cn("grid items-center gap-10", pad, sec, !mobile && "grid-cols-2 gap-14")}>
            <Frame a={imgs.inuse} ratio="4/4.6" />
            <div>
              {home.benefitsEyebrow && <Eyebrow>{home.benefitsEyebrow}</Eyebrow>}
              <h3 className={cn("mt-2 text-[2rem] leading-tight tracking-tight", H)}>{home.benefitsTitle ?? plan.strategy.promise}</h3>
              <ul className="mt-6 space-y-4">{home.benefits.map((b, i) => <li key={b.title} className="grid grid-cols-[auto_1fr] gap-x-3"><span className="row-span-2 mt-0.5 w-6 text-[13px] font-bold tabular-nums" style={{ color: accent }}>0{i + 1}</span><strong className="text-[15px]">{b.title}</strong><span className="text-sm opacity-70">{b.text}</span></li>)}</ul>
              <div className="mt-7"><Btn>{home.ctaLabel}</Btn></div>
            </div>
          </section>
          ),
          moments: momentsSection,
          extras: <>{home.extraSections?.map((x, n) => (
            <section key={`${x.title}-${n}`} className={cn(pad, sec, "text-center")} style={n % 2 ? { background: tint } : undefined}>
              <h3 className={cn("text-[2rem] tracking-tight", H)}>{x.title}</h3>
              {x.subtitle && <p className="mt-2 text-sm opacity-70">{x.subtitle}</p>}
              <div className={cn("mt-8 grid gap-4 text-left", mobile ? "grid-cols-1" : x.items.length % 3 === 0 ? "grid-cols-3" : "grid-cols-2")}>
                {x.items.slice(0, 6).map((it) => (
                  <div key={it.title} className="rounded-[16px] border p-5" style={{ borderColor: `${primary}1a` }}>
                    <p className="flex items-center gap-2 font-semibold"><Check className="h-4 w-4 shrink-0" style={{ color: accent }} />{it.title}</p>
                    <p className="mt-1.5 text-sm opacity-70">{it.text}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}</>,
          comparison: <>{home.comparison && (
            <section className={cn("grid items-center gap-8", pad, sec, !mobile && "grid-cols-2 gap-14")} style={{ background: primary, color: background }}>
              <div>
                <h3 className={cn("text-[2rem] leading-tight tracking-tight", H)}>{home.comparison.title}</h3>
                <p className="mt-4 text-[15px] opacity-75">{home.comparison.text}</p>
              </div>
              <div className="rounded-[22px] p-6 shadow-2xl" style={{ background, color: primary }}>
                <div className="grid grid-cols-2 gap-4 text-center"><p className={cn("text-xl", H)} style={{ color: accent }}>{home.comparison.usLabel}</p><p className={cn("text-xl", H)}>{home.comparison.themLabel}</p></div>
                {home.comparison.rows.map((r) => (
                  <div key={r.us} className="mt-3 grid grid-cols-2 gap-4 border-t pt-3 text-[13px]" style={{ borderColor: `${primary}1a` }}>
                    <span className="flex gap-2"><Check className="h-4 w-4 shrink-0" style={{ color: accent }} />{r.us}</span>
                    <span className="flex gap-2 opacity-60"><X className="h-4 w-4 shrink-0" />{r.them}</span>
                  </div>
                ))}
              </div>
            </section>
          )}</>,
          reviews: reviewsSection,
          buy: <section className={cn(pad, sec)} style={{ background: tint }}>{productBlock}</section>,
          faq: faq.length ? (
            <section className={cn(pad, sec)} style={{ background: tint }}>{faqBlock(6)}</section>
          ) : null,
          marquee2: marquee(mq.second, true, mq.big, false),
          banner: (
            <section className="relative grid min-h-[340px] place-items-center overflow-hidden px-6 py-16 text-center text-white" style={{ background: primary }}>
            {(imgs.moments[2] ?? imgs.hero) && <><img loading="lazy" decoding="async" src={(imgs.moments[2] ?? imgs.hero)!.url} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-black/45" /></>}
            <div className="relative max-w-lg">
              <h3 className={cn("text-[2.2rem] leading-tight", H)}>{home.finalCta?.title ?? plan.strategy.promise}</h3>
              {home.finalCta?.text && <p className="mt-3 opacity-90">{home.finalCta.text}</p>}
              <div className="mt-6"><Btn light>{home.ctaLabel}</Btn></div>
            </div>
          </section>
          ),
        }[key];
        return node ? <Fragment key={key}>{node}</Fragment> : null;
      })}

      {page === "produit" && <><section className={cn(pad, "py-10")}>{productBlock}</section>{reviewsSection}{momentsSection}</>}

      {page === "faq" && <section className={cn(pad, sec)}>{faqBlock(faq.length)}</section>}

      {page === "a-propos" && (
        <section className={cn(pad, sec, !mobile && "mx-auto max-w-2xl")}>
          <h2 className={cn("text-3xl tracking-tight", H)}>{plan.aboutPage.title}</h2>
          <div className="prose-store mt-5 text-[15px] leading-relaxed opacity-80" dangerouslySetInnerHTML={{ __html: sanitizeHtml(plan.aboutPage.bodyHtml) }} />
        </section>
      )}

      {/* Panier (comme le tiroir du thème Shopify) : s'ouvre après « Ajouter au panier ». */}
      {cartOpen && (
        <div className="absolute inset-0 z-40 flex items-start justify-end" data-no-reveal>
          <button type="button" aria-label="Fermer" onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/45" />
          <aside ref={cartRef} className="sticky top-0 flex h-[min(100vh,820px)] w-full max-w-[380px] flex-col shadow-2xl" style={{ background, color: primary }}>
            <div className="flex shrink-0 items-center justify-between border-b px-5 py-4" style={{ borderColor: `${primary}1a` }}><p className={cn("text-xl", H)}>Ton panier</p><button type="button" onClick={() => setCartOpen(false)} aria-label="Fermer"><X className="h-5 w-5" /></button></div>
            {cart ? (() => {
              const total = cart.unit * cart.qty;
              const left = freeFrom - total;
              const nextPack = bundles.find((b) => b.quantity > cart.qty && b.discountPercent > 0);
              const perks = [
                { I: Lock, t: "Paiement sécurisé et chiffré" },
                // Si la phrase des retours est la même que celle de la livraison, on ne la montre qu'une fois.
                ...(returnOffer && (returnOffer !== shipOffer || freeFrom > 0) ? [{ I: RotateCcw, t: returnOffer }] : []),
                ...(prod.guarantee ? [{ I: ShieldCheck, t: prod.guarantee }] : []),
              ];
              return (
                <>
                  <div className="min-h-0 flex-1 overflow-y-auto">
                    {freeFrom > 0 ? (
                      <div className="mx-5 mt-4 rounded-[12px] px-3.5 py-3 text-[12.5px]" style={{ background: tint }}>
                        <p className="flex items-center gap-1.5"><Truck className="h-3.5 w-3.5 shrink-0" />{left > 0 ? <>Plus que <strong>{eur(left)}</strong> pour la livraison offerte</> : <strong>Livraison offerte débloquée !</strong>}</p>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: `${primary}1f` }}><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, (total / freeFrom) * 100)}%`, background: accent }} /></div>
                      </div>
                    ) : shipOffer && <p className="mx-5 mt-4 rounded-[12px] px-3 py-2 text-[12.5px]" style={{ background: tint }}><Truck className="mr-1.5 inline h-3.5 w-3.5" />{shipOffer}</p>}
                    <div className="flex gap-3 px-5 py-4">
                      <span className="h-20 w-20 shrink-0 overflow-hidden rounded-[12px]"><Img a={imgs.gallery[0]} className="h-full rounded-[12px]" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold leading-snug">{prod.title}</p>
                        {cart.label !== prod.title && <p className="text-xs opacity-60">{cart.label}</p>}
                        <div className="mt-2 flex items-center justify-between">
                          <span className="inline-flex items-center rounded-full border" style={{ borderColor: `${primary}29` }}>
                            <button type="button" aria-label="Moins" onClick={() => setCart((c) => (c && c.qty > 1 ? { ...c, qty: c.qty - 1 } : null))} className="grid h-8 w-8 place-items-center"><Minus className="h-3.5 w-3.5" /></button>
                            <span className="w-6 text-center text-sm tabular-nums">{cart.qty}</span>
                            <button type="button" aria-label="Plus" onClick={() => setCart((c) => (c ? { ...c, qty: c.qty + 1 } : c))} className="grid h-8 w-8 place-items-center"><Plus className="h-3.5 w-3.5" /></button>
                          </span>
                          <strong className="text-sm">{eur(total)}</strong>
                        </div>
                      </div>
                    </div>
                    {nextPack && (
                      <div className="mx-5 flex items-center justify-between gap-3 rounded-[12px] border border-dashed px-3.5 py-3 text-[12.5px]" style={{ borderColor: `${accent}80` }}>
                        <p>Économise <strong>{nextPack.discountPercent} %</strong> en prenant « {nextPack.label} »</p>
                        <button type="button" onClick={() => setCart({ qty: nextPack.quantity, unit: price * (1 - nextPack.discountPercent / 100), label: nextPack.label })} className="shrink-0 rounded-full px-3.5 py-2 text-[12px] font-semibold" style={{ background: accent, color: onAccent }}>Choisir</button>
                      </div>
                    )}
                    <ul className="mx-5 my-4 space-y-2.5 text-[12.5px] leading-snug">
                      {perks.map(({ I, t }) => <li key={t} className="flex items-start gap-2 opacity-80"><I className="mt-px h-4 w-4 shrink-0" style={{ color: accent }} />{t}</li>)}
                    </ul>
                  </div>
                  <div className="shrink-0 border-t px-5 pb-4 pt-3.5" style={{ borderColor: `${primary}1a` }}>
                    {shipFree && <p className="flex justify-between text-[13px] opacity-70"><span>Livraison</span><span>{!freeFrom || left <= 0 ? "Offerte" : "Calculée à la commande"}</span></p>}
                    <p className="mt-1 flex justify-between text-[15px]"><span>Total</span><strong>{eur(total)}</strong></p>
                    <span className="mt-3 flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold" style={{ background: accent, color: onAccent }}><Lock className="h-4 w-4" />Passer commande</span>
                    <PayBadges />
                    <p className="mt-2 text-center text-[11px] opacity-55">Aperçu : le vrai paiement se fait sur ta boutique Shopify.</p>
                  </div>
                </>
              );
            })() : (
              <div className="grid flex-1 place-items-center p-6 text-center"><div><p className="text-sm opacity-70">Ton panier est vide.</p><button type="button" onClick={() => { setCartOpen(false); go("produit"); }} className="mt-4 rounded-full px-5 py-3 text-sm font-semibold" style={{ background: accent, color: onAccent }}>Voir le produit</button></div></div>
            )}
          </aside>
        </div>
      )}

      {footer && (
        <footer className={cn("flex flex-wrap items-center justify-between gap-3 py-8 text-[12px]", pad)} style={{ background: primary, color: background }}>
          <span className={cn("text-lg", H)}>{plan.brand.name}</span>
          <span className="opacity-70">© {plan.brand.name} · {plan.brand.tagline}</span>
        </footer>
      )}
    </div>
  );
}

// Miniature (aperçu réduit) pour les cartes.
export function StoreThumb({ store, className }: { store: Store; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // Les vraies photos de la boutique dans la vignette (pas seulement ses couleurs).
  const assets = useApi(() => (store.plan ? api.listAssets(store.id) : Promise.resolve({ assets: [] as Asset[] })), [store.id, store.updatedAt, !!store.plan]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => el.style.setProperty("--thumb-scale", String(e.contentRect.width / 1000)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("relative aspect-[16/10] overflow-hidden rounded-[10px] border border-white/[0.08]", className)} style={{ background: store.theme.colors.background }}>
      {store.plan ? (
        <div className="pointer-events-none absolute left-0 top-0 w-[1000px] origin-top-left" style={{ transform: "scale(var(--thumb-scale, 0.3))" }}>
          <StorePreview store={store} device="desktop" assets={assets.data?.assets} animate={false} />
        </div>
      ) : (
        <div className="grid h-full place-items-center bg-bg-3">
          <div className="h-2 w-24 animate-shimmer rounded bg-[linear-gradient(90deg,rgb(255_255_255/0.05),rgb(0_166_118/0.4),rgb(255_255_255/0.05))] bg-[length:200%_100%]" />
        </div>
      )}
    </div>
  );
}

// Même rendu que les bandeaux du thème Shopify : un style d'écriture différent par texte.
function MarqueeText({ text, kind, fg, accent, heading }: { text: string; kind: string; fg: string; accent?: string; heading: string }) {
  const style: React.CSSProperties =
    kind === "italic" ? { fontFamily: `'${heading}', Georgia, serif`, fontStyle: "italic", fontWeight: 400, fontSize: "1.22em" }
    : kind === "outline" ? { color: "transparent", WebkitTextStroke: `1.2px ${fg}`, fontFamily: `'${heading}', system-ui, sans-serif`, fontWeight: 700, fontSize: "1.12em" }
    : kind === "accent" ? (accent ? { color: accent, fontWeight: 800 } : { textDecoration: "underline", textUnderlineOffset: 4 })
    : kind === "caps" ? { textTransform: "uppercase", letterSpacing: ".14em", fontSize: ".84em", fontWeight: 700 }
    : kind === "pill" ? { padding: "6px 14px", borderRadius: 999, background: `${fg}1a` }
    : {};
  return <span style={style}>{text}</span>;
}
