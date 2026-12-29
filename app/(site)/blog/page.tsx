import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { PageHero } from "@/components/site/PageHero";
import { POSTS } from "@/lib/content/blog";
import { formatDate } from "@/lib/format";
import { hubLd } from "@/lib/seo/hub";
import { FaqSection } from "@/components/site/Faq";

export const metadata: Metadata = { title: "Blog e-commerce : guides pour lancer ta boutique en ligne", description: "Guides simples pour débutants : trouver quoi vendre, créer ta boutique Shopify, fixer tes prix, trouver un fournisseur et tes premiers clients.", alternates: { canonical: "/blog" } };

// Questions fréquentes de la page (visibles, et en données structurées FAQPage pour Google et les assistants IA).
const HUB_FAQ = [
  { q: "Par quel guide commencer quand on débute ?", a: "Par le guide pour créer une boutique en ligne quand on débute, puis ceux sur le choix d'une niche et sur le prix d'une boutique Shopify. Ils posent les bases avant de parler de publicité ou de fournisseurs." },
  { q: "Les guides du blog sont-ils gratuits ?", a: "Oui : tous les articles se lisent librement, sans inscription ni adresse e-mail. Pour faire tes propres calculs, les calculateurs gratuits (marge, prix de vente, seuil de rentabilité) complètent les guides." },
  { q: "Les articles sont-ils mis à jour ?", a: "Oui, quand une règle, un prix ou une méthode change. La date de mise à jour apparaît sous le titre de l'article lorsqu'il a été révisé." },
];

export default function BlogPage() {
  const [first, ...rest] = POSTS;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd("Blog", "/blog", metadata, POSTS.map((p) => [p.title, `/blog/${p.slug}`] as [string, string]))) }} />
      <PageHero eyebrow="Blog" title={<>Vendre sur Shopify, <span className="serif-accent">concrètement</span></>} subtitle="Des guides courts et actionnables, sans jargon.">
        <a href="/classements/meilleurs-produits-a-vendre-noel" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-sm hover:border-white/35">🎄 Tier list : les meilleurs produits à vendre pour Noël →</a>
      </PageHero>
      <Container className="max-w-[1050px]">
        <Reveal>
          <Link href={`/blog/${first.slug}`} className="surface group grid gap-8 rounded-card p-7 sm:p-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-sm text-accent">{first.category} · {first.readingMinutes} min</p>
              <h2 className="mt-3 text-h2 transition-colors group-hover:text-accent">{first.title}</h2>
            </div>
            <div className="flex flex-col justify-between gap-6">
              <p className="text-[17px] leading-relaxed text-fg-muted">{first.excerpt}</p>
              <p className="text-sm text-fg-faint">{formatDate(first.date)}</p>
            </div>
          </Link>
        </Reveal>
        <div className="mt-6 divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {rest.map((p, i) => (
            <Reveal key={p.slug} delay={i * 60}>
              <Link href={`/blog/${p.slug}`} className="group grid gap-3 py-8 sm:grid-cols-[160px_1fr_auto] sm:items-baseline sm:gap-8">
                <p className="text-sm text-fg-faint">{formatDate(p.date)}</p>
                <div>
                  <h2 className="text-xl tracking-tight transition-colors group-hover:text-accent sm:text-2xl">{p.title}</h2>
                  <p className="mt-2 text-[15px] text-fg-muted">{p.excerpt}</p>
                </div>
                <p className="text-sm text-fg-muted">{p.category}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
      <FaqSection title="Questions fréquentes" items={HUB_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </>
  );
}
