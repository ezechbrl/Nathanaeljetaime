import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { IDEA_PAGES } from "@/lib/content/product-ideas";
import { PRODUCT_PAGES, productSlug } from "@/lib/content/product-pages";
import { EXTRA_PRODUCTS } from "@/lib/content/product-pages-extra";
import { GIFT_GUIDES } from "@/lib/content/gift-guides";
import { ALL_RANKINGS } from "@/lib/content/rankings";
import { KeyGuides } from "@/components/site/KeyGuides";
import { NICHES } from "@/lib/niches";
import { fitDescription, fitTitle } from "@/lib/seo-fit";
import { crumbLd } from "@/lib/seo/crumbs";
import { sellGuides } from "@/lib/content/sell-guides";
import { ExampleStores } from "@/components/site/ExampleStores";

// Une page par produit du quiz : pourquoi il plaît, l'idée de vidéo, le point de vigilance (propres au produit),
// puis à qui le vendre, à quel prix et où trouver ses clients (conseils de son univers).
function find(slug: string) {
  const extra = EXTRA_PRODUCTS.find((x) => productSlug(x.name) === slug);
  const p = PRODUCT_PAGES.find((x) => productSlug(x.name) === slug) ?? extra;
  if (!p) return null;
  const niche = extra ? NICHES.find((n) => n.id === extra.niche) : NICHES.find((n) => n.products.some(([name]) => name === p.name));
  const brief = extra ? extra.brief : niche?.products.find(([name]) => name === p.name)?.[1];
  const idea = niche && IDEA_PAGES.find((i) => i.niche === niche.id);
  return niche && brief && idea ? { p, niche, brief, idea } : null;
}

export function generateStaticParams() {
  return [...PRODUCT_PAGES, ...EXTRA_PRODUCTS].map((p) => ({ slug: productSlug(p.name) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = find(slug);
  if (!f) return {};
  return {
    title: fitTitle(`${f.p.name} : le vendre en ligne (guide et idées)`, `${f.p.name} : le vendre en ligne`),
    // Description longue : la fin plus courte, pour rester sous 160 caractères sans couper de mot.
    description: fitDescription([
      `${f.brief}. Pourquoi ce produit plaît, à qui le vendre, à quel prix, une idée de vidéo et le point à vérifier avant de te lancer.`,
      `${f.brief}. À qui le vendre, à quel prix, quelle vidéo faire et quoi vérifier avant de te lancer.`,
      `${f.brief}. À qui le vendre, à quel prix et quoi vérifier.`,
      `${f.brief}. Le guide pour bien le vendre en ligne.`,
    ].find((d) => d.length <= 160) ?? `${f.brief}.`),
    alternates: { canonical: `/vendre/${slug}` },
  };
}

export default async function SellProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = find(slug);
  if (!f) notFound();
  const { p, niche, brief, idea } = f;
  const names = [...niche.products.map(([name]) => name), ...EXTRA_PRODUCTS.filter((x) => x.niche === niche.id).map((x) => x.name)];
  // 2 idées phares de l'univers, puis les fiches voisines dans la liste (en boucle) : chaque fiche reçoit des liens de ses voisines.
  const at = names.indexOf(p.name);
  const neighbours = Array.from({ length: names.length - 1 }, (_, k) => names[(at + 1 + k) % names.length]);
  const others = [...new Set([...names.slice(0, 3).filter((name) => name !== p.name).slice(0, 2), ...neighbours])].filter((name) => name !== p.name).slice(0, 6);
  // Pour chaque idée : une phrase qui donne envie (le besoin qu'elle règle).
  const hook = (name: string) => [...PRODUCT_PAGES, ...EXTRA_PRODUCTS].find((x) => x.name === name)?.why ?? niche.products.find(([n]) => n === name)?.[1] ?? "";
  const quiz = `/quiz?${new URLSearchParams({ mode: "describe", brief })}`;
  // Public propre au produit quand il est écrit, sinon celui de son univers.
  const who = p.who ?? idea.buyers;
  // Les idées cadeaux et les classements où figure ce produit (liens entre pages proches).
  const inGifts = GIFT_GUIDES.filter((g) => g.picks.includes(p.name)).slice(0, 3);
  const inRankings = ALL_RANKINGS.filter((r) => r.items.some((i) => i.product === p.name)).slice(0, 3);
  // Guides pour se lancer (rotation sur toutes les fiches, plus un guide propre à l'univers).
  const guides = sellGuides([...PRODUCT_PAGES, ...EXTRA_PRODUCTS].findIndex((x) => x.name === p.name), niche.id);
  const faq = [
    { q: `Pourquoi vendre ce produit ?`, a: p.why },
    { q: "Quelle vidéo faire pour le montrer ?", a: p.video },
    { q: "Qu'est-ce qu'il faut vérifier avant de le vendre ?", a: p.watch },
    { q: "À qui le vendre ?", a: who },
    ...(p.pair ? [{ q: "Avec quels produits le proposer ?", a: p.pair }] : []),
    { q: "À quel prix le vendre ?", a: idea.price },
  ];
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Idées de produits", "/idees-produits"], [`Idées ${niche.label.toLowerCase()}`, `/idees-produits/${idea.slug}`], [p.name, `/vendre/${slug}`]])) }} />
      <PageHero eyebrow={`Idée de produit · ${niche.label}`} title={<>{p.name} : le vendre en ligne</>} subtitle={`${brief}.`}>
        <Link href={quiz} className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover px-6 py-3.5 text-[15px] font-semibold text-white">Créer ma boutique avec ce produit <ArrowRight className="h-4 w-4" /></Link>
        <p className="mt-2 text-xs text-fg-faint">Aperçu gratuit · 2 minutes · sans carte bancaire</p>
      </PageHero>
      <Container className="max-w-[860px]">
        <div className="grid gap-3 sm:grid-cols-3">
          {[["💡 Pourquoi il plaît", p.why], ["🎬 L'idée de vidéo", p.video], ["⚠️ À vérifier", p.watch]].map(([t, d]) => (
            <div key={t} className="surface rounded-card p-5"><p className="font-semibold">{t}</p><p className="mt-2 text-[15px] text-fg-muted">{d}</p></div>
          ))}
        </div>

        <section className="mt-12">
          <h2 className="text-h2">Bien le vendre</h2>
          <div className="mt-6 divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {[["À qui le vendre", who], ...(p.pair ? [["Avec quoi le proposer", p.pair]] : []), ["À quel prix", idea.price], ["Où trouver tes clients", idea.channels], ["L'erreur à éviter dans cet univers", idea.avoid]].map(([q, a]) => (
              <div key={q} className="py-5"><h3 className="text-lg font-medium">{q}</h3><p className="mt-1.5 text-[15px] text-fg-muted">{a}</p></div>
            ))}
          </div>
          <p className="mt-4 text-sm text-fg-faint">Ce sont des pistes, pas une garantie : aucun produit n&apos;est sûr de se vendre. Commande un échantillon et teste avant d&apos;investir plus.</p>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Pour te lancer avec ce produit</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {guides.map((g) => (
              <li key={g.href}>
                <Link href={g.href} className="flex h-full items-center justify-between gap-3 rounded-[14px] border border-white/10 bg-white/[0.03] px-4 py-3 text-[15px] text-fg transition-colors hover:border-white/25">
                  <span>{g.label.replace(/ ([?!:;])/g, "\u00a0$1") /* espace insécable : le « ? » ne passe pas seul à la ligne */}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-fg-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <ExampleStores path={`/vendre/${slug}`} />

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-[20px] border border-white/15 bg-white/[0.03] p-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-lg font-semibold">Ta boutique pour ce produit, en 3 minutes</p>
            <p className="mt-1 text-sm text-fg-muted">Nom, design, textes et photos : Vigenia crée l&apos;aperçu de ta boutique Shopify gratuitement.</p>
          </div>
          <Link href={quiz} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover px-5 py-3 text-sm font-semibold text-white">Voir l&apos;aperçu gratuit <ArrowRight className="h-4 w-4" /></Link>
        </div>

        <section className="mt-14">
          <h2 className="text-h2">D&apos;autres idées : {niche.label.toLowerCase()}</h2>
          {/* 3 idées tout de suite, les autres (6 au total) derrière « Voir plus ». */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {others.slice(0, 3).map((name) => <IdeaCard key={name} name={name} hook={hook(name)} />)}
          </div>
          {others.length > 3 && (
            <details className="group mt-3">
              <summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-semibold hover:border-white/40 group-open:hidden">Voir {others.length - 3} autres idées <ArrowRight className="h-4 w-4 rotate-90" /></summary>
              <div className="grid gap-3 sm:grid-cols-3">
                {others.slice(3).map((name) => <IdeaCard key={name} name={name} hook={hook(name)} />)}
              </div>
            </details>
          )}
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <Link href={`/idees-produits/${idea.slug}`} className="rounded-full bg-white/[0.06] px-4 py-2 font-medium hover:bg-white/[0.1]">Toutes les idées {niche.label.toLowerCase()} →</Link>
            <Link href="/idees-produits" className="rounded-full bg-white/[0.06] px-4 py-2 font-medium hover:bg-white/[0.1]">Plus de niches →</Link>
            <Link href="/classements" className="rounded-full bg-white/[0.06] px-4 py-2 font-medium hover:bg-white/[0.1]">Nos tier lists →</Link>
            {inRankings.map((r) => <Link key={r.slug} href={`/classements/${r.slug}`} className="rounded-full bg-white/[0.06] px-4 py-2 font-medium hover:bg-white/[0.1]">{r.h1} →</Link>)}
            {inGifts.map((g) => <Link key={g.slug} href={`/idees-cadeaux/${g.slug}`} className="rounded-full bg-white/[0.06] px-4 py-2 font-medium hover:bg-white/[0.1]">Idées cadeaux pour {g.who} →</Link>)}
          </div>
          <Link href="/app/idees" className="mt-4 flex items-center gap-3 rounded-card border border-[#3dff9a]/25 bg-[#3dff9a]/[0.06] p-4 hover:border-[#3dff9a]/50">
            <span className="text-2xl" aria-hidden>🎄</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">Encore plus d&apos;idées dans ton espace</span><span className="block text-[13.5px] text-fg-muted">Les niches de Noël (pour elle, pour lui, maison, animaux) avec tous les produits classés, à voir une fois connecté.</span></span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </section>
        <KeyGuides />
      </Container>
    </>
  );
}

// Carte d'idée : le nom, puis ce qui donne envie de le vendre.
function IdeaCard({ name, hook }: { name: string; hook: string }) {
  return (
    <Link href={`/vendre/${productSlug(name)}`} className="surface group block rounded-card p-4 transition-colors hover:border-white/25">
      <p className="text-[15.5px] font-semibold group-hover:text-accent">{name} →</p>
      {hook && <p className="mt-1 line-clamp-2 text-[13.5px] text-fg-muted">{hook}</p>}
    </Link>
  );
}
