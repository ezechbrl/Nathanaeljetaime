"use client";

import { ArrowRight, CalendarPlus, Gift, Infinity as InfinityIcon } from "lucide-react";
import { useState } from "react";
import { Spinner } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import * as api from "@/lib/api/client";
import { useApi } from "@/lib/api/hooks";
import { EXTEND, LITE, PAID_PLANS } from "@/lib/content/pricing";

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

// Après « Ma boutique » : Starter avec le 1er mois offert (du 5e au 14e jour) et +7 jours de retouches.
// Offre « À vie » : rappelle ce qui est inclus et jusqu'à quand.
export function SingleExtras({ compact = false }: { compact?: boolean }) {
  const toast = useToast();
  const billing = useApi(() => api.getBilling(), []);
  const [busy, setBusy] = useState<string | null>(null);
  const x = billing.data?.extras;
  if (!x || (!x.lifetime && !x.upgrade && !x.canExtend)) return null;

  async function go(plan: "upgrade" | "extend") {
    setBusy(plan);
    try { window.location.href = (await api.startOneTime(plan)).url; }
    catch (e) { toast((e as Error).message, "error"); setBusy(null); }
  }
  const starter = PAID_PLANS[0];
  const firstCharge = new Date(Date.now() + (x.upgrade?.freeDays ?? 30) * 86_400_000).toISOString();
  const btn = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold transition-all hover:-translate-y-px disabled:opacity-60";

  return (
    <div className={compact ? "mx-auto mt-8 max-w-[760px] space-y-3" : "space-y-3"}>
      {x.lifetime && (
        <section className="rounded-[18px] border border-[#c4b5fd]/30 bg-[#c4b5fd]/[0.06] p-5">
          <p className="flex items-center gap-2 text-[15px] font-semibold"><InfinityIcon className="h-4 w-4 text-[#c4b5fd]" /> Ton offre À vie</p>
          <p className="mt-1.5 text-sm text-fg-muted">{x.lifetime.lite
            ? `Depuis le ${day(x.lifetime.liteFrom)} : ${LITE.stores} boutique, ${LITE.images} photos et ${LITE.conversations} messages à l'IA par mois, à vie. Rien à payer.`
            : `Tout le Starter jusqu'au ${day(x.lifetime.liteFrom)}. Ensuite, à vie : ${LITE.stores} boutique, ${LITE.images} photos et ${LITE.conversations} messages à l'IA par mois. Rien à payer.`}</p>
        </section>
      )}
      {x.upgrade && (
        <section className="rounded-[18px] border border-[#14b886]/50 bg-[#14b886]/10 p-5">
          <p className="flex items-center gap-2 text-[15px] font-semibold"><Gift className="h-4 w-4 text-[#3dff9a]" /> Continue avec Starter : ton premier mois est offert</p>
          <p className="mt-1.5 text-sm text-fg-muted">Tu as déjà payé ta boutique, alors ton premier mois de Starter est offert : boutiques illimitées, 100 photos et l'IA chaque mois. Rien à payer aujourd'hui. {starter.monthly} € seront prélevés le {day(firstCharge)}, puis chaque mois. Tu peux arrêter en un clic avant cette date, et tu ne paies rien.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => go("upgrade")} disabled={!!busy} className={`${btn} bg-[linear-gradient(180deg,#14b886,#00876a)] text-white`}>{busy === "upgrade" ? <Spinner /> : <>Activer mon mois offert <ArrowRight className="h-4 w-4" /></>}</button>
            <span className="text-xs text-fg-faint">Offre valable jusqu'au {day(x.upgrade.endsAt)}.</span>
          </div>
        </section>
      )}
      {x.canExtend && (
        <section className="rounded-[18px] border border-[#fde047]/25 bg-[#fde047]/[0.05] p-5">
          <p className="flex items-center gap-2 text-[15px] font-semibold"><CalendarPlus className="h-4 w-4 text-[#fde047]" /> Besoin d'un peu plus de temps ?</p>
          <p className="mt-1.5 text-sm text-fg-muted">{x.singleUntil && new Date(x.singleUntil).getTime() > Date.now() ? `Tes retouches avec l'IA se terminent le ${day(x.singleUntil)}.` : `Tes retouches avec l'IA sont terminées${x.singleUntil ? ` depuis le ${day(x.singleUntil)}` : ""}.`} Ajoute {EXTEND.days} jours pour {EXTEND.price} €, en une fois, sans abonnement.</p>
          <button type="button" onClick={() => go("extend")} disabled={!!busy} className={`${btn} mt-3 border border-[#fde047]/40 bg-[#1f1d0c] text-[#fef08a]`}>{busy === "extend" ? <Spinner /> : <>+{EXTEND.days} jours pour {EXTEND.price} €</>}</button>
        </section>
      )}
    </div>
  );
}
