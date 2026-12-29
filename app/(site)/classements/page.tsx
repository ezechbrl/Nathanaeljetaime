import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { ALL_RANKINGS as RANKINGS } from "@/lib/content/rankings";
import { hubLd } from "@/lib/seo/hub";
import { FaqSection } from "@/components/site/Faq";
import { DataTable, type TableData } from "@/components/site/DataTable";

export const metadata: Metadata = { title: "Classements : les meilleurs produits et boutiques à lancer", description: "Nos tier lists des meilleurs produits à vendre (débutant, saisons, fêtes, univers) et des meilleures boutiques à lancer, avec nos critères.", alternates: { canonical: "/classements" } };

// Les produits classés S de chaque classement, en un tableau (lisible par Google et les assistants IA).
const shortLabel = (h1: string) => h1.replace(/ \(tier list[^)]*\)$/, "").replace(/^Les meilleurs produits /, "Produits ").replace(/^Les meilleures boutiques en ligne /, "Boutiques ").replace(/^Les produits les plus /, "Produits les plus ");
const S_TABLE: TableData = {
  caption: "Ce qui est classé S (à lancer en priorité) dans chaque classement",
  head: ["Classement", "Classés S"],
  rows: RANKINGS.map((r) => [shortLabel(r.h1), r.items.filter((i) => i.tier === "S").map((i) => i.name).join(", ")]),
};

// Questions fréquentes de la page (visibles, et en données structurées FAQPage pour Google et les assistants IA).
const HUB_FAQ = [
  { q: "Comment sont établis ces classements ?", a: "Ce sont nos avis, fondés sur des critères affichés sur chaque page : utilité réelle, facilité à montrer le produit en vidéo, livraison simple et risques (tailles, normes, retours). Ils ne reposent pas sur des chiffres de ventes." },
  { q: "Que signifient les rangs S, A, B et C ?", a: "S : à lancer en priorité. A : très bon choix. B : possible, avec un bon angle. C : à éviter pour l'instant, souvent à cause des normes, de la fragilité du produit ou du risque de retours." },
  { q: "Un produit classé C est-il forcément un mauvais produit ?", a: "Non : il peut très bien se vendre, mais il demande plus d'expérience, de budget ou de précautions. Pour une première boutique, mieux vaut commencer par un produit S ou A et garder les autres pour plus tard." },
];

export default function RankingsIndex() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd("Classements", "/classements", metadata, RANKINGS.map((r) => [r.h1, `/classements/${r.slug}`] as [string, string]))) }} />
      <PageHero eyebrow="Classements" title="Les tier lists de Vigenia" subtitle="Les meilleurs produits à vendre et les meilleures boutiques à lancer, classés selon des critères clairs." />
      <Container className="max-w-[900px]">
        <div className="grid gap-3 sm:grid-cols-2">
          {RANKINGS.map((r) => <Link key={r.slug} href={`/classements/${r.slug}`} className="surface rounded-card p-5 hover:text-accent"><p className="font-semibold">{r.h1}</p><p className="mt-1 text-sm text-fg-muted">{r.items.length} éléments classés S, A, B, C</p></Link>)}
        </div>
        <DataTable table={S_TABLE} />
      </Container>
      <FaqSection title="Questions fréquentes" items={HUB_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </>
  );
}
