import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { LightRays } from "@/components/ui/LightRays";
import { FinalCta } from "@/components/site/FinalCta";
import { POSTS, postFaq } from "@/lib/content/blog";
import { questionSlug } from "@/lib/content/questions";
import { questionsForPost, relatedPosts } from "@/lib/content/related";
import { KeyGuides } from "@/components/site/KeyGuides";
import { formatDate } from "@/lib/format";
import { DataTable } from "@/components/site/DataTable";

// Ancre d'un intertitre (pour le sommaire et les liens « aller à la section » de Google).
const anchor = (h: string) => h.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) return {};
  const title = p.seoTitle ?? p.title;
  const description = p.seoDescription ?? p.excerpt;
  return { title, description, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: "article", title, description, publishedTime: p.date, modifiedTime: p.updated ?? p.date, siteName: "Vigenia", locale: "fr_FR", url: `/blog/${p.slug}`, images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Vigenia : ta boutique Shopify prête à vendre en 3 minutes" }] } };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS.find((x) => x.slug === slug);
  if (!post) notFound();
  // Articles et questions sur le même sujet (maillage interne calculé à la construction du site).
  const others = relatedPosts(post, 2);
  const asked = questionsForPost(post, 6);

  // Données structurées lues par Google (titre, date, auteur) pour mieux présenter l'article.
  const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.excerpt, datePublished: post.date, dateModified: post.updated ?? post.date, inLanguage: "fr-FR", author: { "@type": "Organization", name: "Vigenia", url: "https://vigenia.com" }, publisher: { "@type": "Organization", name: "Vigenia", logo: { "@type": "ImageObject", url: "https://vigenia.com/brand/icon-512.png" } }, mainEntityOfPage: `https://vigenia.com/blog/${post.slug}` };

  // Fil d'Ariane (Accueil › Blog › article) pour Google.
  const crumbLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Accueil", item: "https://vigenia.com" },
    { "@type": "ListItem", position: 2, name: "Blog", item: "https://vigenia.com/blog" },
    { "@type": "ListItem", position: 3, name: post.seoTitle ?? post.title, item: `https://vigenia.com/blog/${post.slug}` },
  ] };

  const faq = postFaq(post);
  const faqLd = faq.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
      <article>
        <header className="relative pb-12 pt-36 sm:pt-44">
          <LightRays />
          <Container className="relative max-w-[760px]">
            <Reveal><Link href="/blog" className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> Blog</Link></Reveal>
            <Reveal delay={60} as="p" className="mt-8 text-sm text-accent">{post.category} · {post.readingMinutes} min de lecture</Reveal>
            <Reveal delay={100} as="h1" className="mt-3 text-h1">{post.title}</Reveal>
            <Reveal delay={160} as="p" className="mt-6 text-sm text-fg-faint">{formatDate(post.date)}{post.updated && post.updated !== post.date ? ` · mis à jour le ${formatDate(post.updated)}` : ""}</Reveal>
          </Container>
        </header>
        <Container className="max-w-[760px]">
          {/* Sommaire : liens vers chaque partie de l'article (utile aux lecteurs et à Google). */}
          {post.sections.filter((s) => s.heading).length >= 5 && (
            <nav aria-label="Sommaire" className="mb-10 rounded-card border border-white/10 p-5">
              <p className="text-sm font-semibold text-fg">Sommaire</p>
              <ol className="mt-3 space-y-1.5 text-[15px]">
                {post.sections.filter((s) => s.heading).map((s) => (
                  <li key={s.heading}><a href={`#${anchor(s.heading!)}`} className="text-fg-muted hover:text-accent">{s.heading}</a></li>
                ))}
              </ol>
            </nav>
          )}
          <div className="space-y-10 text-[17px] leading-[1.75] text-fg-muted">
            {post.sections.map((s, i) => (
              <section key={i}>
                {s.heading && <h2 id={anchor(s.heading)} className="mb-4 scroll-mt-28 text-2xl tracking-tight text-fg">{s.heading}</h2>}
                {s.paragraphs.map((p, j) => <p key={j} className="mb-4">{p}</p>)}
                {s.list && <ul className="mt-2 space-y-2 border-l border-accent/30 pl-5">{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
                {s.table && <DataTable table={s.table} titleAs="h3" />}
              </section>
            ))}
          </div>
          {/* Pages proches, choisies pour cet article (maillage interne). */}
          {!!post.links?.length && (
            <nav aria-label="À lire aussi" className="mt-12 rounded-card border border-white/10 p-5">
              <p className="text-sm font-semibold text-fg">À lire aussi</p>
              <ul className="mt-3 space-y-2 text-[15px]">
                {post.links.map((l) => <li key={l.href}><Link href={l.href} className="text-accent hover:underline">{l.label}</Link></li>)}
              </ul>
            </nav>
          )}
          {/* Maillage interne : chaque article mène vers les idées de produits et le quiz (pages qui convertissent). */}
          <div className="mt-12 grid gap-3 sm:grid-cols-2">
            <Link href="/idees-produits" className="surface rounded-card p-5 transition-colors hover:border-white/25">
              <p className="font-semibold text-fg">💡 72 idées de produits à vendre</p>
              <p className="mt-1 text-sm text-fg-muted">Rangées en 12 univers, avec à qui vendre et à quel prix.</p>
            </Link>
            <Link href="/quiz" className="surface rounded-card p-5 transition-colors hover:border-white/25">
              <p className="font-semibold text-fg">🎯 Crée l&apos;aperçu de ta boutique</p>
              <p className="mt-1 text-sm text-fg-muted">Quelques questions (2 min), aperçu gratuit de ta boutique Shopify.</p>
            </Link>
          </div>
          <KeyGuides exclude={`/blog/${post.slug}`} />
        </Container>
      </article>
      <Container className="mt-24 max-w-[760px]">
        <p className="text-sm text-fg-faint">À lire ensuite</p>
        <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {others.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="block py-6 text-xl tracking-tight transition-colors hover:text-accent">{p.title}</Link>
          ))}
        </div>
        {asked.length > 0 && (
          <>
            <p className="mt-12 text-sm text-fg-faint">Questions sur le même sujet</p>
            <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {asked.map((o) => <Link key={o.q} href={`/questions/${questionSlug(o.q)}`} className="block py-3 text-[15px] transition-colors hover:text-accent">{o.q}</Link>)}
            </div>
          </>
        )}
      </Container>
      <FinalCta />
    </>
  );
}
