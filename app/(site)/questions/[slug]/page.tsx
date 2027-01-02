import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { KeyGuides } from "@/components/site/KeyGuides";
import { QUESTIONS, questionSlug } from "@/lib/content/questions";
import { termSlug } from "@/lib/content/glossary";
import { relatedQuestions, termsInQuestion } from "@/lib/content/related";
import { DataTable } from "@/components/site/DataTable";
import { ExampleStores } from "@/components/site/ExampleStores";

const find = (slug: string) => QUESTIONS.find((x) => questionSlug(x.q) === slug);

export function generateStaticParams() {
  return QUESTIONS.map((x) => ({ slug: questionSlug(x.q) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const x = find(slug);
  if (!x) return {};
  // Titre long : on retire « · Vigenia » pour que Google ne coupe pas la fin du titre.
  // Question courte : on précise ce que la page apporte (étapes ou conseils réellement présents sur la page).
  const n = x.steps?.length ?? 0, k = x.tips?.length ?? 0;
  const extra = n > 1 ? `Réponse en ${n} étapes` : k > 1 ? `Réponse et ${k} conseils` : k === 1 ? "Réponse et un conseil" : "La réponse simple";
  const t = x.title ?? (x.q.length < 40 ? `${x.q}${x.q.endsWith("?") ? " " : " : "}${x.q.endsWith("?") ? extra : extra.toLowerCase()}` : x.q);
  // Réponse courte : on ajoute le premier conseil pour une description plus utile.
  const d = x.description ?? (x.a.length < 120 && x.tips?.[0] ? `${x.a} ${x.tips[0]}${/[.!?…]$/.test(x.tips[0]) ? "" : "."}` : x.a);
  return { title: t.length > 52 ? { absolute: t } : t, description: d.length > 160 ? `${d.slice(0, 157).replace(/\s+\S*$/, "")}…` : d, alternates: { canonical: `/questions/${slug}` } };
}

// Une question, sa réponse courte, les étapes et les conseils ; puis d'autres questions du même thème.
export default async function QuestionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const x = find(slug);
  if (!x) notFound();
  // Questions proches (même sujet, puis voisines de la catégorie) et mots du lexique cités dans la page.
  const same = relatedQuestions(x, 8);
  const words = termsInQuestion(x, 5);
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: [x.a, ...(x.details ?? []).map((d) => d.p), ...(x.steps ?? []), ...(x.tips ?? [])].join(" ") } }, ...(x.faq ?? []).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))] };
  // Fil d'Ariane (Accueil › Questions › question) pour Google.
  const crumbLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Accueil", item: "https://vigenia.com" },
    { "@type": "ListItem", position: 2, name: "Questions", item: "https://vigenia.com/questions" },
    { "@type": "ListItem", position: 3, name: x.q, item: `https://vigenia.com/questions/${slug}` },
  ] };
  // Page et réponse courte repérables par les assistants vocaux et IA ; étapes en HowTo pour les questions « Comment… ».
  const url = `https://vigenia.com/questions/${slug}`;
  const pageLd = { "@context": "https://schema.org", "@type": "WebPage", "@id": url, url, name: x.q, description: x.a, inLanguage: "fr-FR", isPartOf: { "@id": "https://vigenia.com/#site" }, publisher: { "@id": "https://vigenia.com/#org" }, ...(x.updated && { dateModified: x.updated }), speakable: { "@type": "SpeakableSpecification", cssSelector: [".reponse-courte"] } };
  const howLd = x.steps && x.steps.length > 1 && /^Comment /.test(x.q)
    ? { "@context": "https://schema.org", "@type": "HowTo", name: x.q, description: x.a, inLanguage: "fr-FR", step: x.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s, text: s })) }
    : null;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd) }} />
      {howLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howLd) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
      <PageHero eyebrow={`Questions · ${x.cat}`} title={x.q} />
      <Container className="max-w-[760px]">
        <div className="reponse-courte rounded-[18px] border border-[#3dff9a]/30 bg-[#3dff9a]/[0.05] p-5 text-[17px] leading-relaxed"><b>La réponse : </b>{x.a}</div>
        {x.updated && <p className="mt-3 text-[13px] text-fg-muted">Mis à jour le <time dateTime={x.updated}>{new Date(`${x.updated}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })}</time></p>}
        {x.table && <DataTable table={x.table} />}
        {x.details && x.details.length > 0 && (
          <section className="mt-8 space-y-6 text-[16px] leading-relaxed text-fg-muted">
            {x.details.map((d) => (
              <div key={d.h}>
                <h2 className="mb-2 text-xl font-semibold text-fg">{d.h}</h2>
                <p>{d.p}</p>
              </div>
            ))}
          </section>
        )}
        {x.steps && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold">Étape par étape</h2>
            <ol className="mt-3 space-y-2">{x.steps.map((s, i) => <li key={s} className="flex gap-3 text-[15px] text-fg-muted"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-bold text-white">{i + 1}</span>{s}</li>)}</ol>
          </section>
        )}
        {x.tips && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold">Nos conseils</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-fg-muted">{x.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        )}
        {x.faq && x.faq.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold">Questions fréquentes</h2>
            <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-fg-muted">
              {x.faq.map((f) => (
                <div key={f.q}>
                  <h3 className="font-semibold text-fg">{f.q}</h3>
                  <p className="mt-1">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        {words.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold">Les mots à connaître</h2>
            <div className="mt-3 flex flex-wrap gap-2">{words.map((t) => <Link key={t.term} href={`/lexique/${termSlug(t.term)}`} className="rounded-full border border-white/15 px-4 py-2 text-sm hover:border-white/40 hover:text-accent">{t.term}</Link>)}</div>
          </section>
        )}
        {x.links && x.links.length > 0 && (
          <nav className="mt-8" aria-label="À lire aussi">
            <h2 className="text-xl font-semibold">À lire aussi</h2>
            <ul className="mt-3 space-y-1.5 text-[15px]">{x.links.map((l) => <li key={l.href}><Link href={l.href} className="text-accent hover:underline">{l.label}</Link></li>)}</ul>
          </nav>
        )}
        <ExampleStores path={`/questions/${slug}`} className="mt-8" />
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[20px] border border-white/15 bg-white/[0.03] p-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-lg font-semibold">Crée ta boutique Shopify en 3 minutes</p>
            <p className="mt-1 text-sm text-fg-muted">Décris ton produit ou colle un lien AliExpress : Vigenia crée l&apos;aperçu de ta boutique gratuitement.</p>
          </div>
          <Link href="/quiz" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#14b886,#00876a)] glow-hover px-5 py-3 text-sm font-semibold text-white">Voir l&apos;aperçu gratuit <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {same.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-semibold">Questions proches</h2>
            <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">{same.map((o) => <Link key={o.q} href={`/questions/${questionSlug(o.q)}`} className="block py-3 text-[15px] hover:text-accent">{o.q}</Link>)}</div>
            <p className="mt-4 text-sm"><Link href="/questions" className="text-accent hover:underline">Toutes les questions →</Link></p>
          </section>
        )}
        <KeyGuides />
      </Container>
    </>
  );
}
