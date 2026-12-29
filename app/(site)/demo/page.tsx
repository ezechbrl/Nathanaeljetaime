import type { Metadata } from "next";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { DemoVideos } from "@/components/site/DemoVideos";
import { PageHero } from "@/components/site/PageHero";
import { FinalCta } from "@/components/site/FinalCta";
import { crumbLd } from "@/lib/seo/crumbs";
import { FaqSection } from "@/components/site/Faq";

export const metadata: Metadata = { title: { absolute: "Démo vidéo : une boutique Shopify créée par l'IA · Vigenia" }, alternates: { canonical: "/demo" }, description: "La vraie app Vigenia filmée du début à la fin : un brief de deux lignes devient une boutique Shopify complète, avec textes, photos, design et fiche produit." };

const TIMELINE = [
  { t: "0:00", title: "Le brief", text: "Deux lignes : ton produit, ta cible, l'ambiance voulue. Ou le lien d'une page produit." },
  { t: "0:40", title: "La stratégie", text: "Marché, persona, promesse, trois offres et les objections d'achat avec leurs réponses." },
  { t: "2:00", title: "La boutique", text: "Identité, page d'accueil, fiche produit, FAQ, pages, visuels. Tu relis et tu ajustes en discutant." },
  { t: "4:30", title: "La publication", text: "Thème, produits, pages et menus arrivent dans ta boutique Shopify, en brouillon." },
];

// Questions fréquentes de la page (visibles, et en données structurées FAQPage pour Google et les assistants IA).
const HUB_FAQ = [
  { q: "Que montre la vidéo de démo ?", a: "L'application Vigenia réelle, filmée du brief jusqu'à la publication : on donne le produit, l'IA prépare la stratégie puis la boutique, on relit le résultat, et le thème arrive dans Shopify en brouillon." },
  { q: "Combien de temps prend la création d'une boutique ?", a: "Quelques minutes pour que l'IA prépare tout. Ajoute ensuite le temps de tout relire, de faire tes retouches et de relier Shopify. Les vidéos de cette page sont accélérées pour aller à l'essentiel." },
  { q: "La boutique est-elle publiée tout de suite ?", a: "Non : le thème, les produits, les pages et les menus arrivent en brouillon dans ta boutique Shopify. Tu vérifies les prix, la livraison et les informations obligatoires, puis tu publies quand tu es prêt." },
  { q: "Peut-on essayer avec son propre produit ?", a: "Oui : l'aperçu se crée gratuitement, sans carte bancaire, à partir d'une idée ou du lien d'un produit. Le paiement n'intervient qu'au moment d'installer la version complète dans Shopify." },
];

// Vidéo affichée par défaut (« Décrire ») : données structurées VideoObject pour Google Vidéos, Bing et les assistants IA.
const VIDEO_LD = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "Démo Vigenia : une phrase, une boutique Shopify",
  description: "Enregistrement réel de l'application Vigenia, accéléré : on décrit son projet en une phrase, l'IA analyse le marché, crée l'identité, la page d'accueil, la FAQ et les pages, puis la boutique est prête à être débloquée et installée dans Shopify.",
  thumbnailUrl: ["https://vigenia.com/videos/demo-start.jpg"],
  uploadDate: "2026-12-08",
  duration: "PT25S",
  contentUrl: "https://vigenia.com/videos/demo-start.mp4",
  inLanguage: "fr",
  publisher: { "@id": "https://vigenia.com/#org" },
};

export default function DemoPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Démo vidéo", "/demo"]])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(VIDEO_LD) }} />
      <PageHero eyebrow="Comment ça marche" title={<>De ta phrase à ta boutique, <span className="serif-accent">écran par écran</span>.</>} subtitle="La vraie application, filmée du début à la fin : voici ce qui se passe quand tu cliques sur « Générer »." />
      <Container>
        <Reveal><DemoVideos /></Reveal>
        <ol className="mt-20 grid gap-px overflow-hidden rounded-card border border-white/[0.07] bg-white/[0.07] md:grid-cols-4">
          {TIMELINE.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 80} className="bg-bg p-6">
              <p className="font-mono text-xs text-accent">{s.t}</p>
              <p className="mt-3 text-lg tracking-tight">{s.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal className="mt-14 text-center"><ButtonLink href="/inscription" size="lg">Essayer avec mon produit</ButtonLink></Reveal>
      </Container>
      <FaqSection title="Questions fréquentes" items={HUB_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      <FinalCta />
    </>
  );
}
