import { FaqSection } from "@/components/site/Faq";
import { Hero } from "@/components/site/Hero";
import { LpSteps } from "@/components/site/LpSteps";
import { ShowcaseGrid } from "@/components/site/ShowcaseGrid";
import { Reviews } from "@/components/site/Reviews";
import { StickyCta } from "@/components/site/StickyCta";
import type { Metadata } from "next";
import { HOME_FAQ } from "@/lib/content/faq";
import { appLd } from "@/lib/seo/brand";

export const metadata: Metadata = {
  title: { absolute: "Vigenia : créer une boutique Shopify avec l'IA en 3 minutes" },
  alternates: { canonical: "/" },
  description: "Crée ta boutique Shopify avec l'IA en 3 minutes : étude de marché, textes, photos et design, à installer en 2 étapes guidées. Aperçu gratuit, sans carte.",
};

// Les avis approuvés sont relus toutes les 10 minutes.
export const revalidate = 600;

export default function HomePage() {
  return (
    <>
      {/* Données structurées pour Google : le site et le logiciel, avec les vrais prix (aucune note inventée). */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([
        { "@context": "https://schema.org", "@type": "WebSite", "@id": "https://vigenia.com/#site", name: "Vigenia", url: "https://vigenia.com", inLanguage: "fr-FR" },
        appLd("Vigenia crée ta boutique Shopify avec l'IA en 3 minutes : nom, design, textes, photos et fiche produit."),
        { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HOME_FAQ.slice(0, 5).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      ]) }} />
      {/* Accueil raccourci (30 nov.) : titre et création, démo, 3 étapes, boutiques, avis réels, questions. */}
      <Hero />
      <LpSteps />
      <ShowcaseGrid />
      <Reviews />
      <FaqSection
        title={<>Les questions qu'on nous <span className="serif-white">pose vraiment</span></>}
        subtitle="Prix, Shopify, résultat : on répond franchement."
        items={HOME_FAQ.slice(0, 5)}
        mobileCount={3}
      />
      <StickyCta />
    </>
  );
}
