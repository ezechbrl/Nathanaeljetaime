import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { QUESTIONS, QUESTION_CATS, questionSlug } from "@/lib/content/questions";
import { hubLd } from "@/lib/seo/hub";
import { FaqSection } from "@/components/site/Faq";

export const metadata: Metadata = { title: "Questions sur Shopify, AliExpress et le e-commerce", description: "Créer sa boutique Shopify, importer un produit AliExpress, dropshipping, paiement, livraison, légal : les réponses simples aux questions qu'on se pose.", alternates: { canonical: "/questions" } };

// Questions fréquentes de la page (visibles, et en données structurées FAQPage pour Google et les assistants IA).
const HUB_FAQ = [
  { q: "Comment trouver rapidement une réponse ?", a: "Les questions sont rangées par thème : Shopify, dropshipping, IA, paiement et livraison, légal, chiffres et rentabilité… Chaque page commence par une réponse courte, puis détaille les étapes et les conseils." },
  { q: "Les réponses sont-elles à jour ?", a: "Chaque page affiche la date de sa dernière modification. Pour les règles qui changent souvent, comme la fiscalité ou les obligations des vendeurs, vérifie aussi sur service-public.fr avant de décider." },
  { q: "Ma question n'est pas dans la liste, que faire ?", a: "Pose-la directement au créateur de Vigenia depuis la page « Parler au créateur » : il te répond lui-même, avant même que tu crées une boutique." },
];

export default function QuestionsIndex() {
  const cats = [...QUESTION_CATS, ...new Set(QUESTIONS.map((q) => q.cat).filter((c) => !(QUESTION_CATS as readonly string[]).includes(c)))];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd("Questions", "/questions", metadata)) }} />
      <PageHero eyebrow="Questions" title="Tes questions sur Shopify et le e-commerce" subtitle="Des réponses simples et honnêtes aux questions qu'on se pose quand on lance sa boutique." />
      <Container className="max-w-[900px] space-y-10">
        {cats.map((c) => {
          const list = QUESTIONS.filter((q) => q.cat === c);
          if (!list.length) return null;
          return (
            <section key={c}>
              <h2 className="text-xl font-semibold">{c}</h2>
              <div className="mt-3 divide-y divide-white/[0.07] border-y border-white/[0.07]">{list.map((q) => <Link key={q.q} href={`/questions/${questionSlug(q.q)}`} className="block py-3 text-[15px] hover:text-accent">{q.q}</Link>)}</div>
            </section>
          );
        })}
      </Container>
      <FaqSection title="Questions fréquentes" items={HUB_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </>
  );
}
