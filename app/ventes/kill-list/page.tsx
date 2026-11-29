"use client";

import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import * as api from "@/lib/api/client";

// Kill list d'Ezechiel : ce qu'il a encaissé en gros, le prochain objectif, puis les paliers et les rêves.
// Tout se calcule tout seul à partir des vraies ventes ; les rêves sont cochés par Claude quand Ezechiel le demande.
const DREAMS: [string, string][] = [
  ["porsche", "Une Porsche 911 Turbo vert sapin pour Nat"],
  ["maldives", "Emmener maman aux Maldives"],
  ["miami", "Aller à Miami voir un match de Messi"],
  ["dubai", "Dubaï avec Nata et Marceau"],
  ["usa", "Un road trip en van en Amérique pour P"],
  ["psg", "Des places pour le PSG en Ligue des champions pour Zach et Lucas"],
];
const eur = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} €`;

function Row({ label, date }: { label: string; date?: string }) {
  return (
    <li className="flex items-center gap-3 border-b border-white/10 py-3.5 last:border-0">
      <span className={date ? "grid h-6 w-6 shrink-0 place-items-center rounded-[7px] bg-[#3dff9a] text-black" : "h-6 w-6 shrink-0 rounded-[7px] border-[1.5px] border-white/35"}>{date && <Check className="h-4 w-4" strokeWidth={3} />}</span>
      <span className={date ? "flex-1 text-white/45" : "flex-1 text-white"}>{label}</span>
      {date && <span className="whitespace-nowrap text-[13px] font-medium text-[#3dff9a]">{date}</span>}
    </li>
  );
}

function List({ title, items }: { title: string; items: { label: string; date?: string }[] }) {
  return (
    <section className="mt-8">
      <h2 className="mb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-white/45">{title}</h2>
      <ul className="rounded-[18px] border border-white/10 bg-white/[0.04] px-4">{items.map((i) => <Row key={i.label} {...i} />)}</ul>
    </section>
  );
}

export default function KillListPage() {
  const [d, setD] = useState<api.KillList | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { api.getOwnerKillList().then(setD, () => setErr(true)); }, []);

  const next = d ? d.steps.total.find((v) => v > d.total) ?? d.steps.total[d.steps.total.length - 1] : 0;
  const prev = d ? [...d.steps.total].reverse().find((v) => v <= d.total && v < next) ?? 0 : 0;
  return (
    <div className="min-h-dvh bg-black"><main className="mx-auto min-h-dvh max-w-[560px] bg-black px-5 pb-16 pt-[max(20px,env(safe-area-inset-top))] text-white">
      <Link href="/ventes" className="inline-flex items-center gap-1.5 py-2 text-[14px] text-white/55"><ArrowLeft className="h-4 w-4" /> Ventes</Link>
      {err && <p className="mt-10 text-center text-white/50">Impossible de charger. Ouvre d'abord l'app Ventes.</p>}
      {!d && !err && <p className="mt-10 text-center text-white/50">Chargement…</p>}
      {d && (
        <>
          <p className="mt-6 text-[14px] font-semibold text-[#3dff9a]">Encaissé avec Vigenia</p>
          <p className="mt-1 text-[clamp(56px,18vw,92px)] font-bold leading-none tracking-[-0.04em]">{eur(d.total)}</p>
          <p className="mt-4 text-[17px]">Prochain objectif : <b className="text-[#3dff9a]">{eur(next)}</b> · encore {eur(Math.max(0, next - d.total))}</p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#3dff9a]" style={{ width: `${Math.max(2, Math.min(100, ((d.total - prev) / (next - prev)) * 100))}%` }} /></div>
          <p className="mt-2 text-[13px] text-white/50">{d.sales} ventes · meilleur jour : {eur(d.best24)} · meilleur mois : {eur(d.bestMonth)}</p>

          <List title="Paliers" items={d.steps.total.map((v) => ({ label: eur(v), date: d.done[`total-${v}`] }))} />
          <List title="Par jour" items={d.steps.day.map((v) => ({ label: `${eur(v)} / jour`, date: d.done[`day-${v}`] }))} />
          <List title="Par mois" items={d.steps.month.map((v) => ({ label: `${eur(v)} / mois`, date: d.done[`month-${v}`] }))} />
          <List title="Rêves" items={DREAMS.map(([id, label]) => ({ label, date: d.dreams[id] }))} />
        </>
      )}
    </main></div>
  );
}
