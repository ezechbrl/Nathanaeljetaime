"use client";

import { ArrowRight, Check, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import * as api from "@/lib/api/client";
import type { GenerateStoreInput } from "@/lib/api/types";
import { AuroraBackground, OfferBanner, TrustRow, useCountdown, type Interval } from "@/components/pricing/PlanCards";
import { useApi } from "@/lib/api/hooks";
import { PAID_PLANS, type Plan } from "@/lib/content/pricing";
import { PlanPicker, pickerButtonClass } from "@/components/pricing/PlanPicker";

export const PENDING_BRIEF_KEY = "vitrio-pending-brief";
// Boutique d'aperçu à débloquer au retour du paiement.
export const UNLOCK_KEY = "vg-unlock";

// Projet saisi avant l'activation : il est relancé tout seul au retour du paiement.
export type PendingDraft = GenerateStoreInput & { autostart?: boolean };

export function readPendingDraft(): PendingDraft | null {
  try {
    const raw = localStorage.getItem(PENDING_BRIEF_KEY);
    if (!raw) return null;
    localStorage.removeItem(PENDING_BRIEF_KEY);
    try {
      const v = JSON.parse(raw) as PendingDraft;
      if (v && typeof v.brief === "string") return v;
    } catch {
      // ancien format : texte brut
    }
    return { mode: "start", brief: raw, language: "français" };
  } catch {
    return null;
  }
}

// Écran d'abonnement : sans abonnement, l'IA n'est pas disponible (pas d'offre gratuite).
export function Paywall({ brief, draft, unlockStoreId, initialInterval = "month" }: { brief?: string; draft?: GenerateStoreInput; unlockStoreId?: string; initialInterval?: Interval }) {
  const toast = useToast();
  const [interval, setPeriod] = useState<Interval>(initialInterval);
  const [busy, setBusy] = useState<string | null>(null);
  const billing = useApi(() => api.getBilling(), []);
  const left = useCountdown(billing.data?.offerEndsAt);
  const waitlist = billing.data?.offerKind === "waitlist";

  // Le projet en cours est gardé pour reprendre là où on en était au retour du paiement.
  function savePending() {
    try {
      if (unlockStoreId) return localStorage.setItem(UNLOCK_KEY, unlockStoreId);
      if (draft) localStorage.setItem(PENDING_BRIEF_KEY, JSON.stringify({ ...draft, autostart: true }));
      else if (brief) localStorage.setItem(PENDING_BRIEF_KEY, JSON.stringify({ mode: "start", brief, language: "français", autostart: true }));
    } catch {
      // stockage indisponible : le brief sera simplement à retaper
    }
  }

  // Page de paiement Stripe préparée dès que la souris (ou le doigt) arrive sur le bouton : au clic, Stripe
  // s'ouvre presque tout de suite. Une page préparée mais pas cliquée n'est pas comptée dans les stats.
  const sessions = useRef(new Map<string, { p: Promise<{ url: string }>; prefetched: boolean }>());
  function prepare(plan: Plan["id"], iv: Interval, prefetch: boolean) {
    const key = `${plan}:${iv}`;
    let s = sessions.current.get(key);
    if (!s) {
      s = { p: api.startCheckout(plan as "pro" | "agency", iv, prefetch), prefetched: prefetch };
      s.p.catch(() => sessions.current.delete(key));
      sessions.current.set(key, s);
    }
    return s;
  }

  async function subscribe(plan: Plan, iv: Interval) {
    setBusy(plan.id);
    savePending();
    try {
      const s = prepare(plan.id, iv, false);
      if (s.prefetched) api.logCheckoutOpened(plan.id as "pro" | "agency", iv);
      const { url } = await s.p;
      window.location.href = url;
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(null);
    }
  }

  // « Ma boutique » : paiement unique pour la boutique d'aperçu (page Stripe préparée au survol, comme les offres).
  // Option « 5 visuels pub » : cochée ou non, la page Stripe préparée est refaite.
  const [adPack, setAdPackState] = useState(false);
  const adPackRef = useRef(false);
  const setAdPack = (v: boolean) => { adPackRef.current = v; setAdPackState(v); single.current = null; };
  const single = useRef<Promise<{ url: string }> | null>(null);
  const prepareSingle = () => {
    if (!unlockStoreId) return null;
    single.current ??= api.startSingleCheckout(unlockStoreId, true, adPackRef.current);
    single.current.catch(() => { single.current = null; });
    return single.current;
  };
  async function buySingle() {
    if (!unlockStoreId) return;
    setBusy("single");
    savePending();
    try {
      const { url } = await (prepareSingle() ?? api.startSingleCheckout(unlockStoreId, false, adPackRef.current));
      window.location.href = url;
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(null);
    }
  }

  // « À vie » : paiement unique de 150 €.
  async function buyLifetime() {
    setBusy("lifetime");
    savePending();
    try {
      const { url } = await api.startOneTime("lifetime");
      window.location.href = url;
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(null);
    }
  }

  const text = draft?.brief || brief;
  return (
    <div className="relative isolate overflow-clip rounded-[26px] border border-white/10 px-4 py-8 sm:px-8 sm:py-10">
      <AuroraBackground className="-z-10" />
      {left && waitlist && <div className="mb-6"><OfferBanner left={left} waitlist /></div>}
      {(() => {
        // Réductions personnelles envoyées par e-mail : −15 % à vie sur l'abonnement, −10 % sur « Ma boutique » et « À vie ».
        const sub = billing.data?.discountUntil ? billing.data.discountPercent ?? 0 : 0;
        const once = billing.data?.oneTimeUntil ? billing.data.oneTimePercent ?? 0 : 0;
        const until = billing.data?.oneTimeUntil ?? billing.data?.discountUntil;
        if ((!sub && !once) || !until) return null;
        const parts = [once ? `−${once} % sur Ma boutique et À vie` : "", sub ? `−${sub} % à vie sur ${once ? "l'abonnement" : "ton abonnement"}` : ""].filter(Boolean);
        return (
          <div className="mx-auto mb-6 max-w-[640px] rounded-[18px] border border-[#14b886]/50 bg-[#14b886]/10 px-5 py-3 text-center">
            <p className="text-[15px] font-bold">Ta réduction personnelle : {parts.join(", ")}</p>
            <p className="text-[12.5px] text-fg-muted">Déjà appliquée aux prix ci-dessous. Valable jusqu'au {new Date(until).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long" })} inclus.</p>
          </div>
        );
      })()}
      {text && !unlockStoreId && <p className="mx-auto max-w-xl truncate text-center text-[13px] text-fg-muted">Ton projet est gardé : <span className="italic text-fg">« {text} »</span></p>}
      <h2 className="mt-3 text-center text-[clamp(1.7rem,1.2rem+1.6vw,2.4rem)] font-semibold tracking-[-0.03em]">{unlockStoreId ? "Débloque ta boutique" : draft ? "Ta boutique t'attend 🚀" : "Choisis ton offre"}</h2>
      <p className="mt-1.5 text-center text-sm text-fg-muted">{unlockStoreId ? "Ton aperçu est déjà fait : il ne reste qu'à terminer ta boutique et la mettre en ligne." : "Une boutique Shopify complète, prête à vendre en 3 minutes."}</p>
      {/* Mettre en confiance, simplement : uniquement des promesses vraies (voir FAQ et CGV). */}
      <p className="mx-auto mt-4 flex max-w-[640px] flex-wrap justify-center gap-x-4 gap-y-1.5 text-[13px] text-fg-muted">
        {["Prête en 3 minutes", "Elle reste à toi, même si tu arrêtes", "Paiement sécurisé par Stripe", "Le créateur lit chaque message et t'aide"].map((t) => (
          <span key={t} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#3dff9a]" strokeWidth={3} />{t}</span>
        ))}
      </p>
      <div className="mx-auto mt-9 max-w-[640px]">
        <PlanPicker
          interval={interval}
          onInterval={setPeriod}
          left={left}
          waitlist={waitlist}
          withSingle
          percent={billing.data?.discountPercent ?? 0}
          oneTime={billing.data?.oneTimeUntil ? billing.data.oneTimePercent ?? 0 : 0}
          adPack={adPack}
          onAdPack={unlockStoreId ? setAdPack : undefined}
          cta={(choice, iv) => {
            const plan = PAID_PLANS.find((p) => p.id === choice);
            if (choice === "lifetime") return (
              <button type="button" onClick={buyLifetime} disabled={!!busy} className={pickerButtonClass}>
                {busy === "lifetime" ? <Spinner /> : <>Continuer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></>}
              </button>
            );
            // « Ma boutique » sans aperçu à débloquer : on crée d'abord l'aperçu gratuit, puis on paie dessus.
            if (choice === "single" && !unlockStoreId) return <Link href="/app" className={pickerButtonClass}>Créer mon aperçu <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></Link>;
            return choice === "single" || !plan ? (
              <button type="button" onClick={buySingle} onPointerEnter={prepareSingle} onFocus={prepareSingle} disabled={!!busy} className={pickerButtonClass}>
                {busy === "single" ? <Spinner /> : <>Continuer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></>}
              </button>
            ) : (
              <button type="button" onClick={() => subscribe(plan, iv)} onPointerEnter={() => prepare(plan.id, iv, true)} onFocus={() => prepare(plan.id, iv, true)} disabled={!!busy} className={pickerButtonClass}>
                {busy === plan.id ? <Spinner /> : <>Continuer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></>}
              </button>
            );
          }}
        />
        <TrustRow />
      </div>
    </div>
  );
}

// Le même écran, par-dessus le formulaire de création.
export function PaywallDialog({ draft, onClose }: { draft: GenerateStoreInput; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label="Choisir mon abonnement" className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm [animation:fade-in_.2s_ease-out] sm:items-center" onClick={onClose}>
      <div className="relative my-auto w-full max-w-[860px] [animation:rise_.35s_cubic-bezier(.2,.8,.2,1)]" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Fermer" className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-fg-muted hover:bg-white/10 hover:text-fg"><X className="h-4 w-4" /></button>
        <Paywall draft={draft} />
      </div>
    </div>
  );
}
