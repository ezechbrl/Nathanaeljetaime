"use client";

import Link from "next/link";
import { Check, Pipette, Play, RotateCcw, ShoppingBag, Sparkles, Star, Truck, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/app/AppContext";
import { PayLogos } from "@/components/app/PayLogos";
import { StorePreview, type PreviewPage } from "@/components/app/StorePreview";
import { Quiz, type DemoProduct } from "@/components/site/Quiz";
import * as api from "@/lib/api/client";
import { useApi } from "@/lib/api/hooks";
import type { Store } from "@/lib/api/types";
import { deliveryWindow } from "@/lib/store-delivery";
import { onColor } from "@/lib/store-style";

// Démo pour les vidéos marketing (réservée au compte d'Ezechiel) : un quiz court, une animation de création,
// puis une de ses vraies boutiques déjà créées, qui se visite toute seule. Rien n'est généré, rien n'est payé,
// rien n'entre dans les stats.
const BUILD_MS = 9_000; // rapide pour une vidéo, assez long pour voir chaque animation
const HOLD_MS = 1_200; // la boutique finie reste un instant à l'écran (le produit vient d'entrer dans le panier)
const stepsFor = (fromProduct: boolean) => ["Analyse de ton marché", "Nom de ta marque", "Photos de ton produit", fromProduct ? "Couleurs tirées de ton produit" : "Couleurs de ta marque", "Textes qui donnent envie d'acheter", "Vrais avis clients", "Offres par lot et livraison", "Paiement et animations"];

export default function DemoPage() {
  const { user, stores } = useApp();
  const ready = useMemo(() => stores.filter((s) => s.plan), [stores]);
  const [pick, setPick] = useState<string>("");
  const [phase, setPhase] = useState<"quiz" | "build" | "done">("quiz");
  const [run, setRun] = useState(0);
  useEffect(() => { if (!pick && ready.length) setPick(ready[Math.floor(Math.random() * ready.length)].id); }, [ready, pick]);
  const store = ready.find((s) => s.id === pick) ?? null;
  // Produits proposés dans le quiz de la démo : ceux de tes vraies boutiques, avec leur photo produit.
  const [products, setProducts] = useState<DemoProduct[]>([]);
  // Produits gardés sur l'appareil : affichés tout de suite, puis remplacés par la version à jour.
  useEffect(() => { try { const c = JSON.parse(localStorage.getItem("vg-demo-products") ?? "[]") as DemoProduct[]; if (c.length) setProducts((cur) => (cur.length ? cur : c)); } catch {} }, []);
  useEffect(() => {
    let alive = true;
    Promise.all(ready.map(async (s) => {
      const photo = await api.listAssets(s.id).then((r) => r.assets.find((a) => a.kind === "product")?.url ?? r.assets[0]?.url, () => undefined);
      return { id: s.id, name: s.plan?.product?.title || s.name, hint: `Boutique ${s.name}`, photo: photo ?? s.teaser?.image ?? undefined };
    })).then((list) => { if (alive && list.length) { setProducts(list); try { localStorage.setItem("vg-demo-products", JSON.stringify(list)); } catch {} } });
    return () => { alive = false; };
  }, [ready]);

  if (!user.isOwner) return <p className="p-8 text-fg-muted">Page réservée.</p>;
  return (
    <div className="min-h-dvh">
      {/* Sortir de la démo (sinon il faut relancer l'application). */}
      <Link href="/ventes" className="fixed bottom-24 left-3 z-50 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white/70 backdrop-blur hover:bg-black/70 hover:text-white" aria-label="Quitter la démo"><X className="h-4 w-4" /></Link>
      {phase === "quiz" && (
        <>
          {/* Réglage discret avant de filmer : la boutique montrée à la fin. */}
          <div className="flex flex-wrap items-center justify-end gap-2 px-5 pt-4 text-xs text-fg-faint">
            <label htmlFor="demo-store">Boutique montrée à la fin :</label>
            <select id="demo-store" value={pick} onChange={(e) => setPick(e.target.value)} className="rounded-ctl border border-white/10 bg-black/30 px-2 py-1 text-fg-muted">
              {ready.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <Quiz key={run} demo demoProducts={products} onDemoPick={setPick} onFinish={async () => { setPhase("build"); }} />
        </>
      )}
      {phase === "build" && <Build store={store} photo={products.find((x) => x.id === pick)?.photo} onDone={() => setPhase("done")} />}
      {phase === "done" && store && <Reveal store={store} onAgain={() => { setPhase("quiz"); setRun((n) => n + 1); }} />}
      {phase === "done" && !store && <p className="p-8 text-fg-muted">Aucune boutique terminée à montrer.</p>}
    </div>
  );
}

// Petits outils d'affichage (prix en euros, dates de livraison en jours ouvrés, comme sur la fiche produit).
const eur = (v: number | string) => {
  const n = typeof v === "number" ? v : /^\d+(?:[.,]\d+)?$/.test(v.trim()) ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) ? n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" }) : String(v);
};
function addWorkdays(n: number) { const d = new Date(); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; }
const shortDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

// Note qui monte de 0 jusqu'à la vraie note de la boutique quand elle apparaît.
function CountUp({ to, on }: { to: number; on: boolean }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 1000); setV(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, to]);
  return <>{v.toFixed(1).replace(".", ",")}</>;
}

// Écran de création (vidéo) : la vraie boutique choisie se monte pièce par pièce dans un téléphone, avec les
// animations des boutiques Vigenia : nom tapé, photo, couleur prise sur le produit à la pipette, textes, étoiles
// qui apparaissent une à une et note qui monte, délai de livraison qui se remplit, moyens de paiement, puis un
// appui sur « Ajouter au panier » et le produit qui s'envole dans le panier. Toucher l'écran fait aller à la fin.
function Build({ store, photo, onDone }: { store: Store | null; photo?: string; onDone: () => void }) {
  const [p, setP] = useState(0);
  const done = useRef(false);
  const timer = useRef(0);
  // onDone change à chaque rendu de la page : on garde le dernier sans relancer la minuterie (la barre ne repart pas de zéro).
  const doneCb = useRef(onDone);
  useEffect(() => { doneCb.current = onDone; }, [onDone]);
  const finish = useCallback((hold: number) => { if (!done.current) { done.current = true; window.setTimeout(() => doneCb.current(), hold); } }, []);
  useEffect(() => {
    const t0 = Date.now();
    timer.current = window.setInterval(() => {
      // Démarrage rapide puis léger ralenti à la fin : ça paraît plus vivant qu'une barre régulière.
      const x = Math.min(1, (Date.now() - t0) / BUILD_MS);
      const v = Math.round((1 - Math.pow(1 - x, 1.6)) * 100);
      setP(v);
      if (v >= 100) { window.clearInterval(timer.current); finish(HOLD_MS); }
    }, 50);
    return () => window.clearInterval(timer.current);
  }, [finish]);

  const plan = store?.plan;
  const c = store?.theme?.colors ?? { primary: "#14b886", accent: "#3dff9a", background: "#0f1412" };
  const pc = store?.theme?.productColor;
  const steps = stepsFor(!!pc);
  const step = Math.min(steps.length - 1, Math.floor((p / 100) * steps.length));
  const name = store?.name ?? "Ta boutique";
  const typed = name.slice(0, Math.ceil(Math.min(1, Math.max(0, (p - 12.5) / 10)) * name.length));
  const title = plan?.product?.title || store?.teaser?.productTitle || "";
  const price = String(plan?.product?.price || store?.teaser?.price || "");
  const priceN = Number(price.replace(",", ".")) || 0;
  const cmp = Number(plan?.product?.compareAtPrice) || 0;
  const perks = (plan?.product?.bulletPoints?.length ? plan.product.bulletPoints : (store?.teaser?.benefits ?? []).map((b) => b.title)).slice(0, 3);
  const reviews = plan?.reviews && plan.reviews.average >= 1 ? plan.reviews : null;
  // Offres par lot de la boutique (au moins deux) : la plus avantageuse se sélectionne toute seule, comme un client.
  const allBundles = plan?.product?.bundles ?? [];
  const bundles = allBundles.length > 1 ? allBundles.slice(0, 3) : [];
  const badged = bundles.findIndex((b) => b.badge && b.quantity > 1);
  const best = badged > 0 ? badged : bundles.reduce((bi, b, i) => (b.discountPercent > bundles[bi].discountPercent ? i : bi), 0);
  const sel = bundles.length && p >= 84 ? best : 0;
  const lot = (i: number) => priceN * bundles[i].quantity * (1 - bundles[i].discountPercent / 100);
  const qty = bundles[sel]?.quantity ?? 1;
  // Délai de livraison seulement s'il est écrit dans la boutique (comme sur la vraie fiche produit).
  const eta = plan ? deliveryWindow(plan) : null;
  const [etaMin, etaMax] = [eta?.min, eta?.max];
  const dates = useMemo(() => (etaMax ? { a: addWorkdays(Math.min(etaMin ?? etaMax, etaMax)), z: addWorkdays(etaMax) } : null), [etaMin, etaMax]);
  const onAccent = onColor(c.accent);
  // Couleurs : gris tant que la boutique n'a pas ses couleurs, puis celles de la boutique.
  const colored = p >= (pc ? 45 : 37.5);
  const picking = p >= 37.5 && p < 60;
  const ink = colored ? c.primary : "#8a8a8a";
  const show = (at: number) => (p >= at ? "opacity-100 translate-y-0 scale-100" : "pointer-events-none opacity-0 translate-y-3 scale-95");

  // Appui sur « Ajouter au panier » puis envol de la photo jusqu'au panier (comme dans les boutiques).
  const screenRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLSpanElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  useEffect(() => {
    const feed = feedRef.current, scr = screenRef.current;
    if (!feed || !scr) return;
    let bottom = 0;
    feed.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => { if (p >= Number(el.dataset.at)) bottom = Math.max(bottom, el.offsetTop + el.offsetHeight); });
    setShift(Math.max(0, bottom - (scr.clientHeight - 40 - 14)));
  }, [p]);
  const [released, setReleased] = useState(false);
  const [added, setAdded] = useState(false);
  const tap = p >= 93;
  useEffect(() => {
    if (!tap) return;
    const t = window.setTimeout(() => {
      setReleased(true);
      const scr = screenRef.current, ph = photoRef.current, cart = cartRef.current;
      if (!scr || !ph || !cart || !photo || matchMedia("(prefers-reduced-motion: reduce)").matches) { setAdded(true); return; }
      const s = scr.getBoundingClientRect(), a = ph.getBoundingClientRect(), b = cart.getBoundingClientRect();
      const size = 64;
      // Départ au milieu de la partie visible de la photo (elle peut être en partie remontée sous l'en-tête).
      const cx = a.left + a.width / 2, cy = (Math.max(a.top, s.top + 40) + a.bottom) / 2;
      const lift = Math.max(0, Math.min(50, (cy - s.top - 40 - size / 2) * 0.6));
      const el = document.createElement("img");
      el.src = photo;
      el.alt = "";
      Object.assign(el.style, { position: "absolute", left: `${cx - s.left - size / 2}px`, top: `${cy - s.top - size / 2}px`, width: `${size}px`, height: `${size}px`, objectFit: "cover", borderRadius: "14px", zIndex: "20", pointerEvents: "none", boxShadow: "0 12px 30px -8px rgba(0,0,0,.45)" });
      scr.appendChild(el);
      const dx = b.left + b.width / 2 - cx, dy = b.top + b.height / 2 - cy;
      el.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx * 0.35}px,${dy * 0.35 - lift}px) scale(.8) rotate(-8deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px,${dy}px) scale(.25)`, opacity: 0.6, borderRadius: "50%" },
      ], { duration: 800, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }).onfinish = () => {
        el.remove();
        cart.animate([{ transform: "scale(1)" }, { transform: "scale(1.35) rotate(-10deg)" }, { transform: "scale(1)" }], { duration: 450, easing: "cubic-bezier(.34,1.56,.64,1)" });
        setAdded(true);
      };
    }, 200);
    return () => window.clearTimeout(t);
  }, [tap]); // eslint-disable-line react-hooks/exhaustive-deps

  const skip = () => { window.clearInterval(timer.current); setP(100); finish(1400); }; // le temps de voir le produit entrer dans le panier
  return (
    <div onClick={skip} className="mx-auto flex min-h-[86vh] max-w-[980px] cursor-pointer flex-col items-center justify-center gap-5 px-5 py-5 lg:flex-row lg:gap-14 lg:py-8">
      <div className="w-full max-w-md text-center lg:text-left">
        {/* Le nom du site en grand, pour qu'on le retienne dans la vidéo. */}
        <p className="text-[clamp(2rem,1.4rem+2.4vw,3rem)] font-bold leading-none tracking-[-0.04em] text-white">vigenia<span className="text-[#3dff9a]">.com</span></p>
        <h1 className="mt-3 text-[clamp(1.6rem,1.3rem+2vw,2.6rem)] font-semibold tracking-[-0.03em] lg:mt-4">On construit ta <span className="serif-accent">boutique</span></h1>
        <div className="mt-4 flex items-center gap-3 lg:mt-5">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[linear-gradient(90deg,#14b886,#3dff9a)] transition-[width] duration-100" style={{ width: `${p}%` }} /></div>
          <span className="w-12 text-right text-lg font-semibold tabular-nums">{p}%</span>
        </div>
        {/* Téléphone : seulement l'étape en cours (la boutique qui se monte reste entière à l'écran). */}
        <p key={step} className="mt-3 flex items-center justify-center gap-2 text-[15px] font-medium [animation:rise_.35s_ease-out_both] lg:hidden">
          {p >= 100 ? <Check className="h-4 w-4 text-[#3dff9a]" strokeWidth={3} /> : <Sparkles className="h-4 w-4 animate-pulse text-[#3dff9a]" />}{p >= 100 ? "Ta boutique est prête" : steps[step]}
        </p>
        <ul className="mt-5 hidden space-y-1.5 text-left lg:block">
          {steps.map((s, i) => (
            <li key={s} className={`flex items-center gap-3 rounded-[12px] border px-3.5 py-2 text-[14px] transition-all duration-300 ${i < step || p >= 100 ? "border-[#14b886]/40 bg-[#14b886]/10" : i === step ? "scale-[1.02] border-white/25 bg-white/[0.06]" : "border-white/[0.06] text-fg-faint"}`}>
              <span className={`grid h-5 w-5 place-items-center rounded-full ${i < step || p >= 100 ? "bg-[#14b886] text-white" : "border border-white/20"}`}>{i < step || p >= 100 ? <Check className="h-3 w-3" strokeWidth={3} /> : i === step ? <Sparkles className="h-3 w-3 animate-pulse text-[#3dff9a]" /> : null}</span>
              {s}
            </li>
          ))}
        </ul>
      </div>

      {/* La boutique qui se monte, dans un téléphone. */}
      <div className="relative w-[270px] shrink-0">
        <div aria-hidden className="absolute -inset-8 rounded-full blur-3xl" style={{ background: `radial-gradient(closest-side, ${c.accent}40, transparent)` }} />
        <div className="relative overflow-hidden rounded-[34px] border-[7px] border-[#111] bg-[#111] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)]">
          <div ref={screenRef} className="relative h-[500px] overflow-hidden rounded-[26px] transition-colors duration-700 sm:h-[548px]" style={{ background: colored ? c.background : "#f4f4f4" }}>
            <div className="relative z-10 flex h-10 items-center justify-between px-3.5 text-[15px] font-bold tracking-tight transition-colors duration-700" style={{ background: colored ? c.primary : "#e5e5e5", color: colored ? c.background : "#999" }}>
              <span className="min-w-0 truncate">{typed}<span className={p < 22.5 ? "ml-0.5 animate-pulse" : "hidden"}>|</span></span>
              <span ref={cartRef} className="relative ml-2 shrink-0">
                <ShoppingBag className="h-[18px] w-[18px]" />
                {added && <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full text-[9px] font-bold [animation:pop_.4s_cubic-bezier(.34,1.56,.64,1)_both]" style={{ background: c.accent, color: onAccent }}>{qty}</span>}
              </span>
            </div>
            {/* Chaque pièce a son moment (data-at, en %) ; l'écran défile tout seul quand la boutique dépasse. */}
            <div ref={feedRef} className="relative transition-transform duration-700 ease-out" style={{ transform: `translateY(${-shift}px)` }}>
            <div ref={photoRef} data-at={25} className={`relative mx-3 mt-3 h-[150px] overflow-hidden rounded-[16px] bg-black/5 transition-all duration-700 sm:h-[172px] ${show(25)}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photo && <img src={photo} alt="" className="h-full w-full object-cover" />}
              {/* Couleur prise sur le produit (méthode de la pipette), ou couleurs de la marque si le produit est neutre. */}
              {picking && (pc ? (
                <>
                  <span className="absolute left-1/2 top-[46%] -ml-6 -mt-6 h-12 w-12 rounded-full border-[3px] border-white shadow-lg [animation:pop_.35s_.45s_cubic-bezier(.34,1.56,.64,1)_both]" style={{ background: pc }} />
                  <Pipette className="absolute left-1/2 top-[46%] -mt-7 h-7 w-7 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,.55)] [animation:demo-pick_.6s_ease-out_both]" />
                  <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-black [animation:chip-in_.4s_.5s_both]"><i className="h-2.5 w-2.5 rounded-full" style={{ background: pc }} />Couleur du produit</span>
                </>
              ) : (
                <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-black [animation:chip-in_.4s_both]">
                  {[c.primary, c.accent, c.background].map((col, i) => <i key={i} className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10" style={{ background: col }} />)}<span className="ml-0.5">Couleurs de ta marque</span>
                </span>
              ))}
            </div>
            <div data-at={50} className={`mx-3 mt-2.5 transition-all duration-500 ${show(50)}`} style={{ color: ink }}>
              <p className="line-clamp-2 text-[14px] font-semibold leading-tight">{title}</p>
              {reviews && (
                <p className={`mt-1 flex items-center gap-1 text-[10.5px] transition-opacity duration-300 ${p >= 62.5 ? "opacity-100" : "opacity-0"}`}>
                  <span className="flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`h-3 w-3 fill-current ${p >= 62.5 ? "[animation:pop_.45s_cubic-bezier(.34,1.56,.64,1)_both]" : "opacity-0"}`} style={{ animationDelay: `${i * 90}ms`, color: reviews.average >= i - 0.5 ? "#f5b301" : "rgba(0,0,0,.18)" }} />)}</span>
                  <strong><CountUp to={reviews.average} on={p >= 62.5} /></strong>
                  {reviews.total > 0 && <span className="opacity-70">· {reviews.total.toLocaleString("fr-FR")} avis</span>}
                </p>
              )}
              {price && (
                <p className="mt-1 flex items-center gap-1.5 text-[14px] font-bold">
                  {eur(price)}
                  {cmp > priceN && priceN > 0 && <><s className="text-[11px] font-normal opacity-50">{eur(cmp)}</s><span className="rounded-full px-1.5 py-px text-[9.5px]" style={{ background: c.accent, color: onAccent }}>-{Math.round((1 - priceN / cmp) * 100)} %</span></>}
                </p>
              )}
            </div>
            <ul data-at={54} className={`mx-3 mt-2 space-y-1 transition-all duration-500 ${show(54)}`}>
              {perks.map((t) => <li key={t} className="flex items-start gap-1.5 text-[11px] leading-snug" style={{ color: ink }}><Check className="mt-px h-3 w-3 shrink-0" strokeWidth={3} style={{ color: c.accent }} /><span className="line-clamp-1">{t}</span></li>)}
            </ul>
            {bundles.length > 0 && priceN > 0 && (
              <div data-at={75} className={`mx-3 mt-3 space-y-2 transition-all duration-500 ${show(75)}`} style={{ color: ink }}>
                {bundles.map((b, i) => {
                  const full = (cmp > priceN ? cmp : priceN) * b.quantity;
                  const on = i === sel;
                  return (
                    <div key={i} className="relative flex items-center gap-2 rounded-[10px] border-[1.5px] px-2.5 py-1.5 transition-all duration-300" style={{ borderColor: on ? c.accent : `${c.primary}29`, background: on ? `${c.accent}17` : "transparent", boxShadow: on ? `0 0 0 1px ${c.accent}` : undefined }}>
                      {b.badge && <span className="absolute -top-2 right-2 rounded-full px-1.5 text-[8px] font-bold uppercase leading-[14px] tracking-wide" style={{ background: c.primary, color: c.background }}>{b.badge}</span>}
                      <span className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border-[1.5px]" style={{ borderColor: on ? c.accent : `${c.primary}55` }}>{on && <i className="h-1.5 w-1.5 rounded-full" style={{ background: c.accent }} />}</span>
                      <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">{b.label}</span>
                      <span className="text-right text-[11px] font-bold leading-tight">{eur(lot(i))}{full > lot(i) + 0.01 && <s className="block text-[9px] font-normal opacity-50">{eur(full)}</s>}</span>
                      {on && i > 0 && <span className="pointer-events-none absolute left-2 top-1/2 -mt-3 h-6 w-6 rounded-full [animation:ring-out_.6s_ease-out_both]" style={{ background: `${c.accent}66` }} />}
                    </div>
                  );
                })}
              </div>
            )}
            {dates && (
              <div data-at={79} className={`mx-3 mt-2.5 rounded-[12px] border px-2.5 py-2 transition-all duration-500 ${show(79)}`} style={{ borderColor: `${c.accent}55`, background: `${c.accent}14`, color: ink }}>
                <p className="flex items-center gap-1.5 text-[10.5px]"><Truck className="h-3.5 w-3.5 shrink-0" style={{ color: c.accent }} />Chez toi {dates.a.toDateString() === dates.z.toDateString() ? `le ${shortDate(dates.z)}` : `entre le ${shortDate(dates.a)} et le ${shortDate(dates.z)}`}</p>
                <div className="relative mx-1.5 mt-2 h-[3px] rounded-full" style={{ background: `${c.primary}22` }}>
                  <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: p >= 81 ? "100%" : "0%", background: c.accent, transition: "width 1.1s cubic-bezier(.65,0,.35,1)" }} />
                  {[0, 50, 100].map((l, i) => <span key={l} className="absolute top-1/2 -ml-[5px] -mt-[5px] h-2.5 w-2.5 rounded-full border-2" style={{ left: `${l}%`, background: c.background, borderColor: p >= 81 ? c.accent : `${c.primary}33`, transition: `border-color .3s ${0.1 + i * 0.45}s` }} />)}
                </div>
                <div className="mt-1.5 flex justify-between text-[8.5px] font-semibold"><span>Commandé</span><span>Expédié</span><span>Chez toi</span></div>
              </div>
            )}
            <div data-at={87.5} className={`relative mx-3 mt-2.5 transition-all duration-500 ${show(87.5)}`}>
              <div className="relative overflow-hidden rounded-full py-2.5 text-center text-[13px] font-bold" style={{ background: added ? c.primary : c.accent, color: added ? c.background : onAccent, transform: tap && !released ? "scale(.95)" : undefined, transition: "transform .15s, background-color .3s", boxShadow: `0 10px 22px -10px ${c.accent}` }}>
                {added ? "Ajouté au panier ✓" : `Ajouter au panier${bundles.length && priceN > 0 ? ` — ${eur(lot(sel))}` : ""}`}
                {tap && <span className="pointer-events-none absolute left-1/2 top-1/2 -ml-5 -mt-5 h-10 w-10 rounded-full bg-white/60 [animation:ring-out_.6s_ease-out_both]" />}
              </div>
            </div>
            <div data-at={89} className={`mx-3 mt-2 pb-1 transition-all duration-500 ${show(89)}`}><PayLogos className="!gap-1 [&>span]:h-[16px] [&>span]:w-[25px] [&_svg]:h-[16px] [&_svg]:w-[25px]" /></div>
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-fg-faint">Touche l&apos;écran pour passer</p>
      </div>
    </div>
  );
}

// Fin de la démo : la vraie boutique, qui se visite toute seule pour la vidéo (accueil qui défile, fiche produit,
// délai de livraison, ajout au panier). Toucher ou faire défiler l'aperçu arrête la visite et rend la main.
function Reveal({ store, onAgain }: { store: Store; onAgain: () => void }) {
  const assets = useApi(() => api.listAssets(store.id), [store.id]);
  const box = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<PreviewPage>("accueil");
  const [touring, setTouring] = useState(true);
  const [replays, setReplays] = useState(0);
  const ready = !assets.loading;
  useEffect(() => {
    const el = box.current;
    if (!touring || !ready || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = false;
    let raf = 0;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((r) => { timers.push(window.setTimeout(r, ms)); });
    // Défilement doux (lent au début et à la fin), comme un doigt qui fait défiler.
    const glide = (to: number, ms: number) => new Promise<void>((r) => {
      const from = el.scrollTop, t0 = performance.now();
      const frame = (t: number) => {
        if (stop) return r();
        const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        el.scrollTop = from + (to - from) * e;
        if (k < 1) raf = requestAnimationFrame(frame); else r();
      };
      raf = requestAnimationFrame(frame);
    });
    (async () => {
      await wait(1800); if (stop) return;
      await glide(Math.min(el.scrollHeight - el.clientHeight, el.clientHeight * 2.6), 6500); if (stop) return;
      await wait(400); if (stop) return;
      setPage("produit");
      el.scrollTop = 0;
      await wait(1800); if (stop) return;
      const btn = el.querySelector<HTMLElement>("[data-sp-add]");
      if (btn) {
        const y = el.scrollTop + btn.getBoundingClientRect().top - el.getBoundingClientRect().top - el.clientHeight * 0.62;
        await glide(Math.max(0, y), 1600); if (stop) return;
        await wait(1500); if (stop) return;
        btn.click();
      }
      await wait(3000);
      if (!stop) setTouring(false);
    })();
    const halt = () => { stop = true; setTouring(false); };
    el.addEventListener("wheel", halt, { passive: true });
    el.addEventListener("touchstart", halt, { passive: true });
    el.addEventListener("pointerdown", halt);
    return () => {
      stop = true;
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", halt);
      el.removeEventListener("touchstart", halt);
      el.removeEventListener("pointerdown", halt);
    };
  }, [touring, ready, replays]);
  const replay = () => { setReplays((n) => n + 1); setPage("accueil"); box.current?.scrollTo({ top: 0 }); setTouring(true); };
  return (
    <div className="px-4 pb-16 pt-8 sm:px-8 [animation:fade-in_.5s_ease-out_both]">
      <div className="mx-auto max-w-[1100px] text-center">
        <p className="text-[clamp(2rem,1.4rem+2.4vw,3rem)] font-bold leading-none tracking-[-0.04em] text-white">vigenia<span className="text-[#3dff9a]">.com</span></p>
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-[#14b886]">C'est prêt 🎉</p>
        <h1 className="mt-2 text-[clamp(1.9rem,1.3rem+2vw,2.8rem)] font-semibold tracking-[-0.03em]">Ta boutique <span className="serif-accent">{store.name}</span> est prête</h1>
        <div className="mt-8 overflow-hidden rounded-[16px] border border-white/10 bg-white text-left shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)]">
          <div ref={box} className="max-h-[75vh] overflow-y-auto"><StorePreview key={replays} store={store} assets={assets.data?.assets} page={page} onPageChange={setPage} /></div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-fg-muted">
          <button type="button" onClick={replay} className="inline-flex items-center gap-2 hover:text-white"><Play className="h-4 w-4" /> Revoir la visite</button>
          <button type="button" onClick={onAgain} className="inline-flex items-center gap-2 hover:text-white"><RotateCcw className="h-4 w-4" /> Recommencer la démo</button>
        </div>
      </div>
    </div>
  );
}
