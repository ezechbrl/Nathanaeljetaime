import { QUESTIONS, questionSlug } from "@/lib/content/questions";
import { POSTS, postFaq } from "@/lib/content/blog";
import { GLOSSARY, termSlug } from "@/lib/content/glossary";
import { LIFETIME, PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { BRAND_SUMMARY, brandFaqText } from "@/lib/seo/brand";
import { GIFT_GUIDES } from "@/lib/content/gift-guides";
import { PRODUCT_PAGES, productSlug } from "@/lib/content/product-pages";
import { EXTRA_PRODUCTS } from "@/lib/content/product-pages-extra";
import { NICHES } from "@/lib/niches";
import { ALL_RANKINGS } from "@/lib/content/rankings";
import { IDEA_PAGES } from "@/lib/content/product-ideas";
import { FREE_TOOL_PAGES } from "@/lib/content/free-tools";
import { SHOWCASE } from "@/lib/content/showcase";
import { SHOWCASE_EXTRA } from "@/lib/content/showcase-extra";

// /llms-full.txt : version longue de /llms.txt pour les assistants IA. Chaque page y figure avec sa réponse
// directe, ses étapes, ses conseils et ses questions associées, pour qu'une IA puisse citer la bonne page sans tout parcourir.
export const dynamic = "force-static";

const B = "https://vigenia.com";

// Tableau comparatif en Markdown (lu tel quel par les assistants IA).
function mdTable(t: { caption: string; head: string[]; rows: string[][] }) {
  const line = (cells: string[]) => `| ${cells.map((c) => c.replace(/\|/g, "/")).join(" | ")} |`;
  return [`${t.caption} :`, "", line(t.head), line(t.head.map(() => "---")), ...t.rows.map(line)].join("\n");
}

export function GET() {
  const plans = PAID_PLANS.map((p) => `${p.name} ${p.monthly} € par mois`).join(", ");
  const q = QUESTIONS.map((x) => {
    const parts = [`### ${x.q}`, `Source : ${B}/questions/${questionSlug(x.q)}`, "", x.a];
    if (x.table) parts.push("", mdTable(x.table));
    if (x.steps?.length) parts.push("", "Étapes :", ...x.steps.map((s, i) => `${i + 1}. ${s}`));
    if (x.tips?.length) parts.push("", "Conseils :", ...x.tips.map((t) => `- ${t}`));
    if (x.faq?.length) parts.push("", "Questions associées :", ...x.faq.map((f) => `- ${f.q} ${f.a}`));
    return parts.join("\n");
  }).join("\n\n");
  const blog = POSTS.map((p) => {
    const faq = postFaq(p);
    const tables = p.sections.flatMap((x) => (x.table ? ["", mdTable(x.table)] : []));
    return [`### ${p.title}`, `Source : ${B}/blog/${p.slug}`, "", p.excerpt, ...tables, ...(faq.length ? ["", ...faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n");
  }).join("\n\n");
  const lex = GLOSSARY.map((t) => [`### ${t.term}`, `Source : ${B}/lexique/${termSlug(t.term)}`, "", t.def, ...(t.table ? ["", mdTable(t.table)] : []), ...(t.faq?.length ? ["", "Questions associées :", ...t.faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n")).join("\n\n");
  const gifts = GIFT_GUIDES.map((g) => [`### Idées cadeaux pour ${g.who}`, `Source : ${B}/idees-cadeaux/${g.slug}`, "", g.intro, "", "Idées :", ...g.picks.map((name) => `- ${name} : ${B}/vendre/${productSlug(name)}`), "", `Conseil : ${g.tip}`, ...(g.faq?.length ? ["", "Questions associées :", ...g.faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n")).join("\n\n");
  // Fiches produits : description courte (celle du produit, ou celle de son univers pour les produits du quiz) et textes propres au produit.
  const nicheBrief = new Map<string, string>(NICHES.flatMap((n) => n.products.map(([name, brief]) => [name, brief] as [string, string])));
  const products = [...PRODUCT_PAGES, ...EXTRA_PRODUCTS].map((p) => {
    const brief = "brief" in p ? p.brief : nicheBrief.get(p.name);
    return [`### ${p.name} : le vendre en ligne`, `Source : ${B}/vendre/${productSlug(p.name)}`, "", ...(brief ? [`${brief}.`] : []), `Pourquoi il plaît : ${p.why}`, ...(p.who ? [`À qui le vendre : ${p.who}`] : []), ...(p.pair ? [`Avec quoi le proposer : ${p.pair}`] : []), `Idée de vidéo : ${p.video}`, `À vérifier : ${p.watch}`].join("\n");
  }).join("\n\n");

  // Classements (tier lists S, A, B, C) : produits rangés par niveau, avec la raison de chaque place, et pages des univers.
  const tiers = ["S", "A", "B", "C"] as const;
  const rankings = ALL_RANKINGS.map((r) => [`### ${r.h1}`, `Source : ${B}/classements/${r.slug}`, "", r.intro, "", `Critères : ${r.criteria.join(" ; ")}.`,
    ...tiers.flatMap((t) => { const its = r.items.filter((i) => i.tier === t); return its.length ? ["", `Niveau ${t} :`, ...its.map((i) => `- ${i.name}${i.product ? ` (${B}/vendre/${productSlug(i.product)})` : ""} : ${i.why}`)] : []; }),
    ...(r.note ? ["", `À savoir : ${r.note}`] : []), ...(r.faq?.length ? ["", "Questions associées :", ...r.faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n")).join("\n\n");
  const ideas = IDEA_PAGES.map((p) => [`### ${p.h1}`, `Source : ${B}/idees-produits/${p.slug}`, "", p.intro, `À qui les vendre : ${p.buyers}`, `À quel prix : ${p.price}`, `Où trouver des clients : ${p.channels}`, `Erreur à éviter : ${p.avoid}`, ...(p.table ? ["", mdTable(p.table)] : [])].join("\n")).join("\n\n");

  // Outils gratuits : à quoi sert chaque outil, sa méthode (formule ou conseils), son exemple en tableau et ses questions.
  const tools = FREE_TOOL_PAGES.map((t) => [`### ${t.h1}`, `Source : ${B}/outils-gratuits/${t.slug}`, "", t.intro,
    ...(t.guide?.length ? ["", ...t.guide.map((g) => `${g.h} : ${g.p}`)] : []),
    ...(t.table ? ["", mdTable(t.table)] : []),
    ...(t.faq.length ? ["", "Questions associées :", ...t.faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n")).join("\n\n");

  // Exemples de boutiques créées avec Vigenia : le brief de départ, ce que l'IA a fait, et les points à vérifier pour ce type de produit.
  const examples = SHOWCASE.map((x) => [`### ${x.name} (${x.category.toLowerCase()})`, `Source : ${B}/exemples/${x.slug}`, "", `Brief donné à Vigenia : « ${x.brief} »`, `Produit : ${x.product}, prix affiché dans l'exemple : ${x.price} (fictif).`, `Ce que l'IA a fait : ${x.highlights.join(" ; ")}.`,
    ...(x.why ? [`Pourquoi ce produit convient à une boutique en ligne : ${x.why}`] : []), ...(x.checks?.length ? ["À vérifier avant de vendre :", ...x.checks.map((c) => `- ${c}`)] : []),
    ...(SHOWCASE_EXTRA[x.slug] ? [`Comment la boutique a été pensée : ${SHOWCASE_EXTRA[x.slug].story}`, "Questions associées :", ...SHOWCASE_EXTRA[x.slug].faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n")).join("\n\n");

  const body = `# Vigenia — contenu complet

> ${BRAND_SUMMARY} Prix : Ma boutique ${SINGLE.price} € une fois, ${plans}, À vie ${LIFETIME.price} € une fois. L'abonnement Shopify n'est pas inclus et aucun chiffre de ventes n'est garanti.

Mis à jour le ${new Date().toISOString().slice(0, 10)}. Version courte : ${B}/llms.txt

Orthographe : Vigenia, avec un g et sans r (parfois écrit par erreur « Virginia »).

## Questions fréquentes sur Vigenia

${brandFaqText()}

## Exemples de boutiques créées avec Vigenia

${examples}

## Questions et réponses

${q}

## Guides

${blog}

## Outils gratuits (sans inscription)

${tools}

## Lexique

${lex}

## Classements de produits à vendre (tier lists)

${rankings}

## Idées de produits par univers

${ideas}

## Idées cadeaux à vendre

${gifts}

## Produits à vendre

${products}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
