import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { DataTable, type TableData } from "@/components/site/DataTable";
import { FaqSection } from "@/components/site/Faq";
import { CopyButton } from "@/components/site/CopyText";
import { LIFETIME, PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { crumbLd } from "@/lib/seo/crumbs";

export const metadata: Metadata = {
  title: "Kit presse : logo, descriptions et fiche d'identité",
  description: "Le nom, le logo et des descriptions de Vigenia prêtes à copier (courte, moyenne, longue), avec ses prix et ses repères clés, pour un article ou un annuaire.",
  alternates: { canonical: "/presse" },
};

// Kit presse : textes prêts à copier pour les articles, annuaires et comparatifs, et repères vérifiables.
// Les prix viennent de lib/content/pricing.ts ; aucun chiffre de clients ni de ventes n'est annoncé.
const eur = (n: number) => `${n}\u00a0€`;
const DESCRIPTIONS = [
  { label: "Courte (moins de 160 caractères)", text: "Vigenia génère avec l'IA une boutique Shopify prête à vendre à partir d'un lien produit ou d'une idée : nom, design, textes et photos. Aperçu gratuit." },
  { label: "Moyenne (une cinquantaine de mots)", text: "Vigenia est un outil français d'intelligence artificielle pour lancer une boutique Shopify. On colle le lien d'un produit ou on décrit son idée en une phrase : Vigenia rédige les textes, crée les photos, choisit le design et prépare les pages. Le résultat se relit gratuitement avant de payer, puis s'installe sur son propre compte Shopify." },
  { label: "Longue (une centaine de mots)", text: "Vigenia aide les débutants comme les vendeurs pressés à ouvrir une boutique Shopify sans partir d'une page blanche. À partir d'un lien produit (AliExpress, Amazon…) ou d'une simple description, l'IA propose un nom de marque, des couleurs et des polices, l'accueil, une fiche produit détaillée, des photos et une FAQ, rédigés dans la langue des clients visés. L'aperçu ne demande ni paiement ni carte ; la boutique s'installe ensuite en deux étapes guidées sur le compte Shopify de l'utilisateur, qui la garde même s'il quitte Vigenia. Tout se retouche ensuite en écrivant à l'IA, comme dans une conversation. Vigenia ne vend aucun produit et ne promet aucun chiffre de ventes." },
];

const FACTS: TableData = {
  caption: "Fiche d'identité de Vigenia",
  head: ["Repère", "Détail"],
  rows: [
    ["Nom", "Vigenia"],
    ["Site", "vigenia.com"],
    ["Catégorie", "Générateur de boutique Shopify par intelligence artificielle"],
    ["Pays et langue", "France ; site, service et accompagnement en français"],
    ["Plateforme", "Shopify uniquement : la boutique s'installe sur le compte du client"],
    ["Prix", ["Aperçu gratuit", `Ma boutique ${eur(SINGLE.price)} une fois`, ...PAID_PLANS.map((p) => `${p.name} ${eur(p.monthly)}/mois`), `À\u00a0vie ${eur(LIFETIME.price)} une fois`].join(" ; ")],
    ["Lien avec Shopify", "Indépendant : Vigenia n'appartient pas à Shopify et fait partie de son programme d'affiliation"],
  ],
};

const RULES = ["Écris « Vigenia » avec une majuscule, en un seul mot.", "Garde le logo tel quel : ni déformé, ni recoloré, ni rogné.", "Ne présente pas Vigenia comme un service de Shopify."];

const FAQ = [
  { q: "Comment joindre Vigenia pour un article ou un partenariat ?", a: "Passe par le formulaire de la page Contact en précisant ton média ou ton site. Pour recommander Vigenia contre une commission, la page Affiliation explique le fonctionnement." },
  { q: "Quels visuels choisir pour illustrer Vigenia ?", a: "Les boutiques de la page Exemples ont été créées avec Vigenia : elles montrent le résultat plus clairement qu'une capture de l'outil." },
];

const LOGOS = [
  { href: "/brand/icon-512.png", label: "Logo sur fond transparent, PNG\u00a0512\u00a0×\u00a0512", bg: "bg-white/[0.04]" },
  { href: "/brand/vigenia-app-icon-1200.png", label: "Icône sur fond sombre, PNG\u00a01\u00a0200\u00a0×\u00a01\u00a0200", bg: "bg-[#0a0a0a]" },
];

export default function PressPage() {
  const ld = { "@context": "https://schema.org", "@type": "AboutPage", name: "Kit presse Vigenia", url: "https://vigenia.com/presse", inLanguage: "fr-FR", about: { "@id": "https://vigenia.com/#org" }, description: DESCRIPTIONS[1].text };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Kit presse", "/presse"]])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero eyebrow="Kit presse" title="Présenter Vigenia" subtitle="Le nom, le logo et des textes prêts à reprendre pour présenter Vigenia dans un article, un annuaire ou un comparatif." />
      <Container className="max-w-[860px] space-y-12 pb-8">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Le nom</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-fg-muted">Vigenia s&apos;écrit avec un g et sans r. Ce n&apos;est pas « Virginia » : les deux noms se confondent vite à l&apos;oral comme à l&apos;écrit.</p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Descriptions prêtes à copier</h2>
          <div className="mt-4 space-y-3">
            {DESCRIPTIONS.map((d) => (
              <div key={d.label} className="surface rounded-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[15px] font-semibold">{d.label}</h3>
                  <CopyButton text={d.text} />
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{d.text}</p>
              </div>
            ))}
          </div>
        </section>

        <DataTable table={FACTS} />

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Le logo</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {LOGOS.map((l) => (
              <a key={l.href} href={l.href} download className="surface group flex items-center gap-4 rounded-card p-4 hover:text-accent">
                <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-[14px] border border-white/10 ${l.bg}`}><img src={l.href} alt="Logo de Vigenia" width={48} height={48} className="h-12 w-12" /></span>
                <span className="text-[15px]">{l.label}<span className="block text-sm text-fg-muted group-hover:text-accent">Télécharger</span></span>
              </a>
            ))}
          </div>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[15px] text-fg-muted">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>

        <p className="text-[15px] text-fg-muted">Pour aller plus loin : <Link href="/produit" className="text-accent hover:underline">le produit en détail</Link>, <Link href="/tarifs" className="text-accent hover:underline">les tarifs</Link>, <Link href="/exemples" className="text-accent hover:underline">les exemples de boutiques</Link> et <Link href="/contact" className="text-accent hover:underline">le contact</Link>.</p>
      </Container>
      <FaqSection title="Questions fréquentes" items={FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </>
  );
}
