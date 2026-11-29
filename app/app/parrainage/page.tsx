"use client";

import { Check, Copy, Gift, Share2, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/app/PageHeader";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";
import * as api from "@/lib/api/client";
import { useApi } from "@/lib/api/hooks";

// Parrainage client : un lien perso ; l'ami a −15 %, le parrain gagne 1 mois offert quand l'ami paie.
export default function ReferralPage() {
  const toast = useToast();
  const r = useApi(() => api.getReferral(), []);
  const ref = r.data?.referral;
  const text = "Je crée ma boutique Shopify avec Vigenia : l'IA fait les textes, les photos et le design. Avec mon lien, tu as −15 % sur ton abonnement :";

  async function share() {
    if (!ref) return;
    if (navigator.share) {
      try { await navigator.share({ title: "Vigenia", text, url: ref.link }); } catch { /* annulé */ }
    } else {
      await navigator.clipboard?.writeText(`${text} ${ref.link}`);
      toast("Message copié");
    }
  }

  return (
    <>
      <PageHeader title="Parrainage" subtitle="Invite un ami : il a −15 % sur son abonnement, et toi tu gagnes 1 mois offert dès qu'il paie." />
      <div className="max-w-2xl space-y-6 p-5 sm:p-8">
        {r.loading && !ref ? <Skeleton className="h-40" /> : !ref ? (
          <p className="text-sm text-fg-muted">Ton lien n'a pas pu être chargé. Réessaie dans un instant.</p>
        ) : (
          <>
            <section className="surface-accent rounded-card p-5">
              <p className="text-sm text-fg-muted">Ton lien de parrainage</p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input readOnly value={ref.link} className="field font-mono text-sm" onFocus={(e) => e.currentTarget.select()} aria-label="Lien de parrainage" />
                <Button variant="secondary" onClick={() => { navigator.clipboard?.writeText(ref.link); toast("Lien copié"); }}><Copy className="h-4 w-4" /> Copier</Button>
                <Button onClick={share}><Share2 className="h-4 w-4" /> Partager</Button>
              </div>
            </section>
            <div className="grid grid-cols-2 gap-3">
              <div className="surface rounded-card p-4"><p className="text-[13px] text-fg-muted">Amis inscrits</p><p className="mt-1 text-3xl font-semibold">{ref.friends}</p></div>
              <div className="surface rounded-card p-4"><p className="text-[13px] text-fg-muted">Mois gagnés</p><p className="mt-1 text-3xl font-semibold text-accent">{ref.paid}</p></div>
            </div>
            <section className="surface rounded-card p-5">
              <h2 className="text-lg font-semibold">Comment ça marche</h2>
              <ol className="mt-4 space-y-4 text-[15px]">
                <li className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06]"><Share2 className="h-4 w-4 text-accent" /></span><span>Tu envoies ton lien à un ami qui veut lancer sa boutique.</span></li>
                <li className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06]"><UserPlus className="h-4 w-4 text-accent" /></span><span>Il crée son compte avec ton lien : il a <b>−15 % à vie sur son abonnement</b> s'il s'abonne dans les 30 jours.</span></li>
                <li className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06]"><Gift className="h-4 w-4 text-accent" /></span><span>Dès qu'il paie (abonnement ou Ma boutique), <b>ton prochain mois est offert</b>. Si tu n'as pas d'abonnement à ce moment-là, on te contacte pour t'offrir ton mois.</span></li>
              </ol>
              <p className="mt-4 flex items-center gap-1.5 text-[13px] text-fg-faint"><Check className="h-3.5 w-3.5" /> Un mois offert par ami qui paie, sans limite.</p>
            </section>
          </>
        )}
      </div>
    </>
  );
}
