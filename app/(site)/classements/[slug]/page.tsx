import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { ChristmasCountdown } from "@/components/site/ChristmasCountdown";
import { TierBoard } from "@/components/site/TierBoard";
import { boardItems } from "@/lib/content/ranking-board";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { ALL_RANKINGS as RANKINGS } from "@/lib/content/rankings";
import { PRODUCT_PAGES, productSlug } from "@/lib/content/product-pages";
import { EXTRA_PRODUCTS } from "@/lib/content/product-pages-extra";
import { GIFT_GUIDES } from "@/lib/content/gift-guides";
import { fitDescription, fitTitle } from "@/lib/seo-fit";
import { crumbLd } from "@/lib/seo/crumbs";
import { ExampleStores } from "@/components/site/ExampleStores";

const ALL_PRODUCTS = [...PRODUCT_PAGES, ...EXTRA_PRODUCTS];
// Raison affichée : celle du classement, ou à défaut celle de la page du produit.
const whyOf = (i: { why: string; product?: string }) => i.why || ALL_PRODUCTS.find((p) => p.name === i.product)?.why || "";

export function generateStaticParams() {
  return RANKINGS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = RANKINGS.find((x) => x.slug === slug);
  return r ? { title: fitTitle(r.title, r.title.replace(/ en ligne( quand on débute)?$/, "")), description: fitDescription(r.description), alternates: { canonical: `/classements/${slug}` } } : {};
}

// Tier list : une rangée par niveau (S, A, B, C), puis le détail de chaque élément avec sa raison.
// Données structurées : chaque élément porte son niveau et sa raison, pour les moteurs et les assistants IA.
export default async function RankingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = RANKINGS.find((x) => x.slug === slug);
  if (!r) notFound();
  const board = boardItems(r);
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: r.h1, url: `https://vigenia.com/classements/${r.slug}`, itemListElement: r.items.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name, description: `Niveau ${i.tier} : ${i.why}`, ...(i.product ? { url: `https://vigenia.com/vendre/${productSlug(i.product)}` } : {}) })) };
  const faqLd = r.faq?.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: r.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null;
  // Les autres classements : 9 liens, décalés selon la page pour que chaque classement reçoive des liens.
  const others = RANKINGS.filter((x) => x.slug !== r.slug);
  const start = RANKINGS.findIndex((x) => x.slug === r.slug);
  const shown = Array.from({ length: Math.min(9, others.length) }, (_, k) => others[(start + k) % others.length]);
  const gift = r.gift ? GIFT_GUIDES.find((g) => g.slug === r.gift) : undefined;
  const ctaTitle = r.cta ?? (r.slug.includes("noel") ? "Lance ta boutique avant les fêtes" : "Lance ta boutique avec ton produit");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Classements", "/classements"], [r.h1, `/classements/${r.slug}`]])) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
      <PageHero eyebrow="Classement" title={r.h1} subtitle={r.intro} />
      <Container className="max-w-[980px]">
        {r.slug.includes("noel") && <div className="mb-6"><ChristmasCountdown /></div>}

        <TierBoard items={board} />

        {/* Comment s'en servir : 3 étapes concrètes. */}
        <section className="mt-10">
          <h2 className="text-h2">Comment utiliser ce classement</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ["1", "Choisis dans S ou A", "Prends un produit (ou un thème de boutique) qui te parle et que tu sais montrer en vidéo."],
              ["2", "Teste avant d'investir", "Commande un échantillon, vérifie le délai réel de livraison et calcule ta marge avec tous les frais."],
              ["3", "Lance et montre-le", "Crée ta boutique, publie des vidéos courtes chaque jour et affiche une date limite de commande claire."],
            ].map(([n, h, p]) => (
              <li key={n} className="surface rounded-card p-4">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] text-sm font-bold text-white">{n}</span>
                <p className="mt-3 font-semibold">{h}</p>
                <p className="mt-1 text-[14px] text-fg-muted">{p}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-8 rounded-[18px] border border-white/10 bg-white/[0.03] p-5">
          <h2 className="font-semibold">Nos critères</h2>
          <ul className="mt-2 space-y-1.5 text-[15px] text-fg-muted">{r.criteria.map((c) => <li key={c} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" />{c}</li>)}</ul>
          <p className="mt-3 text-sm text-fg-faint">Ce classement est notre avis selon ces critères, pas un classement des ventes : aucun produit n&apos;est sûr de se vendre. Teste avant d&apos;investir.</p>
        </section>

        {r.note && <p className="mt-6 rounded-[16px] border border-[#ffa94d]/40 bg-[#ffa94d]/10 p-4 text-[15px]"><b>Important :</b> {r.note}</p>}

        {r.faq?.length ? (
          <section className="mt-10">
            <h2 className="text-h2">Questions fréquentes</h2>
            <div className="mt-4 divide-y divide-white/10 rounded-[18px] border border-white/10">
              {r.faq.map((f) => (
                <div key={f.q} className="p-5">
                  <h3 className="font-semibold">{f.q}</h3>
                  <p className="mt-2 text-[15px] text-fg-muted">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <ExampleStores path={`/classements/${slug}`} />

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-[20px] border border-white/15 bg-white/[0.03] p-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-lg font-semibold">{ctaTitle}</p>
            <p className="mt-1 text-sm text-fg-muted">Choisis ton produit : Vigenia crée l&apos;aperçu de ta boutique Shopify gratuitement, en quelques minutes.</p>
          </div>
          <Link href="/quiz" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover px-5 py-3 text-sm font-semibold text-white">Créer ma boutique <ArrowRight className="h-4 w-4" /></Link>
        </div>

        <section className="mt-12">
          <h2 className="text-h2">Les autres classements</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {shown.map((x) => <Link key={x.slug} href={`/classements/${x.slug}`} className="surface rounded-card p-4 text-[15px] hover:text-accent">{x.h1} →</Link>)}
            {gift ? <Link href={`/idees-cadeaux/${gift.slug}`} className="surface rounded-card p-4 text-[15px] hover:text-accent">Idées cadeaux pour {gift.who} →</Link> : <Link href="/idees-cadeaux/cadeau-noel-original" className="surface rounded-card p-4 text-[15px] hover:text-accent">Idées cadeaux de Noël originales →</Link>}
          </div>
        </section>
      </Container>
    </>
  );
}
