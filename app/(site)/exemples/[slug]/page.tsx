import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { LightRays } from "@/components/ui/LightRays";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Section";
import { StoreFrame } from "@/components/site/StoreFrame";
import { SHOWCASE } from "@/lib/content/showcase";
import { SHOWCASE_EXTRA } from "@/lib/content/showcase-extra";
import { crumbLd } from "@/lib/seo/crumbs";

export function generateStaticParams() {
  return SHOWCASE.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = SHOWCASE.find((x) => x.slug === slug);
  if (!s) return {};
  let description = `${s.brief} Boutique ${s.name} créée avec l'IA de Vigenia`;
  for (const h of s.highlights) { const next = `${description}${description.includes(" : ") ? ", " : " : "}${h.charAt(0).toLowerCase()}${h.slice(1)}`; if (next.length > 158) break; description = next; }
  return { title: `${s.name} : exemple de boutique Shopify créée avec l'IA`, description: `${description}.`, alternates: { canonical: `/exemples/${s.slug}` } };
}

export default async function ExamplePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const idx = SHOWCASE.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const s = SHOWCASE[idx];
  const next = SHOWCASE[(idx + 1) % SHOWCASE.length];
  const extra = SHOWCASE_EXTRA[s.slug];
  const twin = extra?.twin ? SHOWCASE.find((x) => x.slug === extra.twin) : undefined;
  const faqLd = extra?.faq.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: extra.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Exemples", "/exemples"], [s.name, `/exemples/${s.slug}`]])) }} />
      {faqLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} /> : null}
      <section className="relative pb-10 pt-32 sm:pt-40">
        <LightRays />
        <Container className="relative">
          <Reveal><Link href="/exemples" className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> Tous les exemples</Link></Reveal>
          <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div>
              <Reveal as="p" className="text-sm text-accent">{s.category} · boutique en {s.language}</Reveal>
              <Reveal delay={60} as="h1" className="mt-3 text-h1">{s.name}</Reveal>
              <Reveal delay={120} className="mt-8 rounded-card border border-white/[0.08] bg-white/[0.02] p-5">
                <p className="text-xs uppercase tracking-[0.14em] text-fg-faint">Le brief</p>
                <p className="mt-2 text-lg leading-snug">« {s.brief} »</p>
              </Reveal>
              <Reveal delay={180} className="mt-8">
                <p className="text-xs uppercase tracking-[0.14em] text-fg-faint">Ce que l'IA a fait</p>
                <ul className="mt-3 space-y-2.5">
                  {s.highlights.map((h) => <li key={h} className="flex gap-3 text-[15px]"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{h}</li>)}
                </ul>
              </Reveal>
              <Reveal delay={240} className="mt-10 flex flex-wrap gap-3">
                <ButtonLink href={`/inscription?brief=${encodeURIComponent(s.brief)}`} size="lg">Créer une boutique comme celle-ci</ButtonLink>
              </Reveal>
            </div>
            <Reveal delay={100}>
              <div className="rounded-card p-6 pb-10 sm:p-10 sm:pb-14" style={{ background: `linear-gradient(160deg, ${s.palette.accent}, ${s.palette.ink})` }}>
                <StoreFrame s={s} />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Texte propre à chaque exemple : pourquoi ce produit, et ce qu'il faut vérifier avant de le vendre. */}
      {s.why && s.checks?.length ? (
        <Container className="max-w-[980px] pt-6">
          <div className="grid gap-4 md:grid-cols-2">
            <section className="surface rounded-card p-6">
              <h2 className="text-xl font-semibold tracking-tight">Pourquoi ce produit convient à une boutique en ligne</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-fg-muted">{s.why}</p>
            </section>
            <section className="surface rounded-card p-6">
              <h2 className="text-xl font-semibold tracking-tight">À vérifier avant de vendre un produit comme celui-ci</h2>
              <ul className="mt-3 space-y-2.5">
                {s.checks.map((c) => <li key={c} className="flex gap-3 text-[15px] text-fg-muted"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{c}</li>)}
              </ul>
            </section>
          </div>
        </Container>
      ) : null}

      {/* Comment la boutique a été pensée, l'exemple du même univers, les questions propres au produit et les pages liées. */}
      {extra ? (
        <Container className="max-w-[980px] pt-14">
          <section>
            <h2 className="text-h2">Comment la boutique {s.name} a été pensée</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-fg-muted">{extra.story}</p>
          </section>
          {twin ? (
            <Link href={`/exemples/${twin.slug}`} className="surface mt-8 flex items-center justify-between gap-4 rounded-card p-5 transition-colors hover:text-accent">
              <span>
                <span className="block text-xs uppercase tracking-[0.14em] text-fg-faint">Même univers, autre style</span>
                <span className="mt-1 block text-lg font-semibold">{twin.name} : « {twin.headline} »</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </Link>
          ) : null}
          {extra.faq.length ? (
            <section className="mt-12">
              <h2 className="text-h2">Questions fréquentes</h2>
              <div className="mt-6 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {extra.faq.map((f) => <div key={f.q} className="py-5"><h3 className="text-lg font-medium">{f.q}</h3><p className="mt-1.5 text-[15px] text-fg-muted">{f.a}</p></div>)}
              </div>
            </section>
          ) : null}
          {extra.related.length ? (
            <nav className="mt-12" aria-label="Pour aller plus loin">
              <h2 className="text-xl font-semibold">Pour aller plus loin</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {extra.related.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="flex h-full items-center justify-between gap-3 rounded-[14px] border border-white/10 bg-white/[0.03] px-4 py-3 text-[15px] text-fg transition-colors hover:border-white/25">
                      <span>{r.label.replace(/ ([?!:;])/g, "\u00a0$1")}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-fg-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </Container>
      ) : null}

      <Container className="py-20">
        <Link href={`/exemples/${next.slug}`} className="group flex items-center justify-between border-y border-white/[0.07] py-8">
          <span className="text-sm text-fg-muted">Exemple suivant</span>
          <span className="text-h2 transition-colors group-hover:text-accent">{next.name} →</span>
        </Link>
      </Container>
    </>
  );
}
