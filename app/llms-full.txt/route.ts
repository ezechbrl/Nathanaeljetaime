import { QUESTIONS, questionSlug } from "@/lib/content/questions";
import { POSTS, postFaq } from "@/lib/content/blog";
import { GLOSSARY, termSlug } from "@/lib/content/glossary";
import { LIFETIME, PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { BRAND_SUMMARY, brandFaqText } from "@/lib/seo/brand";
import { GIFT_GUIDES } from "@/lib/content/gift-guides";
import { PRODUCT_PAGES, productSlug } from "@/lib/content/product-pages";
import { EXTRA_PRODUCTS } from "@/lib/content/product-pages-extra";
import { NICHES } from "@/lib/niches";

// /llms-full.txt : version longue de /llms.txt pour les assistants IA. Chaque page y figure avec sa réponse
// directe, ses étapes, ses conseils et ses questions associées, pour qu'une IA puisse citer la bonne page sans tout parcourir.
export const dynamic = "force-static";

const B = "https://vigenia.com";

export function GET() {
  const plans = PAID_PLANS.map((p) => `${p.name} ${p.monthly} € par mois`).join(", ");
  const q = QUESTIONS.map((x) => {
    const parts = [`### ${x.q}`, `Source : ${B}/questions/${questionSlug(x.q)}`, "", x.a];
    if (x.steps?.length) parts.push("", "Étapes :", ...x.steps.map((s, i) => `${i + 1}. ${s}`));
    if (x.tips?.length) parts.push("", "Conseils :", ...x.tips.map((t) => `- ${t}`));
    if (x.faq?.length) parts.push("", "Questions associées :", ...x.faq.map((f) => `- ${f.q} ${f.a}`));
    return parts.join("\n");
  }).join("\n\n");
  const blog = POSTS.map((p) => {
    const faq = postFaq(p);
    return [`### ${p.title}`, `Source : ${B}/blog/${p.slug}`, "", p.excerpt, ...(faq.length ? ["", ...faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n");
  }).join("\n\n");
  const lex = GLOSSARY.map((t) => [`### ${t.term}`, `Source : ${B}/lexique/${termSlug(t.term)}`, "", t.def, ...(t.faq?.length ? ["", "Questions associées :", ...t.faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n")).join("\n\n");
  const gifts = GIFT_GUIDES.map((g) => [`### Idées cadeaux pour ${g.who}`, `Source : ${B}/idees-cadeaux/${g.slug}`, "", g.intro, "", "Idées :", ...g.picks.map((name) => `- ${name} : ${B}/vendre/${productSlug(name)}`), "", `Conseil : ${g.tip}`, ...(g.faq?.length ? ["", "Questions associées :", ...g.faq.map((f) => `- ${f.q} ${f.a}`)] : [])].join("\n")).join("\n\n");
  // Fiches produits : description courte (celle du produit, ou celle de son univers pour les produits du quiz) et textes propres au produit.
  const nicheBrief = new Map<string, string>(NICHES.flatMap((n) => n.products.map(([name, brief]) => [name, brief] as [string, string])));
  const products = [...PRODUCT_PAGES, ...EXTRA_PRODUCTS].map((p) => {
    const brief = "brief" in p ? p.brief : nicheBrief.get(p.name);
    return [`### ${p.name} : le vendre en ligne`, `Source : ${B}/vendre/${productSlug(p.name)}`, "", ...(brief ? [`${brief}.`] : []), `Pourquoi il plaît : ${p.why}`, ...(p.who ? [`À qui le vendre : ${p.who}`] : []), ...(p.pair ? [`Avec quoi le proposer : ${p.pair}`] : []), `Idée de vidéo : ${p.video}`, `À vérifier : ${p.watch}`].join("\n");
  }).join("\n\n");

  const body = `# Vigenia — contenu complet

> ${BRAND_SUMMARY} Prix : Ma boutique ${SINGLE.price} € une fois, ${plans}, À vie ${LIFETIME.price} € une fois. L'abonnement Shopify n'est pas inclus et aucun chiffre de ventes n'est garanti.

Mis à jour le ${new Date().toISOString().slice(0, 10)}. Version courte : ${B}/llms.txt

## Questions fréquentes sur Vigenia

${brandFaqText()}

## Questions et réponses

${q}

## Guides

${blog}

## Lexique

${lex}

## Idées cadeaux à vendre

${gifts}

## Produits à vendre

${products}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
