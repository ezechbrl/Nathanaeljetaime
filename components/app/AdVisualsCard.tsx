"use client";

import { Download, Megaphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, Spinner } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import * as api from "@/lib/api/client";
import type { Store } from "@/lib/api/types";

// Option « 5 visuels pub » payée avec « Ma boutique » : créés tout seuls dès que la boutique est prête.
export function AdVisualsCard({ store }: { store: Store }) {
  const toast = useToast();
  const [data, setData] = useState<api.AdVisuals | null>(null);
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const ready = store.status === "ready" || store.status === "published";

  useEffect(() => { api.getAdVisuals(store.id).then(setData, () => {}); }, [store.id]);

  async function create() {
    setBusy(true);
    try { setData(await api.createAdVisuals(store.id)); }
    catch (e) { toast((e as Error).message, "error"); }
    finally { setBusy(false); }
  }
  // Payés mais pas encore créés : on les lance une fois, automatiquement.
  useEffect(() => {
    if (data?.paid && ready && data.visuals.length < 5 && !started.current) { started.current = true; void create(); }
  }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data?.paid) return null;
  return (
    <section className="surface rounded-card p-5">
      <h2 className="flex items-center gap-2 text-sm text-fg-muted"><Megaphone className="h-4 w-4 text-[#fde047]" /> Tes visuels pub</h2>
      {!ready ? <p className="mt-2 text-sm text-fg-muted">Ils se créent dès que ta boutique est prête.</p>
        : busy && !data.visuals.length ? <p className="mt-3 flex items-center gap-2 text-sm text-fg-muted"><Spinner /> Création de tes 5 visuels (environ 1 minute)…</p>
          : (
            <>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {data.visuals.map((v) => (
                  <a key={v.url} href={v.url} download target="_blank" rel="noreferrer" className="group relative block overflow-hidden rounded-[10px] border border-white/10" title={v.hook}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={v.url} alt={v.hook} className="aspect-[9/16] w-full object-cover" loading="lazy" />
                    <span className="absolute inset-x-0 bottom-0 flex justify-center bg-black/55 py-1 opacity-0 transition-opacity group-hover:opacity-100"><Download className="h-3.5 w-3.5" /></span>
                  </a>
                ))}
              </div>
              <p className="mt-2 text-xs text-fg-faint">Touche une image pour la télécharger, puis poste-la sur TikTok ou Instagram.</p>
              {data.visuals.length < 5 && <Button variant="secondary" className="mt-3" onClick={create} disabled={busy}>{busy ? <Spinner /> : null} Créer les visuels manquants</Button>}
            </>
          )}
    </section>
  );
}
