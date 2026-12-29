import type { Metadata } from "next";
import { Container } from "@/components/ui/Section";
import { FaqSection } from "@/components/site/Faq";
import { FinalCta } from "@/components/site/FinalCta";
import { PageHero } from "@/components/site/PageHero";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PricingCards } from "@/components/site/Pricing";
import { DataTable } from "@/components/site/DataTable";
import { LIFETIME, LITE, PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { PhoneDemo } from "@/components/site/PhoneDemo";
import { FounderTalkCta } from "@/components/site/FounderTalk";
import { appLd, BRAND_SUMMARY } from "@/lib/seo/brand";
import { crumbLd } from "@/lib/seo/crumbs";

export const metadata: Metadata = { title: { absolute: "Vigenia : tarifs et aperçu gratuit de ta boutique Shopify IA" }, alternates: { canonical: "/tarifs" }, description: "Tarifs Vigenia : l'aperçu de ta boutique Shopify est gratuit. Ensuite, une boutique unique ou un abonnement sans engagement, au choix." };

const PRICING_FAQ = [
  { q: "Comment je paie ?", a: "Par carte bancaire, sur une page de paiement sécurisée (Stripe). Tes factures sont disponibles dans ton espace Abonnement, et tu peux arrêter quand tu veux." },
  { q: "Y a-t-il une version gratuite ?", a: "Tu peux voir gratuitement un aperçu de ta boutique (nom, couleurs, accroche) avant de payer. La boutique complète (textes, photos et design à installer dans ton Shopify) se débloque avec « Ma boutique » (paiement unique) ou un abonnement sans engagement." },
  { q: "Starter ou Pro ?", a: "Starter est fait pour débuter : 1 boutique Shopify, avec un produit que tu peux changer quand tu veux. Pro est fait pour les vendeurs déjà lancés : jusqu'à 3 boutiques pour tester plusieurs produits en même temps, et 2× plus de crédit IA. Tu peux changer d'offre à tout moment." },
  { q: "Puis-je arrêter à tout moment ?", a: "Oui. Si tu arrêtes, ta boutique et tout son contenu restent sur ton compte Shopify." },
  { q: "Que se passe-t-il si j'utilise beaucoup l'IA ?", a: "L'IA fonctionne avec un crédit qui se recharge toutes les 5 heures, et une limite par semaine. Tu vois ton crédit restant en permanence dans ton espace, et on te prévient avant la limite. Si tu l'atteins, l'IA se met en pause quelques heures (24 h pour la limite de la semaine), puis repart. Un usage normal ne l'atteint pas. Tu as un besoin plus important (agence, nombreuses boutiques) ? Écris-nous." },
  { q: "Ma boutique ou abonnement : que choisir ?", a: "« Ma boutique » (39 € une fois) te donne une boutique complète, sans abonnement, avec 7 jours de retouches. L'abonnement Starter (29 € par mois) ou Pro (59 € par mois) est fait pour créer plusieurs boutiques ou continuer à les améliorer avec l'IA." },
  { q: "Comment marche l'offre « À vie » ?", a: "Tu paies 150 € une seule fois, et plus jamais rien chaque mois. Les 3 premiers mois, tu as tout le Starter. Ensuite, à vie, tu gardes 1 boutique, 30 photos et 50 messages à l'IA par mois, avec un crédit IA réduit. Ta boutique reste à toi pour toujours." },
  { q: "C'est quoi l'abonnement 3 mois ?", a: "C'est le Starter payé tous les 3 mois : 75 € au lieu de 87 € (3 × 29 €), soit 25 € par mois. Il se renouvelle tous les 3 mois, et tu peux l'arrêter quand tu veux depuis ton compte." },
  { q: "Combien coûte une boutique Shopify au total avec Vigenia ?", a: "Il y a deux coûts : Vigenia pour créer la boutique (aperçu gratuit, puis 39 € une fois ou un abonnement dès 29 € par mois) et l'abonnement Shopify, payé à Shopify, dont les tarifs à jour sont sur son site officiel." },
  { q: "Y a-t-il des frais cachés ?", a: "Non. Le prix affiché est celui que tu paies à Vigenia, sans frais d'installation. À côté, tu paies seulement ton abonnement Shopify (directement à Shopify) et, si tu en veux, ton nom de domaine et tes applications." },
  { q: "Que se passe-t-il après les 7 jours de « Ma boutique » ?", a: "Ta boutique reste à toi pour toujours, sur ton compte Shopify, et tu peux toujours la télécharger. Seules les retouches avec l'IA s'arrêtent : tu peux ajouter 7 jours pour 15 €, ou passer à Starter si tu veux continuer à créer et retoucher." },
  { q: "Puis-je changer d'offre ou arrêter quand je veux ?", a: "Oui. Les abonnements sont sans engagement : tu passes de Starter à Pro (ou l'inverse) depuis ton compte, et tu peux arrêter en un clic. Ce qui a été créé reste dans ta boutique Shopify." },
  { q: "L'abonnement Shopify est-il inclus ?", a: "Non. Shopify facture son propre abonnement pour héberger ta boutique. Notre offre couvre la création, l'édition et l'optimisation par l'IA." },
  { q: "Que contient l'offre Starter à 29 € par mois ?", a: "Des boutiques générées sans limite, 150 messages et 100 photos par mois avec l'IA, une boutique Shopify connectée, les avis réels importés et traduits, et des offres par lot. Sans engagement." },
  { q: "Que contient l'offre Pro à 59 € par mois ?", a: "Tout ce que fait Starter, avec trois boutiques Shopify connectées en même temps, 300 photos et 400 messages par mois, et un support prioritaire. Pensé pour tester plusieurs produits à la fois." },
  { q: "Vigenia coûte-t-il moins cher qu'un freelance ?", a: "Un freelance travaille sur devis, avec un prix qui dépend de la mission ; Vigenia affiche un prix fixe et un aperçu gratuit. Le freelance apporte un accompagnement humain sur mesure, Vigenia la rapidité." },
  { q: "Quelle offre choisir pour tester une seule idée de produit ?", a: "Pour une seule idée, « Ma boutique » à 39 € une fois suffit : une boutique complète et 7 jours de retouches, sans abonnement. Si tu veux comparer plusieurs produits, le Starter à 29 € par mois te laisse créer une boutique pour chacun avant de choisir." },
  { q: "Faut-il une carte bancaire pour voir l'aperçu gratuit ?", a: "Non. L'aperçu de ta boutique se génère sans paiement ni carte bancaire ; tu ne paies que si tu décides de prendre la boutique complète, avec l'offre de ton choix." },
];

// Les formules en un tableau, calculé depuis lib/content/pricing.ts : lisible d'un coup d'œil, et repris tel quel par Google
// et les assistants IA quand on leur demande combien coûte Vigenia. Pas d'options ni de paiement trimestriel ici.
const eur = (n: number) => `${n}\u00a0€`;
const STARTER = PAID_PLANS.find((p) => p.id === "pro")!;
const PRO = PAID_PLANS.find((p) => p.id === "agency")!;
const n = (s: string) => parseInt(s, 10);
const PLAN_TABLE = {
  caption: "Ce que tu paies, formule par formule",
  head: ["Formule", "Prix", "Ce que tu obtiens"],
  rows: [
    ["Aperçu", "Gratuit, sans carte bancaire", "Un aperçu de ta boutique, pour voir le résultat avant de payer"],
    ["Ma boutique", `${eur(SINGLE.price)} une fois`, `Une boutique complète et ${SINGLE.days} jours de retouches avec l'IA, sans abonnement`],
    [STARTER.name, `${eur(STARTER.monthly)} par mois`, `Boutiques sans limite, ${n(STARTER.limits.conversations)} messages et ${n(STARTER.limits.images)} photos par mois, ${STARTER.limits.shops} boutique Shopify connectée, sans engagement`],
    [PRO.name, `${eur(PRO.monthly)} par mois`, `${PRO.limits.shops} boutiques Shopify connectées, ${n(PRO.limits.conversations)} messages et ${n(PRO.limits.images)} photos par mois, support prioritaire`],
    ["À vie", `${eur(LIFETIME.price)} une fois`, `Le Starter complet les ${LIFETIME.fullMonths} premiers mois ; ensuite, chaque mois : ${LITE.stores} boutique, ${LITE.images} photos, ${LITE.conversations} messages à l'IA`],
    ["Abonnement Shopify", "À part, payé à Shopify", "L'hébergement de ta boutique ; tarifs sur le site officiel de Shopify"],
  ],
};

export default function PricingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Tarifs", "/tarifs"]])) }} />
      <PageHero eyebrow="Tarifs" title={<>Un prix <span className="serif-accent">clair</span>, sans engagement</>} subtitle="Commence gratuitement : tu vois l'aperçu de ta boutique avant de payer quoi que ce soit.">
        {/* Beaucoup arrivent directement ici et repartent : on leur montre d'abord l'aperçu gratuit. */}
        <div className="flex flex-col items-center gap-2">
          <Link href="/quiz" className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover px-6 py-3.5 text-[15px] font-semibold text-white">Voir l&apos;aperçu gratuit de ma boutique <ArrowRight className="h-4 w-4" /></Link>
          <p className="text-xs text-fg-faint">2 minutes · gratuit · sans carte bancaire</p>
        </div>
      </PageHero>
      {/* 14 sur 14 des visiteurs arrivés directement ici repartaient : on montre d'abord ce qu'on obtient. */}
      <div className="mb-10 px-4 sm:hidden"><PhoneDemo /></div>
      <Container><PricingCards /></Container>
      <Container className="max-w-[860px]"><DataTable table={PLAN_TABLE} /></Container>
      {/* Pour ceux qui hésitent ou trouvent ça cher : un échange avec le créateur (demandé par Ezechiel). */}
      <Container className="mt-14"><FounderTalkCta from="tarifs" /></Container>
      <FaqSection title="Questions sur les tarifs" items={PRICING_FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: PRICING_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd(BRAND_SUMMARY)) }} />
      <FinalCta />
    </>
  );
}
