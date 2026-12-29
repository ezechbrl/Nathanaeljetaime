// Guides pour vendre un produit : chaque fiche /vendre renvoie vers 3 guides clés (trouver, fixer le prix, présenter,
// faire connaître, livrer…) choisis en rotation, plus un guide propre à son univers quand il existe. Ainsi chaque guide
// reçoit des liens d'une cinquantaine de fiches produits, au lieu que tous les liens aillent aux mêmes pages.
export type Guide = { href: string; label: string };

// Rangés par thème : la rotation prend un guide dans chaque tiers de la liste, donc trois thèmes différents par fiche.
export const SELL_GUIDES: Guide[] = [
  { href: "/questions/comment-trouver-un-produit-gagnant", label: "Comment trouver un produit gagnant ?" },
  { href: "/questions/comment-savoir-si-un-produit-est-tendance", label: "Comment savoir si un produit est tendance ?" },
  { href: "/questions/comment-savoir-si-un-produit-aliexpress-se-vend-bien", label: "Comment savoir si un produit AliExpress se vend bien ?" },
  { href: "/blog/trouver-fournisseur-dropshipping", label: "Trouver un fournisseur fiable en dropshipping" },
  { href: "/questions/quels-sont-les-autres-fournisseurs-que-aliexpress-pour-le-dropshipping", label: "Quels sont les autres fournisseurs que AliExpress pour le dropshipping ?" },
  { href: "/questions/peut-on-faire-du-dropshipping-avec-des-fournisseurs-francais", label: "Peut-on faire du dropshipping avec des fournisseurs français ?" },
  { href: "/questions/comment-reconnaitre-une-contrefacon-sur-aliexpress", label: "Comment reconnaître une contrefaçon sur AliExpress ?" },
  { href: "/questions/peut-on-vendre-des-produits-de-marque-en-dropshipping", label: "Peut-on vendre des produits de marque en dropshipping ?" },
  { href: "/questions/comment-faire-une-etude-de-marche-pour-sa-boutique-en-ligne", label: "Comment faire une étude de marché pour sa boutique en ligne ?" },
  { href: "/questions/comment-fixer-son-prix-en-dropshipping", label: "Comment fixer son prix en dropshipping ?" },
  { href: "/blog/calculer-prix-de-vente-dropshipping", label: "Calculer son prix de vente en dropshipping" },
  { href: "/questions/peut-on-revendre-un-produit-aliexpress-plus-cher", label: "Peut-on revendre un produit AliExpress plus cher ?" },
  { href: "/questions/comment-choisir-le-prix-barre-d-un-produit", label: "Comment choisir le prix barré d'un produit ?" },
  { href: "/questions/comment-presenter-une-offre-par-lot-sur-sa-boutique", label: "Comment présenter une offre par lot sur sa boutique ?" },
  { href: "/questions/comment-faire-une-page-produit-shopify-qui-vend", label: "Comment faire une page produit Shopify qui vend ?" },
  { href: "/blog/fiche-produit-qui-convertit", label: "Rédiger une fiche produit qui convertit" },
  { href: "/questions/comment-ecrire-une-bonne-description-de-produit", label: "Comment écrire une bonne description de produit ?" },
  { href: "/questions/comment-ecrire-le-titre-d-un-produit", label: "Comment écrire le titre d'un produit ?" },
  { href: "/questions/combien-de-photos-mettre-sur-une-fiche-produit", label: "Combien de photos mettre sur une fiche produit ?" },
  { href: "/questions/comment-faire-de-belles-photos-de-produit-sans-photographe", label: "Comment faire de belles photos de produit sans photographe ?" },
  { href: "/questions/comment-faire-des-photos-produit-avec-l-ia", label: "Comment faire des photos produit avec l'IA ?" },
  { href: "/questions/comment-mettre-en-avant-les-benefices-d-un-produit-dans-sa-fiche", label: "Comment mettre en avant les bénéfices d'un produit dans sa fiche ?" },
  { href: "/questions/comment-ajouter-une-video-sur-une-fiche-produit-shopify", label: "Comment ajouter une vidéo sur une fiche produit Shopify ?" },
  { href: "/questions/une-boutique-avec-un-seul-produit-est-ce-une-bonne-idee", label: "Une boutique avec un seul produit, est-ce une bonne idée ?" },
  { href: "/questions/peut-on-creer-une-boutique-shopify-pour-un-seul-produit-avec-l-ia", label: "Peut-on créer une boutique Shopify pour un seul produit avec l'IA ?" },
  { href: "/questions/comment-creer-la-page-d-accueil-d-une-boutique-a-un-seul-produit", label: "Comment créer la page d'accueil d'une boutique à un seul produit ?" },
  { href: "/questions/peut-on-creer-sa-boutique-shopify-automatiquement", label: "Peut-on créer sa boutique Shopify automatiquement ?" },
  { href: "/questions/comment-creer-une-boutique-en-ligne-avec-l-ia", label: "Comment créer une boutique en ligne avec l'IA ?" },
  { href: "/blog/vendre-sur-tiktok-boutique-en-ligne", label: "Vendre sur TikTok sans budget pub" },
  { href: "/questions/comment-vendre-sur-tiktok-avec-sa-boutique", label: "Comment vendre sur TikTok avec sa boutique ?" },
  { href: "/blog/vendre-sur-instagram-boutique", label: "Vendre sur Instagram pas à pas" },
  { href: "/blog/trouver-premiers-clients-boutique-en-ligne", label: "Trouver ses premiers clients" },
  { href: "/questions/comment-faire-connaitre-sa-boutique-sans-publicite", label: "Comment faire connaître sa boutique sans publicité ?" },
  { href: "/questions/comment-trouver-un-influenceur-pour-sa-boutique", label: "Comment trouver un influenceur pour sa boutique ?" },
  { href: "/questions/comment-obtenir-du-contenu-ugc-pour-sa-boutique", label: "Comment obtenir du contenu UGC pour sa boutique ?" },
  { href: "/questions/comment-se-demarquer-quand-d-autres-vendent-le-meme-produit", label: "Comment se démarquer quand d'autres vendent le même produit ?" },
  { href: "/blog/delais-livraison-dropshipping", label: "Annoncer ses délais de livraison" },
  { href: "/questions/comment-calculer-les-frais-de-livraison-de-sa-boutique", label: "Comment calculer les frais de livraison de sa boutique ?" },
  { href: "/questions/comment-gerer-les-retours-en-dropshipping", label: "Comment gérer les retours en dropshipping ?" },
  { href: "/questions/comment-passer-une-commande-aliexpress-pour-un-client-de-sa-boutique", label: "Comment passer une commande AliExpress pour un client de sa boutique ?" },
  { href: "/questions/que-faire-si-un-client-recoit-un-produit-casse-en-dropshipping", label: "Que faire si un client reçoit un produit cassé en dropshipping ?" },
  { href: "/questions/combien-de-temps-pour-avoir-sa-premiere-vente-en-dropshipping", label: "Combien de temps pour avoir sa première vente en dropshipping ?" },
  { href: "/questions/comment-passer-du-dropshipping-a-sa-propre-marque", label: "Comment passer du dropshipping à sa propre marque ?" },
  { href: "/questions/comment-creer-une-marque-a-partir-d-un-produit-de-dropshipping", label: "Comment créer une marque à partir d'un produit de dropshipping ?" },
];

// Un guide propre à l'univers du produit (fiche produit adaptée, normes à connaître).
export const NICHE_GUIDES: Record<string, Guide> = {
  beaute: { href: "/questions/comment-ecrire-une-fiche-produit-pour-un-produit-de-beaute", label: "Comment écrire une fiche produit pour un produit de beauté ?" },
  maison: { href: "/questions/comment-ecrire-une-fiche-produit-pour-un-objet-de-decoration", label: "Comment écrire une fiche produit pour un objet de décoration ?" },
  animaux: { href: "/questions/comment-ecrire-une-fiche-produit-pour-un-accessoire-pour-animaux", label: "Comment écrire une fiche produit pour un accessoire pour animaux ?" },
  bebe: { href: "/questions/peut-on-vendre-des-jouets-en-dropshipping", label: "Peut-on vendre des jouets en dropshipping ?" },
  cuisine: { href: "/questions/comment-ecrire-une-fiche-produit-pour-un-ustensile-de-cuisine", label: "Comment écrire une fiche produit pour un ustensile de cuisine ?" },
  tech: { href: "/questions/comment-ecrire-une-fiche-produit-pour-un-accessoire-de-telephone", label: "Comment écrire une fiche produit pour un accessoire de téléphone ?" },
  mode: { href: "/questions/comment-ecrire-une-fiche-produit-pour-des-bijoux", label: "Comment écrire une fiche produit pour des bijoux ?" },
};

// index : place du produit dans la liste de toutes les fiches ; niche : son univers.
export function sellGuides(index: number, niche: string): Guide[] {
  const n = SELL_GUIDES.length;
  const third = Math.floor(n / 3);
  const picks = [0, 1, 2].map((k) => SELL_GUIDES[(index + k * third) % n]);
  const extra = NICHE_GUIDES[niche];
  return extra ? [extra, ...picks] : picks;
}
