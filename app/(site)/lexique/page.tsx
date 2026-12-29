import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { GLOSSARY, termSlug } from "@/lib/content/glossary";
import { crumbLd } from "@/lib/seo/crumbs";
import { FaqSection } from "@/components/site/Faq";

export const metadata: Metadata = {
  title: "Lexique de l'e-commerce : les mots pour vendre en ligne",
  description: "Dropshipping, taux de conversion, panier moyen, SEO, CGV… Tous les mots de l'e-commerce expliqués simplement, avec un exemple et un conseil.",
  alternates: { canonical: "/lexique" },
};

// Sommaire du lexique, par ordre alphabétique.

// Le lexique entier (DefinedTermSet), auquel chaque définition renvoie (même @id que sur les pages des mots).
const termSetLd = {
  "@context": "https://schema.org", "@type": "DefinedTermSet", "@id": "https://vigenia.com/lexique", name: "Lexique de l'e-commerce Vigenia", url: "https://vigenia.com/lexique", inLanguage: "fr-FR",
  hasDefinedTerm: GLOSSARY.map((t) => ({ "@type": "DefinedTerm", name: t.term, url: `https://vigenia.com/lexique/${termSlug(t.term)}` })),
};
// Questions fréquentes de la page (visibles, et en données structurées FAQPage pour Google et les assistants IA).
const HUB_FAQ = [
  { q: "À quoi sert ce lexique du e-commerce ?", a: `À comprendre les mots qu'on croise en lançant une boutique : ${GLOSSARY.length} termes expliqués simplement, du panier moyen au taux de conversion, avec des liens vers les guides.` },
  { q: "Les définitions sont-elles adaptées aux débutants ?", a: "Oui : chaque mot est expliqué en une phrase claire, puis détaillé en deux parties avec les questions qu'on se pose le plus. Aucun jargon n'est supposé connu." },
  { q: "Quelle différence entre le lexique et les questions ?", a: "Le lexique définit un mot, par exemple « dropshipping », alors que les pages questions répondent à un problème précis, comme choisir un fournisseur ou fixer un prix. Les deux se renvoient l'un vers l'autre." },
];

export default function GlossaryIndex() {
  const sorted = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, "fr"));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([termSetLd, crumbLd([["Lexique", "/lexique"]])]) }} />
      <PageHero eyebrow="Lexique" title="Les mots de l'e-commerce, expliqués simplement" subtitle={`${GLOSSARY.length} mots à connaître pour lancer et faire vendre ta boutique en ligne, avec un exemple et un conseil pour chacun.`} />
      <Container className="max-w-[1000px]">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((t) => <Link key={t.term} href={`/lexique/${termSlug(t.term)}`} className="surface rounded-card p-4 text-[15px] transition-colors hover:text-accent">{t.term}</Link>)}
        </div>
      </Container>
      <FaqSection title="Questions fréquentes" items={HUB_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </>
  );
}
