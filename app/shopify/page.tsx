"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Check, CircleCheck, GalleryHorizontalEnd, House, Info, Lock, Palette, Pencil, ShoppingBag, Sparkles, Star, Store as StoreIcon } from "lucide-react";
import { Button, Spinner } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { ADPACK, LIFETIME, LITE, PLANS, SINGLE } from "@/lib/content/pricing";

declare global {
  interface Window { shopify?: { idToken: () => Promise<string>; toast?: { show: (m: string, o?: { isError?: boolean }) => void } } }
}

type Store = { id: string; name: string; status: string; published: boolean; paid: boolean; image: string | null };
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
  const steps = [
    { step: "Étape 1", icon: Palette, title: "Couleurs Vigenia", text: "Applique les couleurs et polices de ta boutique à tout le thème.", href: state.links.brand },
    { step: "Étape 2", icon: House, title: "Page d'accueil", text: "Ajoute la section d'accueil avec tes textes et tes photos.", href: state.links.home },
    { step: "Étape 3", icon: ShoppingBag, title: "Fiche produit", text: "Ajoute la fiche produit complète : photos, avantages, offres.", href: state.links.product },
  ];
  const options = [
    { icon: Star, title: "Avis clients", text: "Affiche les avis importés pour ton produit.", href: state.links.reviews },
    { icon: GalleryHorizontalEnd, title: "Bandeau défilant", text: "Un bandeau qui défile avec tes messages clés.", href: state.links.marquee },
  ];
  // Progression affichée dans l'encadré du haut : une boutique créée, puis publiée dans Shopify.
  const created = state.stores.length > 0;
  const published = state.stores.some((s) => s.published);
  const progress = [
    { label: "Décris ton produit", done: created },
    { label: "L'IA crée ta boutique", done: created },
    { label: "Publie-la dans Shopify", done: published },
  ];
  const latest = state.stores.find((s) => s.image);

  return (
    <Shell>
      <Header shop={state.shop} plan={planName} email={state.email} />
      {notice && <Alert tone="good">{notice}</Alert>}
      {error && <Alert tone="bad">{error}</Alert>}

      <section className="surface-accent relative overflow-hidden rounded-card p-6 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#3dff9a]/10 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[#14b886]/10 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.75fr_1fr]">
          <div>
            <span className="eyebrow"><Sparkles className="h-3.5 w-3.5 text-[#3dff9a]" /> Boutique créée par l&apos;IA</span>
            <h1 className="mt-4 font-display text-[28px] leading-[1.1] sm:text-[34px]">Crée ta boutique <span className="bg-[linear-gradient(90deg,#3dff9a,#14b886)] bg-clip-text text-transparent">en quelques minutes</span></h1>
            <p className="mt-3 max-w-lg text-fg-muted">Décris ton produit ou colle un lien AliExpress : Vigenia écrit les textes, crée les photos et prépare la fiche produit. L&apos;aperçu est gratuit.</p>
            <ol className="mt-5 flex flex-col gap-2">
              {progress.map((t, i) => (
                <li key={t.label} className="flex items-center gap-3 text-sm">
                  <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold", t.done ? "bg-[#3dff9a] text-[#04231a]" : "border border-white/15 text-fg-muted")}>{t.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}</span>
                  <span className={t.done ? "text-fg-muted" : undefined}>{t.label}</span>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Button size="lg" onClick={() => openEditor("/app")} disabled={!!busy}>{busy === "login" ? <Spinner /> : <Sparkles className="h-4 w-4" />}Créer une boutique</Button>
              <Button size="lg" variant="secondary" onClick={() => openEditor("/app")} disabled={!!busy}>Ouvrir l&apos;éditeur Vigenia <ArrowUpRight className="h-4 w-4" /></Button>
            </div>
            <p className="mt-3 text-xs text-fg-faint">L&apos;éditeur s&apos;ouvre dans un nouvel onglet, déjà connecté à ton compte.</p>
          </div>
          {latest?.image ? (
            <figure className="relative hidden md:block">
              <div className="overflow-hidden rounded-[20px] border border-white/10 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- photo de la boutique (stockage Vigenia) */}
                <img src={latest.image} alt="" className="aspect-[4/3] w-full object-cover" />
              </div>
              <figcaption className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-xs backdrop-blur">
                <span className={cn("h-1.5 w-1.5 rounded-full", latest.published ? "bg-[#3dff9a]" : "bg-white/50")} />Ta boutique « {latest.name || "sans nom"} »
              </figcaption>
            </figure>
          ) : (
            <figure className="relative hidden h-[260px] md:block" aria-hidden>
              {/* eslint-disable @next/next/no-img-element -- exemples statiques */}
              <img src="/showcase/ouate.jpg" alt="" className="absolute left-0 top-6 h-48 w-40 -rotate-6 rounded-[18px] border border-white/10 object-cover shadow-2xl" />
              <img src="/showcase/macho.jpg" alt="" className="absolute right-0 top-8 h-48 w-40 rotate-6 rounded-[18px] border border-white/10 object-cover shadow-2xl" />
              <img src="/showcase/nido.jpg" alt="" className="absolute left-1/2 top-0 h-56 w-44 -translate-x-1/2 rounded-[18px] border border-white/15 object-cover shadow-2xl" />
              {/* eslint-enable @next/next/no-img-element */}
              <figcaption className="absolute inset-x-0 bottom-0 text-center text-xs text-fg-faint">Exemples de boutiques créées avec Vigenia</figcaption>
            </figure>
          )}
        </div>
      </section>

      <Card title="Mes boutiques" icon={StoreIcon} aside={state.stores.length ? `${state.stores.length}` : undefined}>
        {state.stores.length === 0 ? (
          <div className="rounded-ctl border border-dashed border-white/10 px-4 py-10 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#14b886]/15 text-[#3dff9a]"><StoreIcon className="h-5 w-5" /></span>
            <p className="mt-3 text-fg-muted">Aucune boutique pour l&apos;instant.</p>
            <button type="button" className="mt-2 text-sm text-[#3dff9a] hover:underline" onClick={() => openEditor("/app")}>Créer ma première boutique →</button>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {state.stores.map((s) => (
              <li key={s.id} className="group flex flex-col overflow-hidden rounded-[16px] border border-white/[0.08] bg-white/[0.02] transition-colors hover:border-white/[0.16]">
                <div className="relative aspect-[16/9] overflow-hidden bg-[linear-gradient(140deg,rgb(20_184_134/.25),rgb(0_0_0/.2))]">
                  {s.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- photo de la boutique (stockage Vigenia)
                    <img src={s.image} alt="" loading="lazy" className={cn("h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]", s.status === "locked" && "blur-[2px] brightness-75")} />
                  ) : (
                    <span className="grid h-full w-full place-items-center font-display text-5xl text-[#3dff9a]/70">{(s.name || "B").trim().charAt(0).toUpperCase()}</span>
                  )}
                  <span className="absolute left-3 top-3"><StatusPill published={s.published} status={s.status} /></span>
                  {s.status === "locked" && <span className="absolute inset-0 grid place-items-center"><span className="grid h-10 w-10 place-items-center rounded-full bg-black/55 backdrop-blur"><Lock className="h-4 w-4" /></span></span>}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <p className="truncate font-display text-lg leading-tight">{s.name || "Boutique sans nom"}</p>
                  <div className="mt-auto flex flex-wrap gap-2">
                    {s.status === "locked" && !canCreate && (
                      <Button size="sm" className="flex-1" onClick={() => go(`buy-${s.id}`, { action: "buy", kind: "single", storeId: s.id })} disabled={!!busy}><Lock className="h-3.5 w-3.5" />Débloquer · {SINGLE.price} €</Button>
                    )}
                    {s.status !== "locked" && s.status !== "publishing" && s.status !== "generating" && (
                      <Button size="sm" className="flex-1" variant={s.published ? "secondary" : "primary"} disabled={!!busy} onClick={() => publish(s)}>
                        {busy === `pub-${s.id}` ? <Spinner /> : null}{s.published ? "Republier" : "Publier dans ma boutique"}
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => openEditor(`/app/boutiques/${s.id}`)} disabled={!!busy}><Pencil className="h-3.5 w-3.5" />Modifier</Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Ajouter les sections Vigenia à ton thème" icon={Palette}>
        <p className="text-sm text-fg-muted">Après la publication, ajoute nos sections dans l&apos;éditeur de thème Shopify. Elles reprennent les textes, photos et avis de ta dernière boutique publiée.</p>
        <div className="mt-4 grid gap-2 rounded-ctl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-[13px] leading-relaxed text-fg-muted">
          <p className="flex gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /><span><strong className="font-medium text-fg">Ta boutique doit utiliser un thème Shopify</strong>, comme Horizon ou Dawn (gratuits). Si l&apos;éditeur de thème montre une autre boutique, va dans Boutique en ligne → Thèmes, ajoute un thème gratuit et publie-le, puis reviens ici.</span></p>
          <p className="flex gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /><span><strong className="font-medium text-fg">« Enregistrer » est grisé à l&apos;étape 1 ?</strong> Les couleurs sont déjà activées sur ce thème : passe à l&apos;étape 2.</span></p>
        </div>
        <ol className="mt-4 flex flex-col">
          {steps.map((x, i) => (
            <li key={x.title} className="relative flex gap-4 pb-3 last:pb-0">
              {i < steps.length - 1 && <span aria-hidden className="absolute bottom-0 left-[19px] top-11 w-px bg-gradient-to-b from-[#14b886]/50 to-white/5" />}
              <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#14b886]/40 bg-[#14b886]/15 text-[#3dff9a]"><x.icon className="h-[18px] w-[18px]" /></span>
              <button type="button" onClick={() => top(x.href)}
                className="group flex flex-1 flex-wrap items-center justify-between gap-3 rounded-ctl border border-white/[0.08] bg-white/[0.02] p-4 text-left transition-colors hover:border-[#14b886]/50 hover:bg-[#14b886]/[0.06]">
                <span className="min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3dff9a]">{x.step}</span>
                  <span className="mt-0.5 block font-medium">{x.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-fg-muted">{x.text}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#14b886]/40 px-3 py-1.5 text-xs text-[#3dff9a] transition-colors group-hover:bg-[#14b886]/15">Ouvrir l&apos;éditeur de thème <ArrowUpRight className="h-3.5 w-3.5" /></span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mb-2 mt-5 text-xs font-medium uppercase tracking-[0.12em] text-fg-faint">En option</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((x) => (
            <button key={x.title} type="button" onClick={() => top(x.href)}
              className="group flex items-center gap-3 rounded-ctl border border-white/[0.08] bg-white/[0.02] p-3 text-left transition-colors hover:border-[#14b886]/50 hover:bg-[#14b886]/[0.06]">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-ctl bg-white/[0.05] text-[#3dff9a]"><x.icon className="h-[18px] w-[18px]" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{x.title}</span>
                <span className="block text-xs text-fg-muted">{x.text}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#3dff9a] opacity-60 group-hover:opacity-100" aria-label="Ouvrir l'éditeur de thème" />
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs text-fg-faint">Clique une seule fois sur chaque étape : chaque clic ajoute une nouvelle copie de la section. Pense à « Enregistrer » en haut à droite de l&apos;éditeur de thème.</p>
        <details className="mt-2 text-xs text-fg-muted">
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
            {starter && <Offer name="Starter" price={starter.monthly} unit="/mois" sub="Sans engagement"
              perks={["1 boutique Shopify, créations illimitées", `${parseInt(starter.limits.images)} photos / mois`, `${parseInt(starter.limits.conversations)} messages IA / mois`]}
              onClick={() => go("pro-m", { action: "subscribe", plan: "pro", interval: "month" })} busy={!!busy} badge="Pour démarrer" />}
            {pro && <Offer name="Pro" price={pro.monthly} unit="/mois" sub="Sans engagement"
              perks={["3 boutiques Shopify", `${parseInt(pro.limits.images)} photos / mois`, `${parseInt(pro.limits.conversations)} messages IA / mois`]}
              onClick={() => go("ag-m", { action: "subscribe", plan: "agency", interval: "month" })} busy={!!busy} />}
            <Offer name="À vie" price={LIFETIME.price} sub="Un seul paiement"
              perks={[`Tout le Starter pendant ${LIFETIME.fullMonths} mois`, `Ensuite ${LITE.stores} boutique, ${LITE.images} photos / mois`]}
              onClick={() => go("life", { action: "buy", kind: "lifetime" })} busy={!!busy} />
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
  return <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[11px] text-white backdrop-blur"><span className={cn("h-1.5 w-1.5 rounded-full", color)} />{label}</span>;
}

function Perks({ items }: { items: string[] }) {
  return (
    <ul className="my-3 flex flex-col gap-1.5 text-xs text-fg-muted">
      {items.map((t) => <li key={t} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#3dff9a]" />{t}</li>)}
    </ul>
  );
}

// Abonnements au mois seulement, comme sur le site (pas de prix annuel), pour que la fiche App Store corresponde à l'app.
function Offer({ name, price, unit, sub, perks, onClick, busy, badge }: { name: string; price: number; unit?: string; sub: string; perks: string[]; onClick: () => void; busy: boolean; badge?: string }) {
  return (
    <div className={cn("relative flex flex-col rounded-[16px] border p-5", badge ? "border-[#14b886]/60 bg-[linear-gradient(180deg,rgb(20_184_134/.12),rgb(20_184_134/.03))] shadow-[0_20px_60px_-30px_rgba(20,184,134,.6)]" : "border-white/[0.08] bg-white/[0.02]")}>
      {badge && <span className="absolute -top-2.5 left-5 rounded-full bg-[#3dff9a] px-2.5 py-0.5 text-[11px] font-semibold text-[#04231a]">{badge}</span>}
      <p className="font-medium">{name}</p>
      <p className="mt-2"><span className="font-display text-[32px] leading-none">{price} €</span>{unit && <span className="ml-1 text-sm text-fg-muted">{unit}</span>}</p>
      <p className="mt-1 text-xs text-fg-muted">{sub}</p>
      <Perks items={perks} />
      <Button size="sm" variant={badge ? "primary" : "secondary"} className="mt-auto w-full" disabled={busy} onClick={onClick}>Choisir</Button>
    </div>
  );
}
