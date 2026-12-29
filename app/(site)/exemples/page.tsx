import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { FinalCta } from "@/components/site/FinalCta";
import { PageHero } from "@/components/site/PageHero";
import { StoreFrame } from "@/components/site/StoreFrame";
import { SHOWCASE } from "@/lib/content/showcase";
import { hubLd } from "@/lib/seo/hub";
import { FaqSection } from "@/components/site/Faq";
import { DataTable } from "@/components/site/DataTable";

export const metadata: Metadata = { title: "Exemples de boutiques Shopify créées avec l'IA", description: "De vraies boutiques Shopify créées par l'IA de Vigenia à partir de deux lignes : design, textes, photos et fiche produit, montrés tels quels.", alternates: { canonical: "/exemples" } };

// Questions fréquentes de la page (visibles, et en données structurées FAQPage pour Google et les assistants IA).
// Les boutiques en tableau (tirées de SHOWCASE) : un résumé lisible par Google et les assistants IA.
const STORES_TABLE = {
  caption: `Les ${SHOWCASE.length} boutiques en un coup d'œil`,
  head: ["Boutique", "Univers", "Produit vendu"],
  rows: SHOWCASE.map((s) => [s.name, s.category, s.product]),
};

const HUB_FAQ = [
  { q: "Ces boutiques ont-elles vraiment été créées avec Vigenia ?", a: "Oui : ce sont de vraies boutiques générées par Vigenia, avec leurs photos et leurs textes d'origine. Seule leur présentation sur cette page reprend les couleurs de chaque marque." },
  { q: "Puis-je obtenir une boutique dans le même style ?", a: "Tu choisis l'ambiance au moment de la création, et l'IA adapte le design, les couleurs et le ton à ton produit. Chaque boutique reste unique, car elle est construite autour de ton produit et de ton public." },
  { q: "Quels univers montrent ces exemples ?", a: "Auto, cuisine, gaming, gourmandise, maison connectée, maroquinerie, sport et tech : le design et le ton changent d'une boutique à l'autre selon le produit et les clients visés." },
];

export default function ExamplesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd("Exemples", "/exemples", metadata, SHOWCASE.map((x) => [x.name, `/exemples/${x.slug}`] as [string, string]))) }} />
      <PageHero eyebrow="Exemples" title={<>De vraies <span className="serif-accent">boutiques</span></>} subtitle="Des boutiques réellement créées avec Vigenia, avec de vrais produits. Clique pour voir le brief et ce que l'IA a construit." />
      <Container>
        <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
          {SHOWCASE.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 2) * 100}>
              <Link href={`/exemples/${s.slug}`} className="group block">
                <div className="rounded-card p-5 pb-8 transition-transform duration-500 ease-out group-hover:-translate-y-1 sm:p-8 sm:pb-10" style={{ background: `linear-gradient(160deg, ${s.palette.accent}, ${s.palette.ink})` }}>
                  <StoreFrame s={s} />
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xl tracking-tight">{s.name}</p>
                    <p className="mt-1 text-sm text-fg-muted">{s.category} · {s.language}</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-fg-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
                </div>
                <p className="mt-3 border-l border-accent/40 pl-3 text-[15px] text-fg-muted">« {s.brief} »</p>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mx-auto mt-16 max-w-[860px]"><DataTable table={STORES_TABLE} /></div>
      </Container>
      <FaqSection title="Questions fréquentes" items={HUB_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      <FinalCta />
    </>
  );
}
