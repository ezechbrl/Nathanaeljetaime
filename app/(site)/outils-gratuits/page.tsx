import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { FREE_TOOL_PAGES } from "@/lib/content/free-tools";
import { hubLd } from "@/lib/seo/hub";

export const metadata: Metadata = {
  title: "Outils gratuits pour créer ta boutique en ligne",
  description: "Générateurs de nom, de slogan, de description et de FAQ, idées TikTok, légendes Instagram et calculateurs (marge, prix, remise, ROAS…), sans inscription.",
  alternates: { canonical: "/outils-gratuits" },
};

// Deux familles d'outils : les générateurs (IA) et les calculateurs (sans IA, calcul dans le navigateur).
const CALCULATORS = new Set<string>(["margin", "price", "breakeven", "roas", "conversion", "discount"]);
const GROUPS = [
  { title: "Les générateurs IA", text: "Nom, slogan, textes et idées de contenu, écrits par l'IA en quelques secondes et prêts à copier.", calc: false },
  { title: "Les calculateurs pour vendeurs", text: "Marge, prix de vente, remise, rentabilité, publicité et conversion : entre tes chiffres, le résultat s'affiche tout de suite.", calc: true },
];

export default function FreeToolsHub() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd("Outils gratuits", "/outils-gratuits", metadata, FREE_TOOL_PAGES.map((t) => [t.h1, `/outils-gratuits/${t.slug}`] as [string, string]))) }} />
      <PageHero eyebrow="Outils gratuits" title={<>Des outils <span className="serif-accent">gratuits</span> pour ta boutique</>} subtitle="Générateurs IA et calculateurs, sans inscription ni carte bancaire : un résultat en quelques secondes." />
      <Container className="max-w-[1050px] space-y-12">
        {GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="text-2xl font-semibold tracking-tight">{g.title}</h2>
            <p className="mt-1.5 text-[15px] text-fg-muted">{g.text}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FREE_TOOL_PAGES.filter((t) => g.calc === CALCULATORS.has(t.tool)).map((t) => (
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
    </>
  );
}
