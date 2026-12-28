import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Service worker de l'app « Vigenia Ventes » : jamais mis en cache, pour que les mises à jour arrivent tout de suite.
  async headers() {
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Content-Type", value: "application/javascript; charset=utf-8" }] },
      // App Vigenia ouverte dans l'admin Shopify : la page peut être affichée dans l'admin, et nulle part ailleurs.
      { source: "/shopify", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors https://admin.shopify.com https://*.myshopify.com;" }] },
    ];
  },
  async redirects() {
    return [
      // Ancienne adresse : tout le monde passe sur vigenia.com (les cookies de connexion restent sur le même domaine).
      // Les webhooks et retours Shopify / Stripe déjà configurés sur l'ancienne adresse ne sont pas redirigés.
      { source: "/:path((?!api/).*)", has: [{ type: "host", value: "nathanaeljetaime.vercel.app" }], destination: "https://vigenia.com/:path", permanent: true },
      // Les outils (nom, slogan, description, FAQ) sont maintenant dans l'app, après la création de la boutique.
      { source: "/outils", destination: "/app/outils", permanent: false },
      // L'article en double a été fusionné dans la page pilier.
      { source: "/blog/boutique-shopify-cle-en-main", destination: "/boutique-shopify-cle-en-main", permanent: true },
      // Questions en double avec une page existante : redirigées vers l'originale.
      { source: "/questions/comment-trouver-un-fournisseur-fiable-sur-aliexpress", destination: "/questions/comment-trouver-un-bon-fournisseur-sur-aliexpress", permanent: true },
      { source: "/questions/combien-de-produits-mettre-dans-sa-boutique-de-dropshipping", destination: "/questions/combien-de-produits-mettre-sur-sa-boutique-de-dropshipping", permanent: true },
      { source: "/questions/combien-de-temps-pour-faire-sa-premiere-vente-en-ligne", destination: "/questions/combien-de-temps-pour-avoir-sa-premiere-vente-en-dropshipping", permanent: true },
      { source: "/questions/peut-on-creer-une-boutique-shopify-avec-l-ia", destination: "/blog/creer-boutique-shopify-avec-ia", permanent: true },
      { source: "/questions/comment-savoir-si-un-produit-est-sature", destination: "/questions/comment-savoir-si-une-niche-est-saturee", permanent: true },
      { source: "/questions/comment-trouver-une-niche-rentable-en-e-commerce", destination: "/questions/comment-trouver-sa-niche", permanent: true },
      { source: "/questions/comment-ajouter-un-avis-client-sur-shopify", destination: "/questions/comment-ajouter-des-avis-clients-sur-shopify", permanent: true },
      { source: "/vendre/support-de-gobelet-extensible-pour-voiture", destination: "/vendre/support-gobelet", permanent: true },
      { source: "/vendre/brosse-vapeur-pour-chat", destination: "/vendre/brosse-vapeur-anti-poils", permanent: true },
      { source: "/vendre/bandes-de-resistance-en-tissu", destination: "/vendre/bandes-elastiques", permanent: true },
      { source: "/questions/comment-utiliser-l-ia-pour-creer-une-boutique-en-ligne", destination: "/questions/comment-creer-une-boutique-en-ligne-avec-l-ia", permanent: true },
      { source: "/questions/comment-mettre-sa-boutique-shopify-en-maintenance", destination: "/questions/comment-fermer-temporairement-sa-boutique-shopify", permanent: true },
      { source: "/questions/comment-ajouter-un-collaborateur-a-sa-boutique-shopify", destination: "/questions/comment-ajouter-un-collaborateur-sur-sa-boutique-shopify", permanent: true },
      { source: "/questions/comment-activer-les-comptes-clients-sur-shopify", destination: "/questions/faut-il-activer-les-comptes-clients-sur-shopify", permanent: true },
      { source: "/questions/comment-vendre-par-abonnement-sur-shopify", destination: "/questions/comment-vendre-par-abonnement-sur-sa-boutique-shopify", permanent: true },
      { source: "/questions/comment-lire-les-statistiques-de-sa-boutique-shopify", destination: "/questions/comment-voir-les-statistiques-de-sa-boutique-shopify", permanent: true },
      { source: "/questions/comment-ajouter-un-bandeau-d-annonce-sur-shopify", destination: "/questions/comment-ajouter-une-banniere-d-annonce-sur-shopify", permanent: true },
      { source: "/questions/comment-archiver-un-produit-sur-shopify", destination: "/questions/comment-cacher-un-produit-sur-shopify-sans-le-supprimer", permanent: true },
      { source: "/questions/comment-creer-une-page-de-livraison-sur-shopify", destination: "/questions/comment-ecrire-la-page-livraison-de-sa-boutique", permanent: true },
      { source: "/questions/comment-configurer-les-frais-de-livraison-sur-shopify", destination: "/questions/comment-configurer-les-zones-de-livraison-sur-shopify", permanent: true },
      // Deux articles sur le prix de Shopify : fusionnés dans l'ancien (déjà connu de Google).
      { source: "/blog/combien-coute-shopify", destination: "/blog/combien-coute-boutique-shopify", permanent: true },
      // Ouverture de l'app depuis Shopify (installation ou admin) : l'adresse de l'app reçoit ?shop=…&hmac=…
      // On lance tout de suite la connexion Shopify, qui ramène le marchand dans son espace Vigenia.
      { source: "/", has: [{ type: "query", key: "shop" }, { type: "query", key: "hmac" }], destination: "/api/shopify/install", permanent: false },
    ];
  },
};

export default nextConfig;
