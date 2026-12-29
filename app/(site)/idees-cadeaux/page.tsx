import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { GIFT_GUIDES } from "@/lib/content/gift-guides";
import { hubLd } from "@/lib/seo/hub";
import { FaqSection } from "@/components/site/Faq";

export const metadata: Metadata = {
  title: "Idées cadeaux : trouve le bon cadeau pour chaque personne",
  description: "Idées cadeaux pour homme, femme, maman, papa, ado, couple, 18 ans, retraite, Saint-Valentin ou naissance, avec un conseil et des produits pour chaque idée.",
  alternates: { canonical: "/idees-cadeaux" },
};

// Questions fréquentes de la page (visibles, et en données structurées FAQPage pour Google et les assistants IA).
const HUB_FAQ = [
  { q: "Pourquoi des idées cadeaux sur Vigenia ?", a: "Parce que les fêtes et les anniversaires font vendre : chaque idée renvoie vers sa fiche « Vendre ce produit », utile pour choisir quoi proposer dans ta boutique avant une date clé." },
  { q: "Les produits cités sont-ils vendus sur Vigenia ?", a: "Non, Vigenia ne vend aucun produit : ce sont des idées. Tu peux les offrir, ou t'en servir pour lancer ta propre boutique Shopify autour d'un cadeau qui plaît." },
  { q: "Quand préparer une boutique de cadeaux ?", a: "Plusieurs semaines avant la fête visée : il faut recevoir un échantillon, vérifier les délais et publier des vidéos. Pour la Saint-Valentin du dimanche 14 février 2027, janvier est le bon moment pour commencer." },
];

export default function GiftsIndex() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd("Idées cadeaux", "/idees-cadeaux", metadata, GIFT_GUIDES.map((g) => [`Idées cadeaux pour ${g.who}`, `/idees-cadeaux/${g.slug}`] as [string, string]))) }} />
      <PageHero eyebrow="Idées cadeaux" title="Trouve le bon cadeau" subtitle="Des sélections d'idées pour chaque personne et chaque budget." />
      <Container className="max-w-[1000px]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GIFT_GUIDES.map((g) => <Link key={g.slug} href={`/idees-cadeaux/${g.slug}`} className="surface rounded-card p-5 transition-colors hover:text-accent"><p className="font-semibold">Pour {g.who}</p><p className="mt-1 text-sm text-fg-muted">{g.picks.slice(0, 3).join(", ")}…</p></Link>)}
        </div>
      </Container>
      <FaqSection title="Questions fréquentes" items={HUB_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </>
  );
}
