import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { KeyGuides } from "@/components/site/KeyGuides";
import { GLOSSARY, termSlug } from "@/lib/content/glossary";
import { questionSlug } from "@/lib/content/questions";
import { questionsForTerm } from "@/lib/content/related";
import { fitDescription, fitTitle } from "@/lib/seo-fit";
import { crumbLd } from "@/lib/seo/crumbs";
import { DataTable } from "@/components/site/DataTable";

const find = (slug: string) => GLOSSARY.find((t) => termSlug(t.term) === slug);

export function generateStaticParams() {
  return GLOSSARY.map((t) => ({ slug: termSlug(t.term) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = find(slug);
  if (!t) return {};
  const title = t.seoTitle ? fitTitle(t.seoTitle) : fitTitle(`${t.term} : définition simple et exemple (e-commerce)`, `${t.term} : définition simple et exemple`, `${t.term} : définition et exemple`);
  const ex = /^[A-ZÀ-Ý][a-zà-ÿ]/.test(t.example) ? t.example.charAt(0).toLowerCase() + t.example.slice(1) : t.example;
  let description = `${t.def} Exemple : ${ex}`;
  if (description.length < 120) description += ` Conseil : ${t.tip}`;
  // Définition trop longue pour une description : seule, si elle tient, sinon coupée proprement.
  if (description.length > 160) description = t.def.length >= 120 && t.def.length <= 160 ? t.def : fitDescription(description);
  if (t.seoDescription) description = fitDescription(t.seoDescription);
  return { title, description, alternates: { canonical: `/lexique/${slug}` } };
}

// Une page par mot du lexique : définition, exemple, conseil, mots liés.
export default async function TermPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = find(slug);
  if (!t) notFound();
  const related = (t.related ?? []).map((r) => GLOSSARY.find((x) => x.term === r)).filter(Boolean) as typeof GLOSSARY;
  const asked = questionsForTerm(t, 6);
  const ld = { "@context": "https://schema.org", "@type": "DefinedTerm", name: t.term, description: t.def, url: `https://vigenia.com/lexique/${slug}`, inLanguage: "fr-FR", inDefinedTermSet: { "@type": "DefinedTermSet", "@id": "https://vigenia.com/lexique", name: "Lexique de l'e-commerce Vigenia", url: "https://vigenia.com/lexique" } };
  const faqLd = t.faq?.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Lexique", "/lexique"], [t.term, `/lexique/${slug}`]])) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
      <PageHero eyebrow="Lexique de l'e-commerce" title={<>{t.term} : définition</>} subtitle={t.def} />
      <Container className="max-w-[760px]">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="surface rounded-card p-5"><p className="font-semibold">Exemple</p><p className="mt-2 text-[15px] text-fg-muted">{t.example}</p></div>
          <div className="surface rounded-card p-5"><p className="font-semibold">Le conseil</p><p className="mt-2 text-[15px] text-fg-muted">{t.tip}</p></div>
        </div>
        {t.guide && (
          <section className="mt-12 space-y-8 text-[17px] leading-[1.75] text-fg-muted">
            {t.guide.map((g) => (
              <div key={g.h}>
                <h2 className="text-2xl tracking-tight text-fg">{g.h}</h2>
                <p className="mt-3">{g.p}</p>
              </div>
            ))}
          </section>
        )}
        {t.table && <DataTable table={t.table} />}
        {t.faq && t.faq.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl tracking-tight">Questions fréquentes</h2>
            <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {t.faq.map((f) => <div key={f.q} className="py-5"><h3 className="text-lg font-medium">{f.q}</h3><p className="mt-1.5 text-[15px] text-fg-muted">{f.a}</p></div>)}
            </div>
          </section>
        )}
        {t.links && t.links.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl tracking-tight">Pour aller plus loin</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {t.links.map((l) => <Link key={l.href} href={l.href} className="surface rounded-card p-4 text-[15px] transition-colors hover:text-accent">{l.label} →</Link>)}
            </div>
          </section>
        )}
        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-semibold">Mots liés</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {related.map((r) => <Link key={r.term} href={`/lexique/${termSlug(r.term)}`} className="rounded-full border border-white/15 px-4 py-2 text-sm hover:border-white/40 hover:text-accent">{r.term}</Link>)}
            </div>
          </section>
        )}
        {asked.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-semibold">Questions sur ce sujet</h2>
            <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">{asked.map((o) => <Link key={o.q} href={`/questions/${questionSlug(o.q)}`} className="block py-3 text-[15px] hover:text-accent">{o.q}</Link>)}</div>
          </section>
        )}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-[20px] border border-white/15 bg-white/[0.03] p-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-lg font-semibold">Lance ta boutique en ligne</p>
            <p className="mt-1 text-sm text-fg-muted">Vigenia crée l&apos;aperçu de ta boutique Shopify gratuitement : nom, design, textes et photos.</p>
          </div>
          <Link href="/quiz" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover px-5 py-3 text-sm font-semibold text-white">Voir l&apos;aperçu gratuit <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <p className="mt-8 text-sm"><Link href="/lexique" className="text-accent hover:underline">← Tout le lexique</Link></p>
        <KeyGuides />
      </Container>
    </>
  );
}
