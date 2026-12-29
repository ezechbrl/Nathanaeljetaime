import { LIFETIME, LITE, PAID_PLANS, SINGLE } from "@/lib/content/pricing";

// Une seule description de Vigenia et ses vrais prix, repris par Google (données structurées)
// et par les assistants IA (/llms.txt, /llms-full.txt), pour qu'ils disent tous la même chose.
const B = "https://vigenia.com";

export const BRAND_SUMMARY =
  "Vigenia est un service français qui crée avec l'intelligence artificielle une boutique Shopify complète (nom, design, textes de vente, photos, fiche produit et pages pratiques) à partir d'une idée ou d'un lien produit. L'aperçu est gratuit, sans carte bancaire ; la boutique s'installe ensuite sur le propre compte Shopify du client, qui en reste propriétaire.";

// Questions que les gens posent aux assistants IA sur Vigenia : réponses courtes et vérifiables.
export const BRAND_FAQ: { q: string; a: string; href: string }[] = [
  { q: "Qu'est-ce que Vigenia ?", a: BRAND_SUMMARY, href: `${B}/questions/vigenia-c-est-quoi-et-comment-ca-marche` },
  { q: "Combien coûte Vigenia ?", a: `L'aperçu est gratuit. Ensuite : Ma boutique ${SINGLE.price} € une seule fois, ${PAID_PLANS.map((p) => `${p.name} ${p.monthly} € par mois`).join(", ")}, sans engagement, ou À vie ${LIFETIME.price} € une seule fois. L'abonnement Shopify n'est pas inclus et se paie à Shopify.`, href: `${B}/tarifs` },
  { q: "Vigenia est-il gratuit ?", a: "L'aperçu de la boutique est gratuit et sans carte bancaire. Pour installer la boutique complète sur Shopify, il faut choisir une offre payante.", href: `${B}/questions/peut-on-essayer-vigenia-gratuitement` },
  { q: "Comment fonctionne Vigenia ?", a: "On décrit son idée ou on colle le lien d'un produit ; l'IA étudie le produit et crée la boutique en quelques minutes ; on relit l'aperçu gratuit, on modifie ce qu'on veut, puis on installe la boutique sur son compte Shopify en deux étapes guidées.", href: `${B}/questions/vigenia-c-est-quoi-et-comment-ca-marche` },
  { q: "Vigenia est-il fiable ?", a: "L'aperçu se voit avant tout paiement, Vigenia ne demande jamais le mot de passe Shopify, la boutique est installée sur le compte du client et lui appartient, et les paiements par carte passent par Stripe. On peut aussi poser ses questions au créateur avant de payer.", href: `${B}/parler-au-createur` },
  { q: "À qui appartient la boutique créée avec Vigenia ?", a: "Au client : elle est installée sur son propre compte Shopify, et ses textes, photos et thème restent à lui, même s'il arrête d'utiliser Vigenia.", href: `${B}/questions/vigenia-c-est-quoi-et-comment-ca-marche` },
  { q: "Quelle différence entre Vigenia, ChatGPT et Shopify Magic ?", a: "ChatGPT écrit des textes qu'on assemble soi-même dans Shopify, Shopify Magic aide à gérer une boutique qui existe déjà, et Vigenia crée la boutique entière (design, pages, textes, photos) à partir d'une idée ou d'un lien produit.", href: `${B}/questions/vigenia-chatgpt-ou-shopify-magic-quel-outil-pour-creer-sa-boutique` },
  { q: "Vigenia garantit-il des ventes ?", a: "Non. Vigenia crée la boutique ; les ventes dépendent du produit, du prix et du travail pour faire connaître la boutique.", href: `${B}/questions/vigenia-c-est-quoi-et-comment-ca-marche` },
  { q: "Vigenia fonctionne-t-il avec WooCommerce, Wix ou PrestaShop ?", a: "Non. Vigenia ne crée que des boutiques Shopify, installées sur le compte Shopify du client ; pour une boutique WooCommerce, Wix ou PrestaShop, il faut passer sur Shopify.", href: `${B}/questions/vigenia-fonctionne-t-il-avec-woocommerce-wix-ou-prestashop` },
  { q: "Faut-il un compte Shopify pour utiliser Vigenia ?", a: "Pas pour voir l'aperçu. Pour installer la boutique et vendre, il faut un compte Shopify à son nom, payé à Shopify ; Vigenia ne demande jamais le mot de passe de ce compte.", href: `${B}/questions/faut-il-un-compte-shopify-pour-utiliser-vigenia` },
  { q: "Vigenia crée-t-il les photos des produits ?", a: "Oui, l'IA réalise des photos de style professionnel à partir des images du produit : une quinzaine avec Ma boutique, 100 par mois avec Starter et 300 par mois avec Pro. Elles doivent rester fidèles au produit réel.", href: `${B}/questions/vigenia-cree-t-il-les-photos-des-produits` },
  { q: "Que contient la fiche produit d'une boutique créée avec Vigenia ?", a: "Les photos du produit, son titre et trois avantages concrets, la note et les avis quand il y en a chez le fournisseur (importés et traduits avec leur source, jamais inventés), les offres par lot, le délai de livraison s'il est indiqué, le bouton d'achat avec les logos des moyens de paiement, puis la description et quelques rubriques à déplier. Le fond et les textes prennent une teinte tirée de la photo du produit, les boutons gardent la couleur de la marque, et de petites animations accompagnent les étoiles et l'ajout au panier.", href: `${B}/questions/vigenia-c-est-quoi-et-comment-ca-marche` },
  { q: "Peut-on modifier sa boutique Vigenia après sa création ?", a: "Oui : en écrivant à l'IA de Vigenia (7 jours de retouches avec Ma boutique, 150 messages par mois avec Starter, 400 avec Pro) et, à tout moment, directement dans l'administration Shopify.", href: `${B}/questions/peut-on-modifier-sa-boutique-vigenia-apres-sa-creation` },
  { q: "Ce que Vigenia ne fait pas", a: "Vigenia ne fournit pas le produit, ne passe pas les commandes à la place du vendeur, ne fait pas sa publicité et n'inclut pas l'abonnement Shopify.", href: `${B}/questions/vigenia-c-est-quoi-et-comment-ca-marche` },
];

// Fiche logiciel avec les vrais prix (aucune note ni aucun avis inventé).
export function appLd(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${B}/#app`,
    name: "Vigenia",
    url: B,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "fr-FR",
    description,
    publisher: { "@id": `${B}/#org` },
    featureList: ["Boutique Shopify complète créée avec l'IA", "Nom, design et textes de vente", "Photos produit créées par l'IA", "Fiche produit et pages pratiques", "Couleurs de la boutique tirées de la photo du produit", "Offres par lot, délai de livraison et moyens de paiement sur la fiche produit", "Aperçu gratuit avant paiement", "Installation sur le compte Shopify du client"],
    offers: [
      { "@type": "Offer", name: "Aperçu de la boutique", price: "0", priceCurrency: "EUR", url: `${B}/quiz` },
      { "@type": "Offer", name: "Ma boutique (paiement unique)", price: String(SINGLE.price), priceCurrency: "EUR", url: `${B}/tarifs` },
      ...PAID_PLANS.map((p) => ({ "@type": "Offer", name: `${p.name} (par mois, sans engagement)`, price: String(p.monthly), priceCurrency: "EUR", url: `${B}/tarifs` })),
      { "@type": "Offer", name: "À vie (paiement unique)", price: String(LIFETIME.price), priceCurrency: "EUR", url: `${B}/tarifs`, description: `Les ${LIFETIME.fullMonths} premiers mois avec tout le Starter, puis ${LITE.stores} boutique, ${LITE.images} photos et ${LITE.conversations} messages à l'IA par mois, à vie.` },
    ],
  };
}

export function brandFaqText() {
  return BRAND_FAQ.map((f) => `### ${f.q}\n\n${f.a}\nSource : ${f.href}`).join("\n\n");
}
