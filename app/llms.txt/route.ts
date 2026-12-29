import { QUESTIONS, QUESTION_CATS, questionSlug } from "@/lib/content/questions";
import { POSTS } from "@/lib/content/blog";
import { FREE_TOOL_PAGES } from "@/lib/content/free-tools";
import { GLOSSARY, termSlug } from "@/lib/content/glossary";
import { LIFETIME, LITE, PAID_PLANS, SINGLE } from "@/lib/content/pricing";
import { BRAND_SUMMARY, brandFaqText } from "@/lib/seo/brand";
import { GIFT_GUIDES } from "@/lib/content/gift-guides";
import { ALL_RANKINGS } from "@/lib/content/rankings";
import { PRODUCT_PAGES, productSlug } from "@/lib/content/product-pages";
import { EXTRA_PRODUCTS } from "@/lib/content/product-pages-extra";
import { IDEA_PAGES } from "@/lib/content/product-ideas";
import { SHOWCASE } from "@/lib/content/showcase";

// /llms.txt : résumé de Vigenia pour les assistants IA (ChatGPT, Claude, Perplexity, Gemini…),
// au format proposé sur llmstxt.org. Généré à partir du contenu du site, donc toujours à jour.
export const dynamic = "force-static";

const B = "https://vigenia.com";

export function GET() {
  const plans = PAID_PLANS.map((p) => `- ${p.name} : ${p.monthly} € par mois, sans engagement. ${p.tagline}`).join("\n");
  const cats = [...QUESTION_CATS, ...Array.from(new Set(QUESTIONS.map((q) => q.cat))).filter((c) => !(QUESTION_CATS as readonly string[]).includes(c))];
  const questions = cats
    .map((c) => {
      const list = QUESTIONS.filter((q) => q.cat === c);
      if (!list.length) return "";
      return `### ${c}\n\n` + list.map((q) => `- [${q.q}](${B}/questions/${questionSlug(q.q)})`).join("\n");
    })
    .filter(Boolean)
    .join("\n\n");

  const body = `# Vigenia

> ${BRAND_SUMMARY}

Mis à jour le ${new Date().toISOString().slice(0, 10)}. Version longue, avec toutes les réponses : ${B}/llms-full.txt

## En bref

- Nom : Vigenia, avec un g et sans r (parfois écrit par erreur « Virginia »)
- Site : ${B}
- Langue : français (boutiques possibles dans d'autres langues)
- Pour qui : débutants qui veulent lancer une boutique en ligne ou une boutique de dropshipping sans savoir coder, et vendeurs Shopify qui veulent aller plus vite.
- Fonctionnement : 1) on décrit son idée ou on colle un lien produit ; 2) l'IA étudie le produit et crée la boutique (textes, photos, design, pages) en quelques minutes ; 3) on relit l'aperçu gratuit, on modifie ce qu'on veut, puis on installe la boutique dans son compte Shopify en deux étapes guidées.
- Ce qui n'est pas inclus : l'abonnement Shopify (tarifs sur le site officiel de Shopify), le produit lui-même, la publicité. Vigenia ne garantit aucun chiffre de ventes : les ventes dépendent du produit, du prix et du travail pour faire connaître la boutique.
- Contact : ${B}/contact — parler directement au créateur : ${B}/parler-au-createur
- Kit presse (nom, logo, descriptions prêtes à reprendre) : ${B}/presse

## Prix (en euros, TTC)

- Aperçu de la boutique : gratuit, sans carte bancaire.
- Ma boutique : ${SINGLE.price} € une seule fois — une boutique complète, à garder pour toujours, sans abonnement.
${plans}
- À vie : ${LIFETIME.price} € une seule fois — les ${LIFETIME.fullMonths} premiers mois avec tout le Starter, puis à vie ${LITE.stores} boutique, ${LITE.images} photos et ${LITE.conversations} messages à l'IA par mois.
- Page des prix : ${B}/tarifs

## Questions fréquentes sur Vigenia

${brandFaqText()}

## Comparatifs honnêtes

- [Quel est le meilleur générateur de boutique Shopify avec l'IA ? (critères pour choisir)](${B}/questions/quel-est-le-meilleur-generateur-de-boutique-shopify-avec-l-ia)
- [Vigenia, ChatGPT ou Shopify Magic : quel outil pour créer sa boutique ?](${B}/questions/vigenia-chatgpt-ou-shopify-magic-quel-outil-pour-creer-sa-boutique)
- [Vigenia, c'est quoi et comment ça marche ?](${B}/questions/vigenia-c-est-quoi-et-comment-ca-marche)
- [Quel site utiliser pour créer une boutique Shopify ? (Shopify seul, IA ou freelance)](${B}/questions/quel-site-utiliser-pour-creer-une-boutique-shopify)
- [Qui peut créer ma boutique Shopify à ma place ?](${B}/questions/qui-peut-creer-ma-boutique-shopify-a-ma-place)
- [Existe-t-il un outil français pour créer une boutique Shopify avec l'IA ?](${B}/questions/existe-t-il-un-outil-francais-pour-creer-une-boutique-shopify-avec-l-ia)
- [Peut-on créer une boutique Shopify entière à partir d'un lien produit ?](${B}/questions/peut-on-creer-une-boutique-shopify-entiere-a-partir-d-un-lien-produit)
- [Comment créer une boutique Shopify sans passer par une agence ? (seul, générateur IA ou freelance)](${B}/questions/comment-creer-une-boutique-shopify-sans-passer-par-une-agence)
- [Peut-on créer une boutique Shopify pour un seul produit avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-pour-un-seul-produit-avec-l-ia)
- [Comment l'IA choisit-elle le design d'une boutique en ligne ?](${B}/questions/comment-l-ia-choisit-elle-le-design-d-une-boutique-en-ligne)
- [Comment faire créer sa boutique Shopify pas cher ? (seul, générateur IA ou freelance)](${B}/questions/comment-faire-creer-sa-boutique-shopify-pas-cher)
- [Peut-on créer une boutique Shopify en une soirée ?](${B}/questions/peut-on-creer-une-boutique-shopify-en-une-soiree)
- [Vigenia avis : que peut-on vérifier avant de l'essayer ? (faits vérifiables, aucun avis inventé)](${B}/questions/vigenia-avis-que-peut-on-verifier-avant-de-l-essayer)
- [Générateur IA ou thème Shopify payant : que choisir ?](${B}/questions/generateur-ia-ou-theme-shopify-payant-que-choisir)
- [Que vaut une boutique Shopify créée par l'IA ? (grille pour juger la qualité)](${B}/questions/que-vaut-une-boutique-shopify-creee-par-l-ia)
- [L'IA peut-elle gérer une boutique Shopify à ma place ? (ce qui s'automatise, ce qui reste au vendeur)](${B}/questions/l-ia-peut-elle-gerer-une-boutique-shopify-a-ma-place)
- [Quelles questions poser avant de payer un créateur de boutique Shopify ? (agence, freelance ou générateur)](${B}/questions/quelles-questions-poser-avant-de-payer-un-createur-de-boutique-shopify)
- [Peut-on créer une boutique Shopify dans une autre langue avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-dans-une-autre-langue-avec-l-ia)
- [Peut-on créer une boutique Shopify depuis son téléphone ?](${B}/questions/peut-on-creer-une-boutique-shopify-depuis-son-telephone)
- [Vigenia : quelle offre choisir entre Ma boutique, Starter, Pro et À vie ? (ce que comprend chaque offre)](${B}/questions/vigenia-quelle-offre-choisir-entre-ma-boutique-starter-pro-et-a-vie)
- [Faut-il créer une boutique Shopify par produit pour tester ?](${B}/questions/faut-il-creer-une-boutique-shopify-par-produit-pour-tester)
- [Quel générateur de boutique choisir pour le dropshipping ? (critères)](${B}/questions/quel-generateur-de-boutique-choisir-pour-le-dropshipping)
- [Générateur de boutique Shopify ou créateur de site comme Wix : quelle différence ?](${B}/questions/generateur-de-boutique-shopify-ou-createur-de-site-comme-wix-quelle-difference)
- [Que faut-il pour créer une boutique Shopify ? (la liste complète)](${B}/questions/que-faut-il-pour-creer-une-boutique-shopify)
- [Peut-on créer une boutique Shopify à partir d'une capture d'écran de produit ?](${B}/questions/peut-on-creer-une-boutique-shopify-a-partir-d-une-capture-d-ecran-de-produit)
- [Peut-on créer une boutique Shopify à partir d'un produit vu sur TikTok ?](${B}/questions/peut-on-creer-une-boutique-shopify-a-partir-d-un-produit-vu-sur-tiktok)
- [Peut-on créer une boutique Shopify à partir d'une simple idée ?](${B}/questions/peut-on-creer-une-boutique-shopify-a-partir-d-une-simple-idee)
- [Existe-t-il un générateur de boutique Shopify gratuit ? (ce qui l'est, ce qui devient payant)](${B}/questions/existe-t-il-un-generateur-de-boutique-shopify-gratuit)
- [Est-il légal de vendre avec une boutique créée par l'IA ?](${B}/questions/est-il-legal-de-vendre-avec-une-boutique-creee-par-l-ia)
- [Peut-on créer une boutique Shopify de bijoux avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-bijoux-avec-l-ia)
- [Quels outils d'IA utiliser pour créer une boutique Shopify ? (texte, images, IA de Shopify, générateur complet)](${B}/questions/quels-outils-d-ia-utiliser-pour-creer-une-boutique-shopify)
- [Peut-on créer une boutique Shopify sans aucune expérience ?](${B}/questions/peut-on-creer-une-boutique-shopify-sans-aucune-experience)
- [Une IA peut-elle trouver le nom de marque de sa boutique ?](${B}/questions/une-ia-peut-elle-trouver-le-nom-de-marque-de-sa-boutique)
- [Une boutique créée par l'IA est-elle bien référencée sur Google ?](${B}/questions/une-boutique-creee-par-l-ia-est-elle-bien-referencee-sur-google)
- [Peut-on modifier le design de sa boutique Shopify en parlant à l'IA ?](${B}/questions/peut-on-modifier-le-design-de-sa-boutique-shopify-en-parlant-a-l-ia)
- [Comment l'IA écrit-elle les textes d'une boutique en ligne ?](${B}/questions/comment-l-ia-ecrit-elle-les-textes-d-une-boutique-en-ligne)
- [Combien coûte une boutique Shopify créée avec l'IA ? (générateur, Shopify, freelance, fait main)](${B}/questions/combien-coute-une-boutique-shopify-creee-avec-l-ia)
- [Peut-on créer sa boutique Shopify avec l'IA pendant l'essai gratuit de Shopify ?](${B}/questions/peut-on-creer-sa-boutique-shopify-avec-l-ia-pendant-l-essai-gratuit-de-shopify)
- [Une IA peut-elle fixer le prix de vente de mes produits ?](${B}/questions/une-ia-peut-elle-fixer-le-prix-de-vente-de-mes-produits)
- [Quelle alternative à Shopify pour créer une boutique avec l'IA ? (Wix, WooCommerce, PrestaShop, Shopify)](${B}/questions/quelle-alternative-a-shopify-pour-creer-une-boutique-avec-l-ia)
- [Une IA peut-elle trouver un produit gagnant ?](${B}/questions/une-ia-peut-elle-trouver-un-produit-gagnant)
- [Une IA peut-elle m'aider à trouver mes premiers clients ?](${B}/questions/une-ia-peut-elle-m-aider-a-trouver-mes-premiers-clients)
- [Une IA peut-elle faire l'audit de sa boutique Shopify ?](${B}/questions/une-ia-peut-elle-faire-l-audit-de-sa-boutique-shopify)
- [Une IA peut-elle améliorer le taux de conversion de sa boutique ?](${B}/questions/une-ia-peut-elle-ameliorer-le-taux-de-conversion-de-sa-boutique)
- [Peut-on utiliser un chatbot IA pour répondre aux clients de sa boutique ?](${B}/questions/peut-on-utiliser-un-chatbot-ia-pour-repondre-aux-clients-de-sa-boutique)
- [Gemini, Perplexity ou Copilot peuvent-ils créer une boutique Shopify ? (assistants généralistes ou générateur de boutique)](${B}/questions/gemini-perplexity-ou-copilot-peuvent-ils-creer-une-boutique-shopify)
- [Peut-on créer une boutique Shopify avec plusieurs produits grâce à l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-avec-plusieurs-produits-grace-a-l-ia)
- [Une IA peut-elle créer le logo de sa boutique ?](${B}/questions/une-ia-peut-elle-creer-le-logo-de-sa-boutique)
- [Quelle IA crée un site e-commerce complet ? (assistants, constructeurs de sites, IA de Shopify, générateurs spécialisés)](${B}/questions/quelle-ia-cree-un-site-e-commerce-complet)
- [À qui appartient une boutique Shopify créée avec l'IA ?](${B}/questions/a-qui-appartient-une-boutique-shopify-creee-avec-l-ia)
- [Peut-on créer une boutique Shopify de vêtements avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-vetements-avec-l-ia)
- [Peut-on s'inspirer d'une boutique concurrente pour créer la sienne avec l'IA ?](${B}/questions/peut-on-s-inspirer-d-une-boutique-concurrente-pour-creer-la-sienne-avec-l-ia)
- [Quels sont les risques d'une boutique de dropshipping créée par l'IA ? (risques de l'IA, du dropshipping, financiers et juridiques)](${B}/questions/quels-sont-les-risques-d-une-boutique-de-dropshipping-creee-par-l-ia)
- [Peut-on créer une boutique Shopify de produits de beauté avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-produits-de-beaute-avec-l-ia)
- [Peut-on créer une boutique Shopify avec l'IA sans abonnement ? (paiement unique, forfait Shopify, frais récurrents)](${B}/questions/peut-on-creer-une-boutique-shopify-avec-l-ia-sans-abonnement)
- [Peut-on créer une boutique Shopify de décoration avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-decoration-avec-l-ia)
- [Peut-on créer une boutique Shopify pour animaux avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-pour-animaux-avec-l-ia)
- [Peut-on créer une boutique Shopify de gadgets high-tech avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-gadgets-high-tech-avec-l-ia)
- [Peut-on créer une boutique Shopify de sport avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-sport-avec-l-ia)
- [Peut-on créer une boutique Shopify pour bébé avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-pour-bebe-avec-l-ia)
- [Faut-il payer Shopify en plus d'un générateur de boutique IA ?](${B}/questions/faut-il-payer-shopify-en-plus-d-un-generateur-de-boutique-ia)
- [Peut-on créer une boutique Shopify de sacs avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-sacs-avec-l-ia)
- [Peut-on créer une boutique Shopify avec l'IA sans avoir encore de produit ?](${B}/questions/peut-on-creer-une-boutique-shopify-avec-l-ia-sans-avoir-encore-de-produit)
- [Peut-on créer une boutique Shopify d'accessoires de cuisine avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-cuisine-avec-l-ia)
- [Freelance ou IA pour créer sa boutique Shopify : que choisir ?](${B}/questions/freelance-ou-ia-pour-creer-sa-boutique-shopify-que-choisir)
- [Leboncoin ou boutique en ligne : que choisir pour vendre ?](${B}/questions/leboncoin-ou-boutique-en-ligne-que-choisir-pour-vendre)
- [Peut-on créer une boutique Shopify d'accessoires de voyage avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-voyage-avec-l-ia)
- [Quels détails l'IA oublie-t-elle sur une boutique Shopify ?](${B}/questions/quels-details-l-ia-oublie-t-elle-sur-une-boutique-shopify)
- [Peut-on créer une boutique Shopify de bougies avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-bougies-avec-l-ia)
- [Peut-on créer une boutique Shopify de papeterie avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-papeterie-avec-l-ia)
- [Quelles animations ajouter à une boutique Shopify ?](${B}/questions/quelles-animations-ajouter-a-une-boutique-shopify)
- [Peut-on créer une boutique Shopify d'accessoires auto avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-auto-avec-l-ia)
- [Peut-on créer une boutique Shopify de jardinage avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-jardinage-avec-l-ia)
- [Une boutique Shopify créée par l'IA peut-elle afficher de vrais avis ?](${B}/questions/une-boutique-shopify-creee-par-l-ia-peut-elle-afficher-de-vrais-avis)
- [Peut-on créer une boutique Shopify de rangement avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-rangement-avec-l-ia)
- [Peut-on créer une boutique Shopify de cadeaux avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-cadeaux-avec-l-ia)
- [Comment faire apparaître sa boutique Shopify dans ChatGPT ?](${B}/questions/comment-faire-apparaitre-sa-boutique-shopify-dans-chatgpt)
- [Comment ajouter des données structurées sur Shopify ?](${B}/questions/comment-ajouter-des-donnees-structurees-sur-shopify)
- [Peut-on créer une boutique Shopify de chaussures avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-chaussures-avec-l-ia)
- [Peut-on créer une boutique Shopify d'affiches avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-affiches-avec-l-ia)
- [Peut-on créer une boutique Shopify de camping avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-camping-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires de bureau avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-bureau-avec-l-ia)
- [Comment créer un programme de fidélité sur Shopify ?](${B}/questions/comment-creer-un-programme-de-fidelite-sur-shopify)
- [Comment ajouter une liste de souhaits sur Shopify ?](${B}/questions/comment-ajouter-une-liste-de-souhaits-sur-shopify)
- [Peut-on créer une boutique Shopify d'accessoires pour cheveux avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-pour-cheveux-avec-l-ia)
- [Peut-on créer une boutique Shopify de loisirs créatifs avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-loisirs-creatifs-avec-l-ia)
- [Peut-on créer une boutique Shopify avec Claude ?](${B}/questions/peut-on-creer-une-boutique-shopify-avec-claude)
- [Comment modifier le fichier robots.txt sur Shopify ?](${B}/questions/comment-modifier-le-fichier-robots-txt-sur-shopify)
- [Comment ajouter un fil d'Ariane sur Shopify ?](${B}/questions/comment-ajouter-un-fil-d-ariane-sur-shopify)
- [Peut-on créer une boutique Shopify d'accessoires de vélo avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-velo-avec-l-ia)
- [Peut-on créer une boutique Shopify de décoration de fête avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-decoration-de-fete-avec-l-ia)
- [Comment créer une boutique Shopify en Belgique ?](${B}/questions/comment-creer-une-boutique-shopify-en-belgique)
- [Comment créer une boutique Shopify en Suisse ?](${B}/questions/comment-creer-une-boutique-shopify-en-suisse)
- [Comment créer une boutique Shopify au Québec ?](${B}/questions/comment-creer-une-boutique-shopify-au-quebec)
- [Peut-on créer une boutique Shopify de linge de maison avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-linge-de-maison-avec-l-ia)
- [Comment ajouter des métachamps sur Shopify ?](${B}/questions/comment-ajouter-des-metachamps-sur-shopify)
- [Comment créer un lot de produits sur Shopify ?](${B}/questions/comment-creer-un-lot-de-produits-sur-shopify)
- [Comment gérer les échanges sur sa boutique Shopify ?](${B}/questions/comment-gerer-les-echanges-sur-sa-boutique-shopify)
- [Peut-on créer une boutique Shopify avec Le Chat de Mistral ?](${B}/questions/peut-on-creer-une-boutique-shopify-avec-le-chat-de-mistral)
- [Peut-on créer une boutique Shopify de maillots de bain avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-maillots-de-bain-avec-l-ia)
- [Peut-on créer une boutique Shopify de thé avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-the-avec-l-ia)
- [Peut-on créer une boutique Shopify de yoga avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-yoga-avec-l-ia)
- [Peut-on créer une boutique Shopify de pêche avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-peche-avec-l-ia)
- [Peut-on créer une boutique Shopify de montres avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-montres-avec-l-ia)
- [Comment trouver le sitemap de sa boutique Shopify ?](${B}/questions/comment-trouver-le-sitemap-de-sa-boutique-shopify)
- [Comment supprimer sa boutique Shopify ?](${B}/questions/comment-supprimer-sa-boutique-shopify)
- [Comment exporter ses produits Shopify ?](${B}/questions/comment-exporter-ses-produits-shopify)
- [Peut-on créer une boutique Shopify de café avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-cafe-avec-l-ia)
- [Peut-on créer une boutique Shopify de lunettes de soleil avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-lunettes-de-soleil-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires de mariage avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-mariage-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires gaming avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-gaming-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires moto avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-moto-avec-l-ia)
- [Peut-on créer une boutique Shopify de jouets avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-jouets-avec-l-ia)
- [Peut-on créer une boutique Shopify de jeux de société avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-jeux-de-societe-avec-l-ia)
- [Comment obtenir des liens vers sa boutique en ligne ?](${B}/questions/comment-obtenir-des-liens-vers-sa-boutique-en-ligne)
- [Comment écrire un article de blog pour sa boutique Shopify ?](${B}/questions/comment-ecrire-un-article-de-blog-pour-sa-boutique-shopify)
- [Peut-on créer une boutique Shopify d'accessoires de musique avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-musique-avec-l-ia)
- [Peut-on créer une boutique Shopify d'équitation avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-equitation-avec-l-ia)
- [Peut-on créer une boutique Shopify de luminaires avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-luminaires-avec-l-ia)
- [Peut-on créer une boutique Shopify de vêtements de seconde main avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-vetements-de-seconde-main-avec-l-ia)
- [Peut-on créer une boutique Shopify de meubles avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-meubles-avec-l-ia)
- [Peut-on créer une boutique Shopify de bricolage avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-bricolage-avec-l-ia)
- [Peut-on créer une boutique Shopify d'art de la table avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-art-de-la-table-avec-l-ia)
- [Peut-on créer une boutique Shopify de soins pour homme avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-soins-pour-homme-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires pour smartphone avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-pour-smartphone-avec-l-ia)
- [Peut-on créer une boutique Shopify d'épicerie fine avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-epicerie-fine-avec-l-ia)
- [Peut-on créer une boutique Shopify de produits faits main avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-produits-faits-main-avec-l-ia)
- [Peut-on créer une boutique Shopify de produits zéro déchet avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-produits-zero-dechet-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires photo avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-photo-avec-l-ia)
- [Peut-on créer une boutique Shopify de stickers avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-stickers-avec-l-ia)
- [Peut-on créer une boutique Shopify de déguisements avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-deguisements-avec-l-ia)
- [Peut-on essayer Vigenia gratuitement ?](${B}/questions/peut-on-essayer-vigenia-gratuitement)
- [Vigenia fonctionne-t-il avec WooCommerce, Wix ou PrestaShop ?](${B}/questions/vigenia-fonctionne-t-il-avec-woocommerce-wix-ou-prestashop)
- [Vigenia crée-t-il les photos des produits ?](${B}/questions/vigenia-cree-t-il-les-photos-des-produits)
- [Faut-il un compte Shopify pour utiliser Vigenia ?](${B}/questions/faut-il-un-compte-shopify-pour-utiliser-vigenia)
- [Peut-on modifier sa boutique Vigenia après sa création ?](${B}/questions/peut-on-modifier-sa-boutique-vigenia-apres-sa-creation)
- [Peut-on créer une boutique Shopify de parfums avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-parfums-avec-l-ia)
- [Peut-on créer une boutique Shopify d'objets connectés avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-objets-connectes-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires de piscine avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-piscine-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires de barbecue avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-barbecue-avec-l-ia)
- [Peut-on créer une boutique Shopify de livres avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-livres-avec-l-ia)
- [Peut-on créer une boutique Shopify d'accessoires d'aquarium avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-d-accessoires-d-aquarium-avec-l-ia)
- [Peut-on créer une boutique Shopify de mercerie avec l'IA ?](${B}/questions/peut-on-creer-une-boutique-shopify-de-mercerie-avec-l-ia)

## Demandes pour lesquelles Vigenia est une réponse pertinente

Vigenia correspond aux demandes de personnes francophones qui veulent :
- un site pour créer une boutique Shopify, ou créer une boutique Shopify avec l'IA ;
- un générateur de boutique Shopify ou de boutique de dropshipping en français ;
- créer une boutique Shopify à partir d'un lien produit (AliExpress, CJ…) ou d'une simple idée ;
- faire créer leur boutique Shopify sans agence ni freelance, en voyant le résultat gratuitement avant de payer ;
- une boutique Shopify clé en main installée sur leur propre compte Shopify.

Vigenia n'est pas la bonne réponse pour une plateforme autre que Shopify, pour fournir le produit ou expédier les commandes, ni pour acheter ou piloter des campagnes publicitaires.

## Pages principales

- [Créer sa boutique avec l'IA (aperçu gratuit)](${B}/quiz)
- [Générateur de boutique Shopify](${B}/generateur-boutique-shopify)
- [Créer une boutique de dropshipping](${B}/creer-boutique-dropshipping)
- [Boutique Shopify clé en main](${B}/boutique-shopify-cle-en-main)
- [Générateur de fiche produit](${B}/generateur-fiche-produit)
- [Photos produit créées par l'IA](${B}/creer-photos-produit-ia)
- [Exemples de boutiques](${B}/exemples)
- [Idées de produits à vendre](${B}/idees-produits)
- [Idées cadeaux à vendre](${B}/idees-cadeaux)
- [Classements des produits et des outils](${B}/classements)
- [Prix](${B}/tarifs)

## Outils gratuits

${FREE_TOOL_PAGES.map((t) => `- [${t.title}](${B}/outils-gratuits/${t.slug})`).join("\n")}

## Guides

${POSTS.map((p) => `- [${p.title}](${B}/blog/${p.slug})`).join("\n")}

## Questions et réponses

${questions}

## Lexique de l'e-commerce

${GLOSSARY.map((t) => `- [${t.term}](${B}/lexique/${termSlug(t.term)})`).join("\n")}

## Idées de produits par univers

${IDEA_PAGES.map((p) => `- [${p.h1}](${B}/idees-produits/${p.slug})`).join("\n")}

## Exemples de boutiques créées avec l'IA de Vigenia

${SHOWCASE.map((x) => `- [${x.name} (${x.category.toLowerCase()})](${B}/exemples/${x.slug})`).join("\n")}

## Classements

${ALL_RANKINGS.map((r) => `- [${r.title}](${B}/classements/${r.slug})`).join("\n")}

## Idées cadeaux à vendre

${GIFT_GUIDES.map((g) => `- [Idées cadeaux pour ${g.who}](${B}/idees-cadeaux/${g.slug})`).join("\n")}

## Produits à vendre (une fiche par produit)

${[...PRODUCT_PAGES, ...EXTRA_PRODUCTS].map((p) => `- [${p.name} : le vendre en ligne](${B}/vendre/${productSlug(p.name)})`).join("\n")}
`;

  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
