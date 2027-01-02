import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { FREE_TOOL_PAGES } from "@/lib/content/free-tools";
import { hubLd } from "@/lib/seo/hub";
import { FaqSection } from "@/components/site/Faq";

export const metadata: Metadata = {
  title: "Outils gratuits pour créer ta boutique en ligne",
  description: "Générateurs de nom, de slogan, de description et de FAQ, idées TikTok, légendes Instagram, calculateurs (marge, prix, remise, ROAS…), lien UTM et aperçu Google.",
  alternates: { canonical: "/outils-gratuits" },
};

// Trois familles d'outils : les générateurs (IA), les calculateurs et les outils pour Google (sans IA, tout se passe dans le navigateur).
const CALCULATORS = new Set<string>(["margin", "price", "breakeven", "roas", "conversion", "discount"]);
const WEB_TOOLS = new Set<string>(["utm", "serp"]); // outils pour Google et le suivi des visites, sans IA
const kindOf = (tool: string) => (CALCULATORS.has(tool) ? "calc" : WEB_TOOLS.has(tool) ? "web" : "ai");
const GROUPS = [
  { title: "Les générateurs IA", text: "Nom, slogan, textes et idées de contenu, écrits par l'IA en quelques secondes et prêts à copier.", kind: "ai" },
  { title: "Les calculateurs pour vendeurs", text: "Marge, prix de vente, remise, rentabilité, publicité et conversion : entre tes chiffres, le résultat s'affiche tout de suite.", kind: "calc" },
  { title: "Les outils pour Google et le suivi", text: "Aperçu de ta page dans Google et liens de suivi UTM : tout se passe dans ton navigateur, rien n'est envoyé.", kind: "web" },
];

// Questions fréquentes de la page (visibles, et en données structurées FAQPage pour Google et les assistants IA).
const HUB_FAQ = [
  { q: "Les outils sont-ils vraiment gratuits ?", a: "Oui : ils s'utilisent sans inscription et sans carte bancaire, directement sur la page. Aucun abonnement n'est demandé pour obtenir le résultat." },
  { q: "Mes chiffres sont-ils enregistrés ?", a: "Pas avec les calculateurs : le calcul se fait dans ton navigateur et tes chiffres ne sont envoyés nulle part. Les générateurs IA, eux, transmettent ta description à l'IA pour rédiger le résultat." },
  { q: "Quelle différence entre ces outils et Vigenia ?", a: "Chaque outil règle une petite tâche : une description, un nom, une marge. Vigenia assemble tout cela en une boutique Shopify complète, prête à installer sur ton compte." },
];

export default function FreeToolsHub() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd("Outils gratuits", "/outils-gratuits", metadata, FREE_TOOL_PAGES.map((t) => [t.h1, `/outils-gratuits/${t.slug}`] as [string, string]))) }} />
      <PageHero eyebrow="Outils gratuits" title={<>Des outils <span className="serif-accent">gratuits</span> pour ta boutique</>} subtitle="Générateurs IA, calculateurs et outils pour Google, sans inscription ni carte bancaire : un résultat en quelques secondes." />
      <Container className="max-w-[1050px] space-y-12">
        {GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="text-2xl font-semibold tracking-tight">{g.title}</h2>
            <p className="mt-1.5 text-[15px] text-fg-muted">{g.text}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FREE_TOOL_PAGES.filter((t) => kindOf(t.tool) === g.kind).map((t) => (
                <Link key={t.slug} href={`/outils-gratuits/${t.slug}`} className="surface group flex flex-col rounded-card p-6 transition-transform hover:-translate-y-1">
                  <h3 className="text-xl tracking-tight transition-colors group-hover:text-accent">{t.h1}</h3>
                  <p className="mt-2 flex-1 text-[15px] text-fg-muted">{t.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">Essayer gratuitement <ArrowRight className="h-4 w-4" /></span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </Container>
      <FaqSection title="Questions fréquentes" items={HUB_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </>
  );
}
