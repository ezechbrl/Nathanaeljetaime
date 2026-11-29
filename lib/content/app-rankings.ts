import type { Ranking } from "./rankings";

// Tier lists réservées à l'espace client (connecté) : les niches de Noël, avec des produits précis.
// Notre avis selon les critères annoncés, pas des chiffres de vente.
const CRIT = ["Un cadeau facile à offrir pour ce public", "Se montre bien en vidéo", "Livrable avant Noël sans trop de risque", "Peu de normes ou de retours à gérer"];
const NOTE = "Pour Noël, vérifie le délai réel de livraison avec ton fournisseur et affiche une date limite de commande claire.";

export const APP_RANKINGS: Ranking[] = [
  {
    slug: "noel-cadeaux-pour-elle", title: "Noël : cadeaux pour elle", h1: "Niche de Noël : les cadeaux pour elle", description: "", criteria: CRIT, note: NOTE,
    intro: "Une boutique de cadeaux pour elle marche bien en fin d'année : on cherche un cadeau qui fait plaisir, joliment présenté. Les bijoux personnalisés et les coffrets sont les plus simples à vendre.",
    items: [
      { tier: "S", name: "Collier prénom", product: "Collier prénom", why: "Personnel et léger à envoyer ; prévois bien le délai de gravure." },
      { tier: "S", name: "Coffret de soin", product: "Coffret de soin", why: "Cadeau tout prêt, facile à offrir sans connaître les goûts exacts." },
      { tier: "A", name: "Bijou flocon", product: "Bijou flocon", why: "Petit prix, thème de saison, parfait pour les vidéos en gros plan." },
      { tier: "A", name: "Chaussons chauffants", product: "Chaussons chauffants", why: "Cocooning d'hiver ; vérifie bien les tailles et la sécurité de la chauffe." },
      { tier: "A", name: "Coffret manucure de fêtes", product: "Coffret manucure de fêtes", why: "Joli à déballer, se montre bien en vidéo." },
      { tier: "B", name: "Plaid à manches", product: "Plaid à manches", why: "Très apprécié en hiver, mais volumineux à expédier." },
      { tier: "B", name: "Kit soin des mains hiver", product: "Kit soin des mains hiver", why: "Bon cadeau, mais cosmétique : étiquetage et règles à respecter." },
      { tier: "C", name: "Coffret parfum miniature", product: "Coffret parfum miniature", why: "Demandé, mais attention aux copies de marques, aux règles des cosmétiques et au transport des liquides." },
    ],
  },
  {
    slug: "noel-cadeaux-pour-lui", title: "Noël : cadeaux pour lui", h1: "Niche de Noël : les cadeaux pour lui", description: "", criteria: CRIT, note: NOTE,
    intro: "Trouver un cadeau pour un homme est souvent difficile : une boutique qui propose des idées claires, utiles et un peu personnelles rend service.",
    items: [
      { tier: "S", name: "Coffret barbe", product: "Coffret barbe", why: "Le cadeau classique qui rassure, facile à présenter en coffret." },
      { tier: "S", name: "Ceinture en cuir gravée", product: "Ceinture en cuir gravée", why: "Personnalisée et durable ; prévois le délai de gravure." },
      { tier: "A", name: "Tapis de souris personnalisé", product: "Tapis de souris personnalisé", why: "Parfait pour les gamers et le télétravail, avec une photo ou un prénom." },
      { tier: "A", name: "Gants chauffants", product: "Gants chauffants", why: "Utile tout l'hiver ; vérifie l'autonomie et la sécurité des batteries." },
      { tier: "A", name: "Planche à fromages avec couteaux", product: "Planche à fromages avec couteaux", why: "Cadeau convivial pour les repas de fêtes." },
      { tier: "B", name: "Station météo", product: "Station météo", why: "Original, mais il faut bien expliquer à quoi ça sert." },
      { tier: "B", name: "Trousse de toilette homme", product: "Trousse de toilette homme", why: "Utile mais banal : soigne la présentation et les photos." },
      { tier: "C", name: "Lunettes de réalité virtuelle", product: "Lunettes de réalité virtuelle", why: "Compatibilités et retours fréquents : risqué pour débuter." },
    ],
  },
  {
    slug: "noel-cocooning-maison", title: "Noël : cocooning et maison", h1: "Niche de Noël : cocooning et déco de la maison", description: "", criteria: CRIT, note: NOTE,
    intro: "À l'approche des fêtes, on veut une maison chaleureuse : lumières douces, déco de Noël et petits objets réconfortants. Une niche très visuelle, idéale pour les vidéos.",
    items: [
      { tier: "S", name: "Village de Noël lumineux", product: "Village de Noël lumineux", why: "Effet magique en vidéo, on le ressort chaque année." },
      { tier: "S", name: "Bougie sans flamme", product: "Bougie sans flamme", why: "L'ambiance d'une bougie sans risque, appréciée avec des enfants ou des animaux." },
      { tier: "A", name: "Porte-photos lumineux", product: "Porte-photos lumineux", why: "Personnel et lumineux, un joli cadeau de famille." },
      { tier: "A", name: "Tasse chauffante", product: "Tasse chauffante", why: "Le cadeau des longues soirées d'hiver ; vérifie le marquage CE." },
      { tier: "A", name: "Couverture chauffante", product: "Couverture chauffante", why: "Très demandée en hiver ; normes électriques à vérifier sérieusement." },
      { tier: "B", name: "Lampe d'ambiance musicale", product: "Lampe d'ambiance musicale", why: "Visuelle, mais beaucoup de vendeurs : il faut un bon angle." },
      { tier: "B", name: "Kit fondue", product: "Kit fondue", why: "Parfait pour les repas d'hiver, un peu lourd à envoyer." },
      { tier: "C", name: "Couverture lestée", product: "Couverture lestée", why: "Lourde et chère à expédier : mauvaise idée juste avant Noël." },
    ],
  },
  {
    slug: "noel-animaux", title: "Noël : les animaux", h1: "Niche de Noël : les cadeaux pour animaux", description: "", criteria: CRIT, note: NOTE,
    intro: "Beaucoup de maîtres gâtent leur animal à Noël et partagent les photos sur les réseaux. Les produits personnalisés et confortables sont les plus faciles à vendre.",
    items: [
      { tier: "S", name: "Portrait d'animal personnalisé", product: "Portrait d'animal personnalisé", why: "Cadeau très touchant pour un maître ; prévois le temps de création." },
      { tier: "S", name: "Lit igloo pour chat", product: "Lit igloo pour chat", why: "Confort d'hiver, et le chat dedans fait une vidéo parfaite." },
      { tier: "A", name: "Pull de Noël pour chien", product: "Pull de Noël pour chien", why: "Les photos d'animaux déguisés tournent beaucoup à Noël ; guide des tailles indispensable." },
      { tier: "A", name: "Sapin à griffer pour chat", product: "Sapin à griffer pour chat", why: "Drôle et utile : le chat griffe son sapin, pas le vrai." },
      { tier: "A", name: "Coussin photo animal", product: "Coussin photo animal", why: "Personnalisé et facile à offrir." },
      { tier: "B", name: "Bottines pour chien", product: "Bottines pour chien", why: "Utiles contre le froid et le sel, mais tailles difficiles." },
      { tier: "B", name: "Jouet peluche couineur", product: "Jouet peluche couineur", why: "Petit prix pour compléter un panier, peu de marge." },
      { tier: "C", name: "Calendrier de l'Avent pour chien", product: "Calendrier de l'Avent pour chien", why: "Il se vend avant le 1er décembre : trop tard pour cette année." },
    ],
  },
];
