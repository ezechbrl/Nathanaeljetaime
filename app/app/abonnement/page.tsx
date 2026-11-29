"use client";

import { ExternalLink } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { UNLOCK_KEY } from "@/components/app/Paywall";
import { useApp } from "@/components/app/AppContext";
import { PageHeader } from "@/components/app/PageHeader";
import { Paywall } from "@/components/app/Paywall";
import { CancelSurvey } from "@/components/app/CancelSurvey";
import { SingleExtras } from "@/components/app/SingleExtras";
import { Button, Spinner } from "@/components/ui/Button";
import { Skeleton, UsagePercent } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";
import * as api from "@/lib/api/client";
import { useApi } from "@/lib/api/hooks";
import { PLANS, euro } from "@/lib/content/pricing";
import { formatDate, formatMoney } from "@/lib/format";

function Billing() {
  const { refresh, stores } = useApp();
  // Un aperçu en attente : payer depuis cette page le débloque, et on y revient après le paiement.
  const locked = stores.find((x) => x.status === "locked");
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const billing = useApi(() => api.getBilling(params.get("checkout") === "success"), []);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (params.get("checkout") === "success") {
      // Retour du paiement : on relit l'abonnement chez Stripe (sans attendre le webhook), puis le compte.
      // Paiement lancé depuis une boutique à débloquer : on y retourne, elle se crée en entier.
      let unlock: string | null = null;
      try { unlock = localStorage.getItem(UNLOCK_KEY); localStorage.removeItem(UNLOCK_KEY); } catch { /* stockage indisponible */ }
      api.getBilling(true).then(() => refresh(), () => refresh()).then(() => { if (unlock) router.replace(`/app/boutiques/${unlock}`); });
      toast(unlock ? "Paiement reçu, merci ! Ta boutique complète se crée." : "Paiement reçu, merci ! Ton abonnement est activé.");
      if (!unlock) router.replace("/app/abonnement");
    }
  }, [params, refresh, router, toast]);

  const [changing, setChanging] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  async function cancel(feedback: { reason?: string; wish?: string; details?: string } = {}) {
    setBusy("cancel");
    try {
      await api.cancelSubscription(feedback);
      toast("Abonnement arrêté. Tout ce qui a été créé reste dans ta boutique.");
      refresh();
      billing.reload?.();
      window.location.reload();
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(null);
    }
  }

  async function portal() {
    setBusy("portal");
    try {
      const { url } = await api.openBillingPortal();
      window.location.href = url;
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(null);
    }
  }

  const sub = billing.data?.subscription;
  if (sub?.plan === "free") {
    return (
      <>
        <PageHeader title="Abonnement" />
        <div className="space-y-6 p-5 sm:p-8"><SingleExtras /><Paywall unlockStoreId={locked?.id} initialInterval={params.get("interval") === "year" ? "year" : params.get("interval") === "quarter" ? "quarter" : "month"} /></div>
      </>
    );
  }
  const usage = billing.data?.usage;
  const current = PLANS.find((p) => p.id === sub?.plan);
  const extras = billing.data?.extras;
  // « À vie » ou « Ma boutique » : pas d'abonnement payé, on l'affiche tel quel.
  const oneTime = extras?.lifetime ? "lifetime" : extras?.singleUntil && sub && !sub.interval && !sub.renewsAt ? "single" : null;
  const gifted = Boolean(sub && !sub.interval && !sub.renewsAt) && !oneTime;

  return (
    <>
      <PageHeader title="Abonnement" />
      <div className="space-y-8 p-5 sm:p-8">
        <SingleExtras />
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          {/* Ton abonnement, en grand, avec le prix réellement payé (offre de lancement comprise) */}
          <section className="bg-white/10 relative overflow-hidden rounded-[22px] p-[1.5px]">
            <div className="h-full rounded-[21px] bg-[linear-gradient(180deg,rgb(20_20_20/0.95),rgb(14_14_14/0.97))] p-6 sm:p-8">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#3dff9a]">Ton abonnement</p>
              {sub ? (
                <>
                  <p className="mt-3 text-[clamp(2.2rem,1.6rem+2vw,3.2rem)] font-semibold leading-none tracking-[-0.03em]">Vigenia {oneTime === "lifetime" ? "À vie" : oneTime === "single" ? "Ma boutique" : current?.name}</p>
                  {/* Accès donné à la main (pas d'abonnement payé) : rien n'est facturé. */}
                  {oneTime ? (
                    <p className="mt-4 text-[2.4rem] font-semibold leading-none tracking-[-0.03em]">Payé une fois</p>
                  ) : gifted ? (
                    <p className="mt-4 text-[2.4rem] font-semibold leading-none tracking-[-0.03em]">Accès offert</p>
                  ) : (
                  <p className="mt-4 flex items-baseline gap-2">
                    <span className="text-[2.4rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">{sub.amount ? formatMoney(sub.amount, sub.currency ?? "EUR") : euro(sub.interval === "year" ? current?.yearly ?? 0 : current?.monthly ?? 0)}</span>
                    <span className="text-fg-muted">{sub.interval === "year" ? "/ an" : sub.interval === "quarter" ? "/ 3 mois" : "/ mois"}</span>
                    {sub.amount != null && current && sub.amount < (sub.interval === "year" ? current.yearly : current.monthly) * 100 && (
                      <span className="ml-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[12px] font-semibold text-white/80">Prix de lancement à vie</span>
                    )}
                  </p>
                  )}
                  <p className="mt-3 text-sm text-fg-muted">{oneTime === "single" && extras?.singleUntil ? `Retouches avec l'IA jusqu'au ${formatDate(extras.singleUntil)}. Aucun prélèvement.` : oneTime === "lifetime" ? "Aucun prélèvement, jamais." : gifted ? "Rien n'est facturé sur ce compte." : sub.renewsAt ? `${sub.cancelAtPeriodEnd ? "Se termine" : "Prochain paiement"} le ${formatDate(sub.renewsAt)}` : "Abonnement actif"}</p>
                </>
              ) : <Skeleton className="mt-3 h-12 w-56" />}
            </div>
          </section>
          <section className="surface rounded-card p-5">
            <p className="text-sm text-fg-muted">Utilisation</p>
            {usage ? (
              <div className="mt-4 space-y-4">
                <UsagePercent usage={usage} />
                <p className="text-xs text-fg-faint">Le crédit IA se recharge tout seul toutes les quelques heures. Les images repartent à zéro le {formatDate(usage.resetsAt)}.</p>
              </div>
            ) : <Skeleton className="mt-4 h-24" />}
          </section>
        </div>

        {sub && <section className="surface rounded-card p-5">
          <h2 className="text-lg tracking-tight">{gifted || oneTime ? "Changer d'offre" : "Changer ou arrêter mon abonnement"}</h2>
          <p className="mt-2 text-sm text-fg-muted">{oneTime
            ? "Tu as payé une seule fois : il n'y a rien à arrêter. Tu peux prendre un abonnement quand tu veux."
            : gifted
            ? "Ton accès est offert. Tu peux quand même choisir une offre, payée par carte bancaire."
            : "Ton abonnement est payé par carte bancaire. Tes factures et ta carte sont dans ton espace de paiement sécurisé (Stripe). Si tu arrêtes, tout ce que tu as téléchargé reste à toi."}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setChanging((v) => !v)}>Changer d'offre</Button>
            {!gifted && !oneTime && <><Button variant="secondary" onClick={portal} disabled={busy === "portal"}>{busy === "portal" ? <Spinner /> : <ExternalLink className="h-4 w-4" />} Mes factures et ma carte</Button>
            </>}
            {!confirmCancel && !sub.cancelAtPeriodEnd && !oneTime && <Button variant="ghost" onClick={() => setConfirmCancel(true)}>Arrêter mon abonnement</Button>}
          </div>
          {/* Accès offert : rien à résilier, le questionnaire s'affiche en aperçu (aucune réponse enregistrée). */}
          {confirmCancel && gifted && <p className="mt-4 text-sm text-[#fcd34d]">Aperçu : ton accès est offert, donc rien ne sera résilié et tes réponses ne sont pas enregistrées.</p>}
          {confirmCancel && <CancelSurvey busy={busy === "cancel"} onConfirm={gifted ? () => { toast("Aperçu terminé : rien n'a été résilié."); setConfirmCancel(false); } : cancel} onKeep={() => setConfirmCancel(false)} />}
        </section>}
        {changing && <Paywall initialInterval={sub?.interval ?? "month"} />}
      </div>
    </>
  );
}

export default function BillingPage() {
  return <Suspense><Billing /></Suspense>;
}
