import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { LEGAL } from "@/lib/content/legal";
import { formatDate } from "@/lib/format";

const LEGAL_META: Record<string, { title: string; description: string }> = {
  "mentions-legales": { title: "Mentions légales de Vigenia : éditeur et hébergeur du site", description: "Mentions légales du site vigenia.com : qui édite le service Vigenia, où il est hébergé et à qui appartiennent les contenus du site." },
  confidentialite: { title: "Politique de confidentialité de Vigenia : données et cookies", description: "Comment Vigenia traite tes données : informations collectées, finalités, sous-traitants, durée de conservation, cookies et droits que tu peux exercer." },
  cgu: { title: "CGU de Vigenia : conditions générales d'utilisation", description: "Conditions générales d'utilisation de Vigenia : compte, contenus générés par l'IA, usages interdits, connexion à Shopify et limites de responsabilité." },
  cgv: { title: "CGV de Vigenia : conditions générales de vente et abonnements", description: "Conditions générales de vente de Vigenia : offres et prix, paiement, renouvellement et résiliation de l'abonnement, droit de rétractation et factures." },
  "conditions-affiliation": { title: "Conditions d'affiliation Vigenia : commission, paiement et règles", description: "Règles du programme d'affiliation Vigenia : calcul de la commission, attribution des clients recommandés, paiement, règles de promotion et fin du partenariat." },
};

export function generateStaticParams() {
  return LEGAL.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = LEGAL.find((x) => x.slug === slug);
  const m = LEGAL_META[slug];
  return d ? { title: m ? { absolute: m.title } : d.title, description: m?.description, robots: { index: true }, alternates: { canonical: `/legal/${slug}` } } : {};
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = LEGAL.find((d) => d.slug === slug);
  if (!doc) notFound();
  return (
    <>
      <PageHero eyebrow="Légal" title={doc.title} subtitle={`Dernière mise à jour : ${formatDate(doc.updated)}`} />
      <Container className="max-w-[760px]">
        <div className="space-y-10 text-[16px] leading-[1.75] text-fg-muted">
          {doc.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="mb-3 text-xl tracking-tight text-fg">{s.heading}</h2>
              {s.body.map((p) => <p key={p} className="mb-3">{p}</p>)}
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
