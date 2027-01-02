import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/content/blog";
import { LEGAL } from "@/lib/content/legal";
import { SHOWCASE } from "@/lib/content/showcase";
import { FREE_TOOL_PAGES } from "@/lib/content/free-tools";
import { IDEA_PAGES } from "@/lib/content/product-ideas";
import { GLOSSARY, termSlug } from "@/lib/content/glossary";
import { GIFT_GUIDES } from "@/lib/content/gift-guides";
import { QUESTIONS, questionSlug } from "@/lib/content/questions";
import { ALL_RANKINGS as RANKINGS } from "@/lib/content/rankings";
import { PRODUCT_PAGES, productSlug } from "@/lib/content/product-pages";
import { EXTRA_PRODUCTS } from "@/lib/content/product-pages-extra";

const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://vigenia.com").replace(/\/$/, "");

// Date de la dernière vraie mise à jour du texte de chaque section (balise lastmod lue par Google et Bing).
// À changer seulement quand le contenu des pages de la section change vraiment, jamais pour un simple déploiement.
const UPDATED = { vendre: "2026-12-29", lexique: "2026-12-29", cadeaux: "2026-12-29", questions: "2026-12-28", classements: "2026-12-29" };

// Dernière vraie modification du texte des pages principales (historique git du fichier de la page).
const PAGE_UPDATED: Record<string, string> = { "": "2026-12-29", "/tarifs": "2026-12-29", "/produit": "2026-12-29", "/boutique-shopify-cle-en-main": "2026-12-29", "/generateur-boutique-shopify": "2026-12-29", "/creer-boutique-dropshipping": "2026-12-29", "/generateur-fiche-produit": "2026-12-29", "/creer-photos-produit-ia": "2026-12-29", "/exemples": "2026-12-29", "/demo": "2026-12-29", "/blog": "2026-12-29", "/outils-gratuits": "2027-01-02", "/idees-produits": "2026-12-29", "/lexique": "2027-01-02", "/idees-cadeaux": "2026-12-29", "/classements": "2026-12-29", "/questions": "2027-01-02", "/affiliation": "2026-12-29", "/quiz": "2026-12-29", "/fondateurs": "2026-12-09", "/presse": "2026-12-29", "/parler-au-createur": "2026-12-29", "/nouveautes": "2026-12-09", "/contact": "2026-12-29" };

// Vidéo de la page /demo (la même que son VideoObject), pour Google Vidéos. Pas de « & » ni de « < » : Next n'échappe pas ces champs.
const DEMO_VIDEO = {
  title: "Démo Vigenia : une phrase, une boutique Shopify",
  thumbnail_loc: "https://vigenia.com/videos/demo-start.jpg",
  description: "Enregistrement réel de l'application Vigenia, accéléré : on décrit son projet en une phrase, puis l'IA crée la boutique Shopify (identité, page d'accueil, FAQ et pages).",
  content_loc: "https://vigenia.com/videos/demo-start.mp4",
  duration: 25,
  publication_date: "2026-12-08",
};

// Plan du site lu par Google : toutes les pages publiques du site vitrine.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [
    ["", 1], ["/tarifs", 0.9], ["/produit", 0.9], ["/boutique-shopify-cle-en-main", 0.9], ["/generateur-boutique-shopify", 0.9], ["/creer-boutique-dropshipping", 0.9], ["/generateur-fiche-produit", 0.8], ["/creer-photos-produit-ia", 0.8],
    ["/exemples", 0.8], ["/demo", 0.7], ["/blog", 0.7], ["/outils-gratuits", 0.7], ["/idees-produits", 0.8], ["/lexique", 0.6], ["/idees-cadeaux", 0.6], ["/classements", 0.7], ["/questions", 0.7], ["/quiz", 0.7], ["/affiliation", 0.5], ["/fondateurs", 0.5], ["/presse", 0.4], ["/nouveautes", 0.5], ["/contact", 0.4], ["/parler-au-createur", 0.4],
  ];
  return [
    ...pages.map(([path, priority]) => ({ url: `${base}${path}`, ...(PAGE_UPDATED[path] && { lastModified: PAGE_UPDATED[path] }), changeFrequency: "weekly" as const, priority, ...(path === "/demo" && { videos: [DEMO_VIDEO] }) })),
    ...POSTS.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updated ?? p.date, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...FREE_TOOL_PAGES.map((t) => ({ url: `${base}/outils-gratuits/${t.slug}`, lastModified: t.updated ?? "2026-12-29", changeFrequency: "monthly" as const, priority: 0.6 })),
    ...IDEA_PAGES.map((p) => ({ url: `${base}/idees-produits/${p.slug}`, lastModified: "2026-12-29", changeFrequency: "monthly" as const, priority: 0.7 })),
    ...[...PRODUCT_PAGES, ...EXTRA_PRODUCTS].map((p) => ({ url: `${base}/vendre/${productSlug(p.name)}`, lastModified: UPDATED.vendre, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...GLOSSARY.map((t) => ({ url: `${base}/lexique/${termSlug(t.term)}`, lastModified: t.updated ?? UPDATED.lexique, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...GIFT_GUIDES.map((g) => ({ url: `${base}/idees-cadeaux/${g.slug}`, lastModified: UPDATED.cadeaux, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...RANKINGS.map((r) => ({ url: `${base}/classements/${r.slug}`, lastModified: UPDATED.classements, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...QUESTIONS.map((q) => ({ url: `${base}/questions/${questionSlug(q.q)}`, lastModified: q.updated ?? UPDATED.questions, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...SHOWCASE.map((s) => ({ url: `${base}/exemples/${s.slug}`, lastModified: "2027-01-02", changeFrequency: "monthly" as const, priority: 0.5, ...(s.image && { images: [`${base}${s.image}`] }) })),
    ...LEGAL.map((d) => ({ url: `${base}/legal/${d.slug}`, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
