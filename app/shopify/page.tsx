"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Check, CircleCheck, GalleryHorizontalEnd, House, Lock, Palette, Pencil, ShoppingBag, Sparkles, Star, Store as StoreIcon } from "lucide-react";
import { Button, Spinner } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { ADPACK, LIFETIME, LITE, PLANS, SINGLE } from "@/lib/content/pricing";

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
  // Publication : on attend la fin réelle (suivi de la tâche) avant d'annoncer « publiée ».
  const publish = (s: Store) => act(`pub-${s.id}`, { action: "publish", storeId: s.id }, async (r) => {
    const name = s.name || "Ta boutique";
    setNotice(`${s.published ? "Republication" : "Publication"} en cours… (environ 1 minute, garde cette page ouverte)`);
    void load();
    const jobId = (r as { jobId?: string }).jobId;
    if (!jobId) return;
    for (let i = 0; i < 120; i++) {
      await new Promise((ok) => setTimeout(ok, 3000));
      const j = await call<{ status: string; error: string | null }>("POST", { action: "job", jobId }).catch(() => null);
      if (!j || j.status === "queued" || j.status === "running") continue;
      if (j.status === "succeeded") setNotice(`C'est fait : « ${name} » a bien été ${s.published ? "republiée" : "publiée"} sur ta boutique Shopify (produit et pages).`);
      else { setNotice(null); setError(j.error || "La publication a échoué. Réessaie."); }
      void load();
      return;
    }
  });
  const openEditor = (next = "/app") => act("login", { action: "login", next }, (r) => r.url && tab(r.url));

  if (!state) {
    return (
      <Shell>
        {error ? <Alert tone="bad">{error}</Alert> : (
          <div className="flex items-center justify-center gap-2 py-24 text-fg-muted"><Spinner /> Chargement de Vigenia…</div>
        )}
      </Shell>
    );
  }

  if (!state.linked) {
    return (
      <Shell>
        <Header shop={state.shop} />
        <section className="surface-accent rounded-card p-6">
          <h1 className="font-display text-xl">Un compte Vigenia existe déjà avec l&apos;e-mail de cette boutique</h1>
          <p className="mt-2 text-fg-muted">Connecte-toi sur vigenia.com, puis relie ta boutique {state.shop} depuis ton espace (Paramètres → Boutique Shopify).</p>
          <Button className="mt-5" onClick={() => tab("https://vigenia.com/connexion")}>Se connecter à Vigenia <ArrowUpRight className="h-4 w-4" /></Button>
        </section>
      </Shell>
    );
  }

  const paidPlan = state.plan === "pro" || state.plan === "agency";
  const canCreate = paidPlan || state.lifetime || state.single;
  const planName = state.plan === "agency" ? "Pro" : state.plan === "pro" ? "Starter" : state.lifetime ? "À vie" : state.single ? "Ma boutique" : "Aperçu gratuit";
  const sections = [
    { step: "Étape 1", icon: Palette, title: "Couleurs Vigenia", text: "Applique les couleurs et polices de ta boutique à tout le thème.", href: state.links.brand },
    { step: "Étape 2", icon: House, title: "Page d'accueil", text: "Ajoute la section d'accueil avec tes textes et tes photos.", href: state.links.home },
    { step: "Étape 3", icon: ShoppingBag, title: "Fiche produit", text: "Ajoute la fiche produit complète : photos, avantages, offres.", href: state.links.product },
    { step: "Option", icon: Star, title: "Avis clients", text: "Affiche les avis importés pour ton produit.", href: state.links.reviews },
    { step: "Option", icon: GalleryHorizontalEnd, title: "Bandeau défilant", text: "Un bandeau qui défile avec tes messages clés.", href: state.links.marquee },
  ];

  return (
    <Shell>
      <Header shop={state.shop} plan={planName} email={state.email} />
      {notice && <Alert tone="good">{notice}</Alert>}
      {error && <Alert tone="bad">{error}</Alert>}

      <section className="surface-accent relative overflow-hidden rounded-card p-6 sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#3dff9a]/10 blur-3xl" />
        <span className="eyebrow"><Sparkles className="h-3.5 w-3.5 text-[#3dff9a]" /> Boutique créée par l&apos;IA</span>
        <h1 className="mt-3 font-display text-2xl leading-tight sm:text-[28px]">Crée ta boutique en quelques minutes</h1>
        <p className="mt-2 max-w-xl text-fg-muted">Décris ton produit ou colle un lien AliExpress : Vigenia écrit les textes, crée les photos et prépare la fiche produit. L&apos;aperçu est gratuit.</p>
        <ol className="mt-5 grid gap-2 sm:grid-cols-3">
          {["Décris ton produit", "L'IA crée ta boutique", "Publie-la dans Shopify"].map((t, i) => (
            <li key={t} className="flex items-center gap-2.5 rounded-ctl border border-white/[0.07] bg-black/20 px-3 py-2.5 text-sm">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#14b886]/20 text-xs font-semibold text-[#3dff9a]">{i + 1}</span>{t}
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button size="lg" onClick={() => openEditor("/app")} disabled={!!busy}>{busy === "login" ? <Spinner /> : <Sparkles className="h-4 w-4" />}Créer une boutique</Button>
          <Button size="lg" variant="secondary" onClick={() => openEditor("/app")} disabled={!!busy}>Ouvrir l&apos;éditeur Vigenia <ArrowUpRight className="h-4 w-4" /></Button>
        </div>
        <p className="mt-3 text-xs text-fg-faint">L&apos;éditeur s&apos;ouvre dans un nouvel onglet, déjà connecté à ton compte.</p>
      </section>

      <Card title="Mes boutiques" icon={StoreIcon} aside={state.stores.length ? `${state.stores.length}` : undefined}>
        {state.stores.length === 0 ? (
          <div className="rounded-ctl border border-dashed border-white/10 px-4 py-8 text-center">
            <p className="text-fg-muted">Aucune boutique pour l&apos;instant.</p>
            <button type="button" className="mt-2 text-sm text-[#3dff9a] hover:underline" onClick={() => openEditor("/app")}>Créer ma première boutique →</button>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {state.stores.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-ctl border border-white/[0.07] bg-white/[0.02] p-3 pl-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-ctl bg-[#14b886]/15 font-display text-lg text-[#3dff9a]">{(s.name || "B").trim().charAt(0).toUpperCase()}</span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{s.name || "Boutique sans nom"}</p>
                    <StatusPill published={s.published} status={s.status} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {s.status === "locked" && !canCreate && (
                    <Button size="sm" onClick={() => go(`buy-${s.id}`, { action: "buy", kind: "single", storeId: s.id })} disabled={!!busy}><Lock className="h-3.5 w-3.5" />Débloquer · {SINGLE.price} €</Button>
                  )}
                  {s.status !== "locked" && s.status !== "publishing" && s.status !== "generating" && (
                    <Button size="sm" variant={s.published ? "secondary" : "primary"} disabled={!!busy}
                      onClick={() => publish(s)}>
                      {busy === `pub-${s.id}` ? <Spinner /> : null}{s.published ? "Republier" : "Publier dans ma boutique"}
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => openEditor(`/app/boutiques/${s.id}`)} disabled={!!busy}><Pencil className="h-3.5 w-3.5" />Modifier</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Ajouter les sections Vigenia à ton thème" icon={Palette}>
        <p className="text-sm text-fg-muted">Après la publication, ajoute nos sections dans l&apos;éditeur de thème Shopify. Elles reprennent les textes, photos et avis de ta boutique Vigenia.</p>
        <p className="mt-2 text-xs text-fg-faint">Clique une seule fois sur chaque carte : chaque clic ajoute une nouvelle copie de la section. Pense à « Enregistrer » dans l&apos;éditeur de thème.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((x) => (
            <button key={x.title} type="button" onClick={() => top(x.href)}
              className="group flex flex-col rounded-ctl border border-white/[0.08] bg-white/[0.02] p-4 text-left transition-colors hover:border-[#14b886]/50 hover:bg-[#14b886]/[0.06]">
              <span className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-ctl bg-white/[0.05] text-[#3dff9a]"><x.icon className="h-[18px] w-[18px]" /></span>
                <span className={cn("rounded-full px-2 py-0.5 text-[11px]", x.step === "Option" ? "bg-white/[0.05] text-fg-muted" : "bg-[#14b886]/15 text-[#3dff9a]")}>{x.step}</span>
              </span>
              <span className="mt-3 font-medium">{x.title}</span>
              <span className="mt-1 text-xs leading-relaxed text-fg-muted">{x.text}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-xs text-[#3dff9a] opacity-80 group-hover:opacity-100">Ouvrir l&apos;éditeur de thème <ArrowUpRight className="h-3.5 w-3.5" /></span>
            </button>
          ))}
        </div>
        <details className="mt-4 text-xs text-fg-muted">
          <summary className="cursor-pointer select-none hover:text-fg">Un bouton n&apos;ouvre rien ?</summary>
          <p className="mt-2">Par exemple sur téléphone : Boutique en ligne → Thèmes → Personnaliser → « Ajouter une section » → onglet Applications → « Accueil Vigenia », puis Enregistrer.</p>
        </details>
      </Card>

      <Card title="Formules" icon={Sparkles}>
        {paidPlan ? (
          <p className="flex items-center gap-2 text-fg-muted"><CircleCheck className="h-5 w-5 text-[#3dff9a]" />Ton abonnement {state.plan === "agency" ? "Pro" : "Starter"} est actif. Il est facturé par Shopify, sur ta facture Shopify.</p>
        ) : state.lifetime ? (
          <p className="flex items-center gap-2 text-fg-muted"><CircleCheck className="h-5 w-5 text-[#3dff9a]" />Tu as l&apos;offre « À vie ».</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {starter && <Offer name="Starter" price={starter.monthly} unit="/mois" sub={`ou ${starter.yearly} €/an`}
              perks={["Boutiques illimitées", `${parseInt(starter.limits.images)} photos / mois`, `${parseInt(starter.limits.conversations)} messages IA / mois`]}
              onMonth={() => go("pro-m", { action: "subscribe", plan: "pro", interval: "month" })}
              onYear={() => go("pro-y", { action: "subscribe", plan: "pro", interval: "year" })} busy={!!busy} featured />}
            {pro && <Offer name="Pro" price={pro.monthly} unit="/mois" sub={`ou ${pro.yearly} €/an`}
              perks={["3 boutiques Shopify", `${parseInt(pro.limits.images)} photos / mois`, `${parseInt(pro.limits.conversations)} messages IA / mois`]}
              onMonth={() => go("ag-m", { action: "subscribe", plan: "agency", interval: "month" })}
              onYear={() => go("ag-y", { action: "subscribe", plan: "agency", interval: "year" })} busy={!!busy} />}
            <div className="flex flex-col rounded-ctl border border-white/[0.08] bg-white/[0.02] p-4">
              <p className="font-medium">À vie</p>
              <p className="mt-1"><span className="font-display text-2xl">{LIFETIME.price} €</span></p>
              <p className="text-xs text-fg-muted">Un seul paiement</p>
              <Perks items={[`Tout le Starter pendant ${LIFETIME.fullMonths} mois`, `Ensuite ${LITE.stores} boutique, ${LITE.images} photos / mois`]} />
              <Button size="sm" className="mt-auto w-full" disabled={!!busy} onClick={() => go("life", { action: "buy", kind: "lifetime" })}>Choisir</Button>
            </div>
          </div>
        )}
        <p className="mt-4 text-xs text-fg-faint">Paiement par Shopify, sur ta facture Shopify. « Ma boutique » ({SINGLE.price} €, + {ADPACK.count} visuels pub pour {ADPACK.price} € en option) se débloque depuis la liste des boutiques.</p>
      </Card>

      <p className="pb-2 text-center text-xs text-fg-faint">Besoin d&apos;aide ? <button type="button" className="underline hover:text-fg" onClick={() => tab("https://vigenia.com/contact")}>Contacte-nous</button></p>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-6 text-fg sm:px-6">{children}</main>;
}

function Header({ shop, plan, email }: { shop: string; plan?: string; email?: string }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <LogoMark className="h-9 w-9" />
        <div className="min-w-0">
          <p className="font-display text-lg leading-tight">Vigenia</p>
          <p className="truncate text-xs text-fg-muted">{shop}</p>
        </div>
      </div>
      {plan && (
        <div className="flex items-center gap-2 text-xs">
          {email && <span className="hidden truncate text-fg-faint sm:inline">{email}</span>}
          <span className="rounded-full border border-[#14b886]/40 bg-[#14b886]/10 px-2.5 py-1 text-[#3dff9a]">{plan}</span>
        </div>
      )}
    </header>
  );
}

function Alert({ tone, children }: { tone: "good" | "bad"; children: React.ReactNode }) {
  return <p className={cn("rounded-ctl border px-4 py-3 text-sm", tone === "good" ? "border-good/30 bg-good/10 text-good" : "border-bad/30 bg-bad/10 text-bad")}>{children}</p>;
}

function Card({ title, icon: Icon, aside, children }: { title: string; icon: React.ComponentType<{ className?: string }>; aside?: string; children: React.ReactNode }) {
  return (
    <section className="surface rounded-card p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-2.5">
        <Icon className="h-[18px] w-[18px] text-[#3dff9a]" />
        <h2 className="font-display text-lg">{title}</h2>
        {aside && <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-xs text-fg-muted">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

function StatusPill({ published, status }: { published: boolean; status: string }) {
  const label = published ? "Publiée sur Shopify" : STATUS[status] ?? status;
  const color = published ? "bg-[#3dff9a]" : status === "locked" ? "bg-amber-400" : "bg-white/40";
  return <span className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-fg-muted"><span className={cn("h-1.5 w-1.5 rounded-full", color)} />{label}</span>;
}

function Perks({ items }: { items: string[] }) {
  return (
    <ul className="my-3 flex flex-col gap-1.5 text-xs text-fg-muted">
      {items.map((t) => <li key={t} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#3dff9a]" />{t}</li>)}
    </ul>
  );
}

function Offer({ name, price, unit, sub, perks, onMonth, onYear, busy, featured }: { name: string; price: number; unit: string; sub: string; perks: string[]; onMonth: () => void; onYear: () => void; busy: boolean; featured?: boolean }) {
  return (
    <div className={cn("flex flex-col rounded-ctl border p-4", featured ? "border-[#14b886]/50 bg-[#14b886]/[0.06]" : "border-white/[0.08] bg-white/[0.02]")}>
      <p className="font-medium">{name}</p>
      <p className="mt-1"><span className="font-display text-2xl">{price} €</span><span className="text-sm text-fg-muted">{unit}</span></p>
      <p className="text-xs text-fg-muted">{sub}</p>
      <Perks items={perks} />
      <div className="mt-auto flex gap-2">
        <Button size="sm" className="flex-1" disabled={busy} onClick={onMonth}>Mensuel</Button>
        <Button size="sm" variant="secondary" className="flex-1" disabled={busy} onClick={onYear}>Annuel</Button>
      </div>
    </div>
  );
}
