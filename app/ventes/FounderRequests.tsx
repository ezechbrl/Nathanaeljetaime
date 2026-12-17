"use client";

import { Check, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import * as api from "@/lib/api/client";

const CHANNEL: Record<string, string> = { message: "💬 Message WhatsApp", appel: "📞 Appel 10-15 min", email: "✉️ E-mail" };
const PARIS = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const AGO = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit" });

// Lien WhatsApp avec un premier message déjà écrit (numéro français 06… transformé en 336…).
function waLink(r: api.FounderRequest) {
  let n = (r.whatsapp ?? "").replace(/[^\d+]/g, "");
  if (n.startsWith("+")) n = n.slice(1);
  else if (n.startsWith("00")) n = n.slice(2);
  else if (/^0\d{9}$/.test(n)) n = `33${n.slice(1)}`;
  const slot = r.channel === "appel" && r.preferred_at ? ` On s'appelle bien ${PARIS.format(new Date(r.preferred_at))} ? Dis-moi si ça te va toujours.` : "";
  const text = `Salut ${r.name} ! Ici le créateur de Vigenia. Tu m'as laissé un message sur le site, je suis là pour répondre à tes questions.${slot}`;
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

// Ventes : les demandes « Parler au créateur » (message, appel ou e-mail), avec un bouton pour répondre.
export function FounderRequests() {
  const [d, setD] = useState<api.FounderRequest[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { api.cachedOwner("founder-requests", api.getOwnerFounderRequests, (r) => setD(r.requests), (e) => setError(e.message)); }, []);
  const toggle = (r: api.FounderRequest) => {
    const status = r.status === "done" ? "new" : "done";
    setD((list) => list?.map((x) => (x.id === r.id ? { ...x, status } : x)) ?? null);
    api.setFounderRequestStatus(r.id, status).catch((e) => setError((e as Error).message));
  };
  const open = d?.filter((r) => r.status === "new").length ?? 0;
  return (
    <section className="min-w-0 overflow-hidden rounded-[18px] bg-white p-4 text-[#111] shadow-[0_10px_30px_-18px_rgb(0_0_0/0.6)] sm:p-5">
      <h2 className="flex items-center gap-2 text-[17px] font-semibold"><span className="grid h-8 w-8 place-items-center rounded-[10px] bg-[#dcfce7] text-[#15803d]"><MessageCircle className="h-4 w-4" /></span>Veulent te parler <span className="font-normal text-[#8a8a8a]">· {open} à traiter</span></h2>
      {error && <p className="mt-2 text-sm text-[#d72c0d]">{error}</p>}
      {!d && !error && <p className="mt-2 text-sm text-[#8a8a8a]">Chargement…</p>}
      {d && !d.length && <p className="mt-2 text-sm text-[#8a8a8a]">Pas encore de demande. Le formulaire est sur vigenia.com/parler-au-createur.</p>}
      {d && d.length > 0 && (
        <ul className="mt-3 divide-y divide-[#eee]">
          {d.map((r) => (
            <li key={r.id} className={r.status === "done" ? "py-3 opacity-50" : "py-3"}>
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 truncate text-[14px] font-semibold">{r.name}</p>
                <span className="shrink-0 text-xs text-[#8a8a8a]">{AGO.format(new Date(r.created_at))}</span>
              </div>
              <p className="mt-0.5 text-[13px] text-[#444]">{CHANNEL[r.channel] ?? r.channel}{r.preferred_at ? ` · ${PARIS.format(new Date(r.preferred_at))}` : " · dès que possible"}</p>
              {r.message && <p className="mt-1 text-[13px] text-[#111]">« {r.message} »</p>}
              <p className="mt-0.5 text-xs text-[#8a8a8a]">{[r.whatsapp, r.email, r.source ? `depuis ${r.source}` : null].filter(Boolean).join(" · ")}</p>
              <p className="mt-2 flex flex-wrap gap-1.5">
                {r.whatsapp && <a href={waLink(r)} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-full bg-[#25d366] px-3 py-1 text-xs font-semibold text-white">Répondre sur WhatsApp</a>}
                {r.email && <a href={`mailto:${r.email}?subject=${encodeURIComponent("Ta question sur Vigenia")}`} className="inline-flex items-center rounded-full bg-[#f4f4f5] px-3 py-1 text-xs font-semibold">Répondre par e-mail</a>}
                <button type="button" onClick={() => toggle(r)} className="inline-flex items-center gap-1 rounded-full bg-[#f4f4f5] px-3 py-1 text-xs font-semibold"><Check className="h-3 w-3" />{r.status === "done" ? "Rouvrir" : "Fait"}</button>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
