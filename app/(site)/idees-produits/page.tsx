import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { IDEA_PAGES } from "@/lib/content/product-ideas";
import { NICHES } from "@/lib/niches";

export const metadata: Metadata = {
  title: "Idées de produits à vendre en ligne (2026) : 72 idées en 12 univers pour débuter",
  description: "Quoi vendre sur ta boutique en ligne ? 72 idées de produits classées en 12 univers (maison, beauté, animaux, sport…), avec à qui les vendre, à quel prix, les critères d'un bon produit, ceux à éviter et la méthode pour tester.",
  alternates: { canonical: "/idees-produits" },
};

const FAQ = [
  { q: "Quel produit vendre en ligne quand on débute ?", a: "Un produit léger, peu fragile, facile à montrer en vidéo et qui règle un problème précis. Commence par un seul produit phare, commande un échantillon et teste-le avec quelques vidéos avant d'investir." },
  { q: "Comment savoir si un produit va se vendre ?", a: "Regarde s'il suscite des commentaires et des questions dans les vidéos, s'il est recherché, et calcule ta marge avec tous les frais. Le vrai test reste de le proposer : quelques vidéos et une fiche produit suffisent pour voir les premières réactions." },
  { q: "Quels produits éviter ?", a: "Les contrefaçons et produits sous licence, les produits fragiles ou très lourds, l'électronique sans marquage CE et les produits très réglementés comme les compléments alimentaires." },
  { q: "Quels produits vendre pour Noël ?", a: "Des idées cadeaux faciles à offrir, légères et livrables à temps : regarde notre tier list des meilleurs produits à vendre pour Noël, et commande tôt pour tenir les délais avant les fêtes." },
  { q: "Faut-il vendre un seul produit ou plusieurs ?", a: "Pour débuter, un produit phare bien présenté suffit souvent. Ajoute ensuite deux ou trois produits complémentaires du même univers, quand le premier commence à se vendre." },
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
          <h3 className="pt-2 text-lg font-semibold text-fg">Les 6 critères d&apos;un bon premier produit</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>Il règle un problème concret ou fait plaisir (cadeau, gain de temps, confort).</li>
            <li>On comprend à quoi il sert en quelques secondes de vidéo.</li>
            <li>Il est léger et solide : livraison moins chère, moins de casse.</li>
            <li>On ne le trouve pas au même prix au supermarché du coin.</li>
            <li>Il laisse une vraie marge une fois tous les frais payés.</li>
            <li>Il ne pose pas de problème légal (pas de marque, pas de promesse santé).</li>
          </ul>
          <h3 className="pt-2 text-lg font-semibold text-fg">Tester un produit avant d&apos;y passer des semaines</h3>
          <p>Commande un échantillon, crée une fiche produit simple, publie trois ou quatre vidéos courtes du produit en action et regarde les réactions pendant une à deux semaines. Si personne ne réagit, change d&apos;abord d&apos;accroche ou de public avant de changer de produit. Pour les fêtes, vois aussi la <Link href="/classements/meilleurs-produits-a-vendre-noel" className="text-accent hover:underline">tier list des produits à vendre pour Noël</Link> et notre méthode pour <Link href="/blog/trouver-produit-gagnant-dropshipping" className="text-accent hover:underline">trouver un produit gagnant</Link>.</p>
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
