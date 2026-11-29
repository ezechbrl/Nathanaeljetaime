import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { ChristmasCountdown } from "@/components/site/ChristmasCountdown";
import { TierBoard, type BoardItem } from "@/components/site/TierBoard";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { ALL_RANKINGS as RANKINGS } from "@/lib/content/rankings";
import { PRODUCT_PAGES, productSlug } from "@/lib/content/product-pages";
import { EXTRA_PRODUCTS } from "@/lib/content/product-pages-extra";

const ALL_PRODUCTS = [...PRODUCT_PAGES, ...EXTRA_PRODUCTS];
// Raison affichée : celle du classement, ou à défaut celle de la page du produit.
const whyOf = (i: { why: string; product?: string }) => i.why || ALL_PRODUCTS.find((p) => p.name === i.product)?.why || "";

export function generateStaticParams() {
  return RANKINGS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = RANKINGS.find((x) => x.slug === slug);
  return r ? { title: r.title, description: r.description, alternates: { canonical: `/classements/${slug}` } } : {};
}

// Tier list : une rangée par niveau (S, A, B, C), puis le détail de chaque élément avec sa raison.
export default async function RankingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = RANKINGS.find((x) => x.slug === slug);
  if (!r) notFound();
  const prod = (name?: string) => (name ? ALL_PRODUCTS.find((p) => p.name === name) : undefined);
  const board: BoardItem[] = r.items.map((i) => {
    const p = prod(i.product);
    return {
      id: productSlug(i.name), name: i.name, tier: i.tier, why: whyOf(i),
      audience: p && p.why !== i.why ? p.why : undefined, video: p?.video, watch: p?.watch,
      href: p ? `/vendre/${productSlug(p.name)}` : undefined,
      examples: i.examples?.map((e) => ({ name: e, href: prod(e) ? `/vendre/${productSlug(e)}` : undefined })),
    };
  });
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: r.h1, itemListElement: r.items.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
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

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-[20px] border border-white/15 bg-white/[0.03] p-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-lg font-semibold">Lance ta boutique avant les fêtes</p>
            <p className="mt-1 text-sm text-fg-muted">Choisis ton produit : Vigenia crée l&apos;aperçu de ta boutique Shopify gratuitement, en quelques minutes.</p>
          </div>
          <Link href="/quiz" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover px-5 py-3 text-sm font-semibold text-white">Créer ma boutique <ArrowRight className="h-4 w-4" /></Link>
        </div>

        <section className="mt-12">
          <h2 className="text-h2">Les autres classements</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {RANKINGS.filter((x) => x.slug !== r.slug).slice(0, 9).map((x) => <Link key={x.slug} href={`/classements/${x.slug}`} className="surface rounded-card p-4 text-[15px] hover:text-accent">{x.h1} →</Link>)}
            <Link href="/idees-cadeaux/cadeau-noel-original" className="surface rounded-card p-4 text-[15px] hover:text-accent">Idées cadeaux de Noël originales →</Link>
          </div>
        </section>
      </Container>
    </>
  );
}
