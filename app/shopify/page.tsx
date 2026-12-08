"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "@/components/ui/Button";
import { ADPACK, LIFETIME, PLANS, SINGLE } from "@/lib/content/pricing";

declare global {
  interface Window { shopify?: { idToken: () => Promise<string>; toast?: { show: (m: string, o?: { isError?: boolean }) => void } } }
}

type Store = { id: string; name: string; status: string; published: boolean; paid: boolean };
type Links = { brand: string; home: string; product: string; reviews: string; marquee: string };
type State =
  | { shop: string; linked: false }
  | { shop: string; linked: true; email: string; plan: string; single: boolean; lifetime: boolean; singleStoreId: string | null; stores: Store[]; links: Links };

const starter = PLANS.find((p) => p.id === "pro");
const pro = PLANS.find((p) => p.id === "agency");

async function token() {
  for (let i = 0; i < 50 && !window.shopify; i++) await new Promise((r) => setTimeout(r, 100));
  if (!window.shopify) throw new Error("Ouvre Vigenia depuis l'admin Shopify.");
  return window.shopify.idToken();
}

async function call<T>(method: "GET" | "POST", body?: unknown): Promise<T> {
  const res = await fetch("/api/shopify/embedded", {
    method,
    headers: { Authorization: `Bearer ${await token()}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message ?? "Une erreur est survenue. Réessaie.");
  return data as T;
}

const top = (url: string) => window.open(url, "_top");
const tab = (url: string) => window.open(url, "_blank", "noopener");

const STATUS: Record<string, string> = { locked: "À débloquer", ready: "Prête", publishing: "Publication…", published: "Publiée", generating: "En création…" };

export default function ShopifyApp() {
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setState(await call<State>("GET")); setError(null); } catch (e) { setError((e as Error).message); }
  }, []);

  useEffect(() => {
    (async () => {
      const q = new URLSearchParams(window.location.search);
      try {
        if (q.get("billing") === "1") { await call("POST", { action: "sync" }); setNotice("Abonnement activé. Merci !"); }
        const kind = q.get("purchase"), chargeId = q.get("charge_id");
        if (kind && chargeId) {
          const r = await call<{ ok: boolean }>("POST", { action: "confirm", chargeId, kind, storeId: q.get("store") ?? undefined, adPack: q.get("ad") === "1" });
          setNotice(r.ok ? "Paiement reçu. Merci !" : "Le paiement n'a pas été confirmé par Shopify.");
        }
      } catch (e) { setError((e as Error).message); }
      await load();
    })();
  }, [load]);

  const act = async (id: string, body: object, then: (r: { url?: string }) => void) => {
    setBusy(id); setError(null);
    try { then(await call<{ url?: string }>("POST", body)); } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  };
  const go = (id: string, body: object) => act(id, body, (r) => r.url && top(r.url));
  const openEditor = (next = "/app") => act("login", { action: "login", next }, (r) => r.url && tab(r.url));

  if (!state) {
    return <Shell>{error ? <p className="text-bad">{error}</p> : <p className="flex items-center gap-2 text-fg-muted"><Spinner /> Chargement…</p>}</Shell>;
  }

  if (!state.linked) {
    return (
      <Shell>
        <Card title="Un compte Vigenia existe déjà avec l'e-mail de cette boutique">
          <p className="text-fg-muted">Connecte-toi sur vigenia.com, puis relie ta boutique {state.shop} depuis ton espace (Paramètres → Boutique Shopify).</p>
          <Button className="mt-4" onClick={() => tab("https://vigenia.com/connexion")}>Se connecter à Vigenia</Button>
        </Card>
      </Shell>
    );
  }

  const paidPlan = state.plan === "pro" || state.plan === "agency";
  const canCreate = paidPlan || state.lifetime || state.single;
  return (
    <Shell>
      {notice && <p className="rounded-ctl border border-good/30 bg-good/10 px-4 py-3 text-good">{notice}</p>}
      {error && <p className="rounded-ctl border border-bad/30 bg-bad/10 px-4 py-3 text-bad">{error}</p>}

      <Card title="Ta boutique créée par l'IA">
        <p className="text-fg-muted">Décris ton produit ou colle un lien AliExpress : Vigenia écrit les textes, crée les photos et prépare la fiche produit. L'aperçu est gratuit.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => openEditor("/app")} disabled={!!busy}>{busy === "login" ? <Spinner /> : null}Créer une boutique</Button>
          <Button variant="secondary" onClick={() => openEditor("/app")} disabled={!!busy}>Ouvrir l&apos;éditeur Vigenia</Button>
        </div>
        <p className="mt-2 text-xs text-fg-muted">L&apos;éditeur s&apos;ouvre dans un nouvel onglet, déjà connecté à ton compte ({state.email}).</p>
      </Card>

      <Card title="Ajouter les sections Vigenia à ton thème">
        <p className="text-fg-muted">Après la publication, ajoute nos sections dans l&apos;éditeur de thème Shopify. Elles reprennent les textes, photos et avis de ta boutique Vigenia.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => top(state.links.brand)}>1. Activer les couleurs Vigenia</Button>
          <Button size="sm" variant="secondary" onClick={() => top(state.links.home)}>2. Page d&apos;accueil</Button>
          <Button size="sm" variant="secondary" onClick={() => top(state.links.product)}>3. Fiche produit</Button>
          <Button size="sm" variant="secondary" onClick={() => top(state.links.reviews)}>Avis clients</Button>
          <Button size="sm" variant="secondary" onClick={() => top(state.links.marquee)}>Bandeau défilant</Button>
        </div>
        <p className="mt-3 text-xs text-fg-muted">Si un bouton n&apos;ouvre rien (par exemple sur téléphone) : Boutique en ligne → Thèmes → Personnaliser → « Ajouter une section » → onglet Applications → « Accueil Vigenia », puis Enregistrer.</p>
      </Card>

      <Card title="Mes boutiques">
        {state.stores.length === 0 ? <p className="text-fg-muted">Aucune boutique pour l&apos;instant.</p> : (
          <ul className="divide-y divide-white/10">
            {state.stores.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{s.name || "Boutique sans nom"}</p>
                  <p className="text-xs text-fg-muted">{s.published ? "Publiée sur Shopify" : STATUS[s.status] ?? s.status}</p>
                </div>
                <div className="flex gap-2">
                  {s.status === "locked" && !canCreate && (
                    <Button size="sm" onClick={() => go(`buy-${s.id}`, { action: "buy", kind: "single", storeId: s.id })} disabled={!!busy}>Débloquer · {SINGLE.price} €</Button>
                  )}
                  {s.status !== "locked" && s.status !== "publishing" && s.status !== "generating" && (
                    <Button size="sm" variant="secondary" disabled={!!busy}
                      onClick={() => act(`pub-${s.id}`, { action: "publish", storeId: s.id }, () => { setNotice("Publication lancée : ton produit et tes pages arrivent dans ta boutique."); void load(); })}>
                      {busy === `pub-${s.id}` ? <Spinner /> : null}{s.published ? "Republier" : "Publier dans ma boutique"}
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => openEditor(`/app/boutiques/${s.id}`)} disabled={!!busy}>Modifier</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Formules">
        {paidPlan ? <p className="text-fg-muted">Ton abonnement {state.plan === "agency" ? "Pro" : "Starter"} est actif. Il est facturé par Shopify, sur ta facture Shopify.</p>
          : state.lifetime ? <p className="text-fg-muted">Tu as l&apos;offre « À vie ».</p> : (
          <div className="grid gap-3 sm:grid-cols-3">
            {starter && <Offer name="Starter" price={`${starter.monthly} €/mois`} sub={`ou ${starter.yearly} €/an`}
              onMonth={() => go("pro-m", { action: "subscribe", plan: "pro", interval: "month" })}
              onYear={() => go("pro-y", { action: "subscribe", plan: "pro", interval: "year" })} busy={!!busy} />}
            {pro && <Offer name="Pro" price={`${pro.monthly} €/mois`} sub={`ou ${pro.yearly} €/an`}
              onMonth={() => go("ag-m", { action: "subscribe", plan: "agency", interval: "month" })}
              onYear={() => go("ag-y", { action: "subscribe", plan: "agency", interval: "year" })} busy={!!busy} />}
            <div className="rounded-ctl border border-white/10 p-4">
              <p className="font-medium">À vie</p>
              <p className="text-lg">{LIFETIME.price} €</p>
              <p className="text-xs text-fg-muted">Un seul paiement</p>
              <Button size="sm" className="mt-3 w-full" disabled={!!busy} onClick={() => go("life", { action: "buy", kind: "lifetime" })}>Choisir</Button>
            </div>
          </div>
        )}
        <p className="mt-3 text-xs text-fg-muted">Paiement par Shopify, sur ta facture Shopify. « Ma boutique » ({SINGLE.price} €, + {ADPACK.count} visuels pub pour {ADPACK.price} € en option) se débloque depuis la liste des boutiques.</p>
      </Card>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 text-fg">{children}</main>;
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-white/10 bg-white/[0.03] p-5">
      <h2 className="mb-2 font-display text-lg">{title}</h2>
      {children}
    </section>
  );
}

function Offer({ name, price, sub, onMonth, onYear, busy }: { name: string; price: string; sub: string; onMonth: () => void; onYear: () => void; busy: boolean }) {
  return (
    <div className="rounded-ctl border border-white/10 p-4">
      <p className="font-medium">{name}</p>
      <p className="text-lg">{price}</p>
      <p className="text-xs text-fg-muted">{sub}</p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" className="flex-1" disabled={busy} onClick={onMonth}>Mensuel</Button>
        <Button size="sm" variant="secondary" className="flex-1" disabled={busy} onClick={onYear}>Annuel</Button>
      </div>
    </div>
  );
}
