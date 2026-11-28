import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { IDEA_PAGES } from "@/lib/content/product-ideas";
import { NICHES } from "@/lib/niches";

export const metadata: Metadata = {
  title: "Idées de produits à vendre en ligne : 72 idées en 12 univers",
  description: "Quoi vendre sur ta boutique en ligne ? 72 idées de produits classées en 12 univers, avec à qui les vendre, à quel prix et les erreurs à éviter.",
  alternates: { canonical: "/idees-produits" },
};

const FAQ = [
  { q: "Quel produit vendre en ligne quand on débute ?", a: "Un produit léger, peu fragile, facile à montrer en vidéo et qui règle un problème précis. Commence par un seul produit phare, commande un échantillon et teste-le avec quelques vidéos avant d'investir." },
  { q: "Comment savoir si un produit va se vendre ?", a: "Regarde s'il suscite des commentaires et des questions dans les vidéos, s'il est recherché, et calcule ta marge avec tous les frais. Le vrai test reste de le proposer : quelques vidéos et une fiche produit suffisent pour voir les premières réactions." },
  { q: "Quels produits éviter ?", a: "Les contrefaçons et produits sous licence, les produits fragiles ou très lourds, l'électronique sans marquage CE et les produits très réglementés comme les compléments alimentaires." },
  { q: "Comment créer une boutique autour d'une de ces idées ?", a: "Choisis ton idée, puis réponds au quiz de Vigenia ou colle le lien d'un produit : l'IA crée l'aperçu complet de ta boutique Shopify en quelques minutes, gratuitement." },
];

// Sommaire des pages « Idées de produits » (une par univers du quiz).
export default function IdeasIndex() {
  return (
    <>
      <PageHero eyebrow="Idées de produits" title="Quoi vendre sur ta boutique en ligne ?" subtitle="72 idées de produits, rangées en 12 univers. Pour chacun : à qui vendre, à quel prix, comment trouver tes clients et l'erreur à éviter." />
      <Container className="max-w-[1000px]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {IDEA_PAGES.map((p) => {
            const n = NICHES.find((x) => x.id === p.niche)!;
            const Icon = n.icon;
            return (
              <Link key={p.slug} href={`/idees-produits/${p.slug}`} className="surface group rounded-card p-5 transition-colors hover:border-white/25">
                <Icon className="h-6 w-6 text-accent" />
                <p className="mt-3 text-lg font-semibold group-hover:text-accent">{n.label}</p>
                <p className="mt-1 text-sm text-fg-muted">{n.products.slice(0, 3).map((x) => x[0]).join(", ")}…</p>
              </Link>
            );
          })}
        </div>
        <section className="mt-14 space-y-4 text-[16px] leading-relaxed text-fg-muted">
          <h2 className="text-2xl font-semibold text-fg">Comment choisir un produit à vendre en ligne ?</h2>
          <p>Un bon produit pour débuter règle un problème concret, se comprend en quelques secondes de vidéo, se livre facilement et laisse une vraie marge après tous les frais. Pars d'un univers que tu connais, choisis un public précis, puis compare deux ou trois produits avec les mêmes critères avant de commander un échantillon.</p>
          <p>Pour aller plus loin : les <Link href="/classements" className="text-accent hover:underline">classements de produits par univers</Link>, le guide <Link href="/blog/choisir-niche-ecommerce" className="text-accent hover:underline">choisir sa niche en e-commerce</Link>, ou directement le <Link href="/quiz" className="text-accent hover:underline">quiz qui te propose des produits selon ton profil</Link>.</p>
        </section>
        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Questions fréquentes</h2>
          <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {FAQ.map((f) => (
              <div key={f.q} className="py-4">
                <h3 className="font-semibold">{f.q}</h3>
                <p className="mt-1 text-[15px] text-fg-muted">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      </Container>
    </>
  );
}
