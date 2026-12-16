"use client";

import { ListChecks } from "lucide-react";
import { useEffect, useState } from "react";
import * as api from "@/lib/api/client";

// Les questions du quiz, dans l'ordre (sans idée de produit), avec la création du compte à la fin.
// 8 déc. : le revenu visé n'est plus un curseur en 1re question, mais un choix simple après le produit.
// 16 déc. : 1er écran « Qu'est-ce que tu veux vendre ? » (univers en grand, ou « j'ai déjà mon produit ») : la grande catégorie
// n'est plus une question à part. « big » reste affiché pour les quiz commencés avant.
const STEPS: [string, string][] = [
  ["idea", "1. Quoi vendre (univers ou son produit)"], ["big", "Grande catégorie (ancien quiz)"], ["sub", "2. Petite catégorie"], ["product", "3. Choix du produit"],
  ["income", "4. Objectif par mois (choix)"], ["audience", "5. À qui vendre"], ["market", "6. Pays de vente"], ["price", "7. Prix de vente"], ["channel", "8. Où trouver ses clients"],
  ["account", "Création du compte (e-mail)"],
];

// Ventes : où les visiteurs s'arrêtent dans le quiz (7 derniers jours).
export function QuizFunnel() {
  const [d, setD] = useState<{ started: number; finished: number; stops: Record<string, number>; since?: string } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { api.cachedOwner("quiz", api.getOwnerQuiz, setD, (e) => setError(e.message)); }, []);
  async function reset() {
    if (!confirm("Remettre les chiffres du quiz à zéro ? (les anciennes données sont gardées, on compte juste à partir de maintenant)")) return;
    try { setD(await api.resetOwnerQuiz()); } catch (e) { setError((e as Error).message); }
  }
  const sinceLabel = d?.since ? `depuis le ${new Date(d.since).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}` : "7 derniers jours";
  const max = d ? Math.max(1, ...Object.values(d.stops)) : 1;
  return (
    <section className="min-w-0 overflow-hidden rounded-[18px] bg-white p-4 text-[#111] shadow-[0_10px_30px_-18px_rgb(0_0_0/0.6)] sm:p-5">
      <h2 className="flex items-center gap-2 text-[17px] font-semibold"><span className="grid h-8 w-8 place-items-center rounded-[10px] bg-[#d9f7e8] text-[#047857]"><ListChecks className="h-4 w-4" /></span>Quiz <span className="font-normal text-[#8a8a8a]">({sinceLabel})</span><button type="button" onClick={reset} className="ml-auto rounded-full bg-[#f1f1f1] px-2.5 py-1 text-[11px] font-medium text-[#616161] hover:bg-[#e5e5e5]">Remettre à zéro</button></h2>
      {error && <p className="mt-2 text-sm text-[#d72c0d]">{error}</p>}
      {!d && !error && <p className="mt-2 text-sm text-[#8a8a8a]">Chargement…</p>}
      {d && (d.started ? (
        <>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[12px] bg-[#f7f7f8] p-3"><p className="text-xl font-bold tabular-nums">{d.started}</p><p className="text-xs text-[#616161]">ont commencé</p></div>
            <div className="rounded-[12px] bg-[#d9f7e8] p-3"><p className="text-xl font-bold tabular-nums text-[#047857]">{d.finished}</p><p className="text-xs text-[#047857]">ont fini</p></div>
            <div className="rounded-[12px] bg-[#f7f7f8] p-3"><p className="text-xl font-bold tabular-nums">{Math.round((d.finished / d.started) * 100)} %</p><p className="text-xs text-[#616161]">vont au bout</p></div>
          </div>
          <p className="mt-4 text-[13px] font-semibold">Où s&apos;arrêtent ceux qui ne finissent pas</p>
          <div className="mt-2 space-y-1.5">
            {STEPS.map(([k, label]) => {
              const n = d.stops[k] ?? 0;
              return (
                <div key={k} className="flex items-center gap-2 text-[13px]">
                  <span className="w-[170px] shrink-0 truncate">{label}</span>
                  <span className="h-3 flex-1 overflow-hidden rounded-full bg-[#f1f1f1]"><span className="block h-full rounded-full bg-[#f87171]" style={{ width: `${(n / max) * 100}%` }} /></span>
                  <span className="w-6 text-right font-semibold tabular-nums">{n}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-[#8a8a8a]">Avec son propre produit, le quiz saute les questions 2 et 3. Avec un produit donné sur l'accueil, il commence par « à qui vendre ».</p>
        </>
      ) : <p className="mt-2 text-sm text-[#8a8a8a]">Personne n&apos;a encore commencé le quiz sur cette période.</p>)}
    </section>
  );
}
