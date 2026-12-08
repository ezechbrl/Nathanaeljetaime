"use client";

import { Check, CreditCard, Headphones, Rocket, ShieldCheck, ShoppingBag, Sparkles, Star, Timer, X, Zap } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { PAID_PLANS, QUARTER, SINGLE, SINGLE_FEATURES, SINGLE_MISSING, WAITLIST_PRICES, euro, showBarred, withOffer, type Plan, type PlanFeature } from "@/lib/content/pricing";

export type Interval = "month" | "quarter" | "year";

// Fond « aurore » vert, commun à la page Tarifs et à l'écran d'abonnement.
export function AuroraBackground({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden bg-[#0d0d0d]", className)}>
      <div className="absolute inset-0 [background:repeating-linear-gradient(90deg,transparent_0_79px,rgb(255_255_255/0.03)_79px_80px)]" />
    </div>
  );
}

export function IntervalToggle({ value, onChange }: { value: Interval; onChange: (v: Interval) => void }) {
  return (
    <div className="mx-auto flex w-fit items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1 text-[13px] font-semibold backdrop-blur" role="radiogroup" aria-label="Période">
      {(["month", "year"] as const).map((v) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={cn("rounded-full px-4 py-1.5 transition-colors", value === v ? "bg-white glow-hover text-[#03140d]" : "text-fg-muted hover:text-fg")}>
          {v === "month" ? "Mensuel" : "Annuel"}
        </button>
      ))}
      <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[12px] text-white/80">−{Math.round((1 - PAID_PLANS[0].yearly / (PAID_PLANS[0].monthly * 12)) * 100)} % à l'année</span>
    </div>
  );
}

// Prix payé à chaque période (mois ou an) ; avec une offre, `was` est le prix normal (barré).
// `waitlist` : prix réservé aux inscrits de la liste d'attente (plus bas que l'offre de lancement).
export function planPrice(plan: Plan, interval: Interval, offer = false, waitlist = false) {
  // 3 mois (Starter seulement) : barré = 3 mois payés au mois (comparaison réelle entre nos formules).
  if (interval === "quarter") return { billed: QUARTER.price, was: plan.monthly * 3 };
  const billed = interval === "year" ? plan.yearly : plan.monthly;
  if (offer && waitlist && plan.id !== "free") return { billed: WAITLIST_PRICES[plan.id][interval === "year" ? "yearly" : "monthly"], was: withOffer(billed) }; // barré : le prix des autres (offre de lancement)
  // Prix barré : l'ancien prix réellement payé (39 € / 79 € par mois), pendant 30 jours seulement.
  // À l'année : on barre le prix de 12 mois payés au mois (comparaison réelle entre nos deux formules, pas un ancien prix).
  if (interval === "year") return { billed: withOffer(billed), was: plan.monthly * 12 > billed ? plan.monthly * 12 : null };
  return { billed: withOffer(billed), was: plan.was && showBarred() ? plan.was : null };
}

// Temps restant avant `endsAt`, mis à jour chaque seconde (null une fois écoulé).
export function useCountdown(endsAt: string | null | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!endsAt) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [endsAt]);
  if (!endsAt) return null;
  const left = Math.max(0, new Date(endsAt).getTime() - now);
  if (!left) return null;
  const s = Math.floor(left / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return { h: pad(Math.floor(s / 3600)), m: pad(Math.floor((s % 3600) / 60)), s: pad(s % 60) };
}

export type Left = NonNullable<ReturnType<typeof useCountdown>>;

// Bandeau de l'offre de bienvenue (24 h après l'inscription), avec le compte à rebours.
export function OfferBanner({ left, waitlist = false }: { left: Left; waitlist?: boolean }) {
  return (
    <div className="mx-auto flex max-w-[760px] flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/15 bg-white/[0.04] px-5 py-3 backdrop-blur">
      <div>
        <p className="text-[16px] font-bold uppercase tracking-[0.04em] text-white">{waitlist ? `Prix spécial : ${euro(WAITLIST_PRICES.pro.monthly)}/mois à vie` : `Offre de bienvenue : « Ma boutique » à ${euro(SINGLE.offer)} au lieu de ${euro(SINGLE.price)}`}</p>
        <p className="text-[12.5px] text-fg-muted">{waitlist ? "Rien que pour toi. Abonne-toi avant la fin du compteur : ce prix reste le tien tant que tu restes abonné." : "Paiement unique, sans abonnement, valable jusqu'à la fin du compteur."}</p>
      </div>
      <div className="flex items-end gap-1.5 font-semibold tabular-nums" aria-label={`Il reste ${left.h} heures ${left.m} minutes`}>
        {[{ v: left.h, l: "heures" }, { v: left.m, l: "min" }, { v: left.s, l: "sec" }].map((u, i) => (
          <span key={u.l} className="flex items-end gap-1.5">
            {i > 0 && <span className="pb-4 text-xl text-fg-muted">:</span>}
            <span className="flex flex-col items-center"><span className="text-[1.7rem] leading-none text-white">{u.v}</span><span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-fg-faint">{u.l}</span></span>
          </span>
        ))}
      </div>
    </div>
  );
}

// Les deux offres côte à côte. `action` rend le bouton (paiement dans l'app, inscription sur le site).
// Chaque offre a sa couleur et son icône, pour les reconnaître d'un coup d'œil :
// Starter vert (mis en avant), Pro bleu, Ma boutique jaune doux.
type Tone = "green" | "blue" | "yellow";
const TONE: Record<Tone, { border: string; badge: string; tile: string; check: string; checkBg: string; text: string; inner: string }> = {
  green: { border: "bg-white/[0.03]", badge: "border-white/15 bg-white/[0.06] text-white/80", tile: "bg-white/[0.06] text-[#3dff9a]", check: "text-[#3dff9a]", checkBg: "bg-white/[0.06]", text: "text-[#3dff9a]", inner: "bg-white/[0.03]" },
  blue: { border: "bg-[linear-gradient(160deg,rgb(56_189_248/0.55),rgb(255_255_255/0.06)_50%,rgb(56_189_248/0.25))]", badge: "border-[#38bdf8]/35 bg-[#38bdf8]/10 text-[#bae6fd]", tile: "bg-[#38bdf8]/15 text-[#7dd3fc]", check: "text-[#7dd3fc]", checkBg: "bg-[#38bdf8]/15", text: "text-[#7dd3fc]", inner: "bg-[linear-gradient(180deg,rgb(10_32_44/0.88),rgb(4_14_20/0.93))]" },
  yellow: { border: "bg-[linear-gradient(160deg,rgb(253_224_71/0.5),rgb(255_255_255/0.06)_50%,rgb(253_224_71/0.22))]", badge: "border-[#fde047]/35 bg-[#fde047]/10 text-[#fef08a]", tile: "bg-[#fde047]/15 text-[#fde047]", check: "text-[#fde047]", checkBg: "bg-[#fde047]/15", text: "text-[#fef08a]", inner: "bg-[linear-gradient(180deg,rgb(36_34_14/0.86),rgb(14_14_6/0.93))]" },
};
const toneOf = (id: Plan["id"]): Tone => (id === "agency" ? "blue" : "green");
const PLAN_ICON = { pro: Rocket, agency: Zap } as Record<string, typeof Rocket>;

// `single` : la carte « Ma boutique » (paiement unique), ajoutée tout à droite, sur la même ligne.
export function PlanCards({ interval, action, left, offer = false, waitlist = false, single }: { interval: Interval; action: (plan: Plan, interval: Interval) => ReactNode; left?: Left | null; offer?: boolean; waitlist?: boolean; single?: ReactNode }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", single ? "lg:grid-cols-3" : null)}>
      {PAID_PLANS.map((plan) => {
        const { billed, was } = planPrice(plan, interval, offer || !!left, waitlist);
        const featured = plan.featured;
        const t = TONE[toneOf(plan.id)];
        const Icon = PLAN_ICON[plan.id] ?? Rocket;
        return (
          <div key={plan.id} className={cn("relative rounded-[22px] p-px", t.border)}>
            <div className={cn("flex h-full flex-col rounded-[21px] p-6 backdrop-blur-xl", t.inner)}>
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2.5 whitespace-nowrap text-[1.6rem] font-semibold tracking-[-0.02em]"><span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-[11px]", t.tile)}><Icon className="h-[18px] w-[18px]" /></span>{plan.name}</p>
                <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold", t.badge)}>{featured && <Sparkles className="h-3 w-3" />} {plan.badge}</span>
              </div>
              <p className="mt-2 text-[13.5px] leading-snug text-fg-muted">{plan.tagline}</p>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-1 gap-y-1">
                {was !== null && <span className="mr-1.5 whitespace-nowrap text-lg font-semibold text-fg-faint line-through decoration-[#ef4444] decoration-[3px] sm:text-xl">{euro(was)}</span>}
                <span className="whitespace-nowrap text-[2.4rem] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-[2.8rem]">{euro(billed)}</span>
                <span className="whitespace-nowrap text-sm text-fg-muted">{interval === "year" ? "/ an" : "/ mois"}</span>
                {was !== null && <span className="ml-1.5 self-center whitespace-nowrap rounded-full bg-[#f87171]/15 px-2 py-0.5 text-[12px] font-bold text-[#fca5a5]">−{Math.round((1 - billed / was) * 100)} %</span>}
              </p>
              {interval === "year" ? (
                <p className={cn("mt-2 text-[14px] font-medium leading-snug", t.text)}>
                  <span className="text-[16px] font-semibold text-white">≈ {(Math.round((billed / 12) * 10) / 10).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} € / mois</span>
                  <span className="block text-[12.5px] text-fg-muted">payé une fois par an</span>
                </p>
              ) : <p className={cn("mt-1.5 min-h-5 text-[14px] font-medium", t.text)}>Sans engagement</p>}
              {left && waitlist && <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[12px] font-semibold tabular-nums text-white/80"><Timer className="h-3.5 w-3.5" /> Ce prix encore {left.h}:{left.m}:{left.s}</p>}
              <div className="mt-5">{action(plan, interval)}</div>
              <div className="my-5 h-px bg-white/10" />
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-fg-faint">Ce qui est inclus</p>
              <ul className="mt-3 space-y-2.5 text-[14.5px]">
                {plan.features.map((f) => <FeatureItem key={typeof f === "string" ? f : f.text} f={f} tone={toneOf(plan.id)} />)}
              </ul>
              {/* Ce qui n'est que dans le Pro : grisé et barré. */}
              {plan.missing?.length ? (
                <ul className="mt-3 space-y-2.5 border-t border-white/[0.07] pt-3 text-[14.5px] text-fg-faint" aria-label="Non inclus, dans l'offre Pro">
                  {plan.missing.map((m) => (
                    <li key={m} className="flex gap-2.5"><span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-white/[0.06]"><X className="h-3 w-3" strokeWidth={3} /></span><span className="line-through decoration-white/30">{m}</span></li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        );
      })}
      {single}
    </div>
  );
}

// Une ligne d'offre ; au survol (ou au toucher sur téléphone), une petite bulle montre un aperçu réel.
function FeatureItem({ f, tone = "green" }: { f: PlanFeature; tone?: Tone }) {
  const [open, setOpen] = useState(false);
  const t = TONE[tone];
  const check = <span className={cn("mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full", t.checkBg)}><Check className={cn("h-3 w-3", t.check)} strokeWidth={3} /></span>;
  if (typeof f === "string") return <li className="flex gap-2.5">{check}{f}</li>;
  return (
    <li className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" onClick={() => setOpen((o) => !o)} onBlur={() => setOpen(false)} aria-expanded={open} className="flex w-full gap-2.5 text-left">
        {check}
        <span className="flex-1 underline decoration-white/40 decoration-dotted underline-offset-4">{f.text}</span>
      </button>
      {open && (
        <div role="tooltip" className="absolute bottom-full left-0 right-0 z-30 mb-2 rounded-[14px] border border-white/15 bg-[#0d0d0d]/95 p-2.5 backdrop-blur-xl [animation:fade-in_.15s_ease-out]">
          <FeaturePreview kind={f.preview} />
        </div>
      )}
    </li>
  );
}

function FeaturePreview({ kind }: { kind: Extract<PlanFeature, object>["preview"] }) {
  if (kind === "photos-pro") {
    return (
      <div>
        <div className="grid grid-cols-3 gap-1.5">
          {["/showcase/norde-scene.jpg", "/showcase/norde-detail.jpg", "/showcase/norde-packshot.jpg"].map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="Photo produit créée par l'IA de Vigenia" loading="lazy" className="aspect-square w-full rounded-[8px] object-cover" />
          ))}
        </div>
        <p className="mt-1.5 text-[11.5px] text-fg-muted">Mises en situation, détails, packshots : <span className="font-semibold text-white">300 / mois</span></p>
      </div>
    );
  }
  if (kind === "stores") {
    return (
      <div>
        <div className="grid grid-cols-2 gap-1.5">
          {[["/showcase/norde.jpg", "Nordé"], ["/showcase/macho.jpg", "Mâchô"]].map(([src, name]) => (
            <div key={name} className="overflow-hidden rounded-[8px] bg-white/[0.05]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <p className="px-2 py-1 text-[11.5px] font-semibold">{name} <span className="font-normal text-[#3dff9a]">· en ligne</span></p>
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-[11.5px] text-fg-muted">Plusieurs boutiques, un seul espace</p>
      </div>
    );
  }
  if (kind === "coach") {
    return (
      <div className="space-y-1.5 text-[12px]">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#3dff9a]">Idées pour vendre plus · aujourd'hui</p>
        {["Ajoute une réponse à « Est-ce que ça colle ? » sur l'accueil", "Mets le lot de 2 en avant sur la fiche produit"].map((t) => (
          <p key={t} className="rounded-[10px] bg-white/[0.05] px-3 py-2">{t} <span className="text-[#3dff9a]">· Appliquer avec l'IA →</span></p>
        ))}
      </div>
    );
  }
  if (kind === "photos") {
    return (
      <div>
        <div className="grid grid-cols-3 gap-1.5">
          {["/showcase/norde-white.jpg", "/showcase/norde.jpg", "/showcase/macho.jpg"].map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="Photo produit créée par l'IA de Vigenia" loading="lazy" className="aspect-square w-full rounded-[8px] object-cover" />
          ))}
        </div>
        <p className="mt-1.5 text-[11.5px] text-fg-muted">Créées par l'IA de Vigenia</p>
      </div>
    );
  }
  if (kind === "reviews") {
    return (
      <div className="space-y-1.5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#3dff9a]">Exemple d'avis importés</p>
        {[["Karim B.", "Le micro est super clair."], ["Julie M.", "Confortable même après 4 h de jeu."]].map(([n, t]) => (
          <div key={n} className="rounded-[10px] bg-white/[0.05] px-3 py-2 text-[12.5px]">
            <p className="flex items-center justify-between font-semibold">{n}<span className="flex text-[#fbbf24]">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3 w-3 fill-current" />)}</span></p>
            <p className="mt-0.5 text-fg-muted">« {t} »</p>
          </div>
        ))}

      </div>
    );
  }
  if (kind === "texts") {
    return (
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3dff9a]">Titre de l'accueil · casque gaming</p>
        <p className="mt-1 text-[17px] font-semibold leading-tight">Entends tout. Avant les autres.</p>
        <p className="mt-1 text-[12px] text-fg-muted">Son spatial, micro antibruit, 40 h d'autonomie.</p>

      </div>
    );
  }
  return (
    <div className="space-y-1.5 text-[12.5px]">
      {[["1 casque", "59,00 €", ""], ["Lot de 2", "100,30 €", "−15 %"], ["Lot de 3", "141,60 €", "−20 %"]].map(([l, p, d], i) => (
        <div key={l} className={cn("flex items-center justify-between rounded-[10px] border px-3 py-2", i === 1 ? "border-white/15 bg-white/[0.06]" : "border-white/10 bg-white/[0.03]")}>
          <span className="font-medium">{l}{d && <span className="ml-2 rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[10.5px] font-bold text-white/80">{d}</span>}</span>
          <span className="tabular-nums">{p}</span>
        </div>
      ))}
    </div>
  );
}

// Paiement unique « Ma boutique » : une boutique complète, sans abonnement (39 €, ancien prix 49 € barré).
// Même format que les cartes d'abonnement, tout à droite sur la même ligne, badge « Recommandé ».
export function SingleCard({ left, action }: { left?: Left | null; action: ReactNode }) {
  return (
    <div className={cn("relative rounded-[22px] p-px", TONE.yellow.border)}>
      <div className={cn("flex h-full flex-col rounded-[21px] p-6 backdrop-blur-xl", TONE.yellow.inner)}>
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2.5 whitespace-nowrap text-[1.6rem] font-semibold tracking-[-0.02em]"><span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-[11px]", TONE.yellow.tile)}><ShoppingBag className="h-[18px] w-[18px]" /></span>Ma boutique</p>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#fde047]/40 bg-[#fde047]/10 px-2.5 py-1 text-[11.5px] font-semibold text-[#fef08a]">Recommandé</span>
        </div>
        <p className="mt-2 text-[13.5px] leading-snug text-fg-muted">Tu veux juste ta boutique ? Tu paies une fois, elle est à toi pour toujours.</p>
        <p className="mt-4 flex flex-wrap items-baseline gap-x-1 gap-y-1">
          {showBarred() && <span className="mr-1.5 whitespace-nowrap text-lg font-semibold text-fg-faint line-through decoration-[#ef4444] decoration-[3px] sm:text-xl">{euro(SINGLE.was)}</span>}
          <span className="whitespace-nowrap text-[2.4rem] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-[2.8rem]">{euro(SINGLE.price)}</span>
          <span className="whitespace-nowrap text-sm text-fg-muted">une seule fois</span>
        </p>
        <p className="mt-1.5 min-h-5 text-[14px] font-medium text-[#fef08a]">Paiement unique, sans abonnement</p>
        <div className="mt-5">{action}</div>
        <div className="my-5 h-px bg-white/10" />
        <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-fg-faint">Ce qui est inclus</p>
        <ul className="mt-3 space-y-2.5 text-[14.5px]">
          {SINGLE_FEATURES.map((f) => <li key={f} className="flex gap-2.5"><span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#fde047]/15"><Check className="h-3 w-3 text-[#fde047]" strokeWidth={3} /></span>{f}</li>)}
        </ul>
        <ul className="mt-3 space-y-2.5 border-t border-white/[0.07] pt-3 text-[14.5px] text-fg-faint" aria-label="Non inclus, dans les abonnements">
          {SINGLE_MISSING.map((m) => <li key={m} className="flex gap-2.5"><span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-white/[0.06]"><X className="h-3 w-3" strokeWidth={3} /></span><span className="line-through decoration-white/30">{m}</span></li>)}
        </ul>
      </div>
    </div>
  );
}

// Réponses aux doutes les plus fréquents (« trop cher », « est-ce que ça marche ? »). Pas de prix Shopify : on renvoie au site officiel.
const BEFORE_PAYING: [string, string][] = [
  ["Shopify est-il compris ?", "Non. Vigenia crée ta boutique ; l'abonnement Shopify se prend à part, chez Shopify (prix sur shopify.com)."],
  ["Qu'est-ce que je reçois ?", "Ta boutique complète : textes, photos, fiche produit, FAQ, design à tes couleurs, et l'éditeur IA pour tout modifier."],
  ["Comment elle arrive sur Shopify ?", "Tu relies ton Shopify, puis on t'y envoie le produit et les pages ; le design s'installe pas à pas, avec un guide."],
  ["Et si j'arrête ?", "Ce qui est déjà sur ton Shopify reste à toi. Tu perds seulement l'accès à l'éditeur IA de Vigenia."],
];

export function TrustRow() {
  return (
    <>
    {/* Le prix remis en perspective : ordres de grandeur pour une boutique complète. */}
    <div className="mx-auto mt-6 grid max-w-[640px] grid-cols-3 overflow-hidden rounded-[16px] border border-white/10 text-center">
      {[["Une agence", "≈ 2 000 €", "et 3 semaines"], ["Un freelance", "≈ 500 €", "et 1 à 2 semaines"], ["Vigenia", `${euro(SINGLE.price)}`, "et 3 minutes"]].map(([who, price, time], i) => (
        <div key={who} className={cn("px-2 py-3", i === 2 ? "bg-white/[0.06]" : "bg-black/20", i > 0 && "border-l border-white/10")}>
          <p className={cn("text-[11.5px] font-semibold uppercase tracking-[0.08em]", i === 2 ? "text-[#3dff9a]" : "text-fg-faint")}>{who}</p>
          <p className={cn("mt-1 whitespace-nowrap text-[16px] font-bold tabular-nums sm:text-[20px]", i === 2 ? "text-white" : "text-fg-muted line-through decoration-[#ef4444]/70")}>{price}</p>
          <p className="text-[11.5px] text-fg-muted">{time}</p>
        </div>
      ))}
    </div>
    <p className="mt-2 text-center text-[11.5px] text-fg-faint">Ordres de grandeur pour une boutique Shopify complète. Avec Vigenia, l'IA la plus récente fait le travail, et tu peux tout modifier.</p>
    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] text-fg-muted">
      <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#3dff9a]" /> Annulation en 1 clic</span>
      <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[#3dff9a]" /> Paiement sécurisé par carte (Stripe)</span>
      <span className="inline-flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5 text-[#3dff9a]" /> Carte, Apple Pay, Google Pay</span>
      <span className="inline-flex items-center gap-1.5"><Headphones className="h-3.5 w-3.5 text-[#3dff9a]" /> Support humain</span>
    </div>
    {/* Les questions qu'on se pose juste avant de payer, avec des réponses vraies et courtes. */}
    <div className="mx-auto mt-6 max-w-[640px] rounded-[16px] border border-white/10 bg-black/20 p-4 text-left sm:p-5">
      <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-fg-faint">Avant de payer</p>
      <dl className="mt-2 space-y-2.5 text-[13.5px]">
        {BEFORE_PAYING.map(([q, a]) => (
          <div key={q}><dt className="font-semibold text-white">{q}</dt><dd className="text-fg-muted">{a}</dd></div>
        ))}
      </dl>
    </div>
    </>
  );
}

// Bouton lumineux des offres (couleur de l'offre).
export const planButtonFor = (plan: Plan) => planButtonClass(plan.featured, toneOf(plan.id));
export const planButtonClass = (featured?: boolean, tone?: Tone) =>
  cn(
    "group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-all hover:-translate-y-px disabled:opacity-60",
    featured
      ? "bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover text-white"
      : tone === "blue"
        ? "border border-[#38bdf8]/40 bg-[#38bdf8]/10 text-[#e0f2fe] shadow-[0_0_24px_-10px_rgb(56_189_248/0.6)] hover:bg-[#38bdf8]/20"
        : tone === "yellow"
          ? "border border-[#fde047]/40 bg-[#fde047]/10 text-[#fef9c3] shadow-[0_0_24px_-10px_rgb(253_224_71/0.5)] hover:bg-[#fde047]/20"
          : "border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.06]",
  );

// Bouton de « Ma boutique » : discret, comme les offres non mises en avant.
export const singleButtonClass = planButtonClass(false, "yellow");
