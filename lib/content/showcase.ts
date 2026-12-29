// Vraies boutiques générées avec Vigenia (photos et textes d'origine), présentées aux couleurs vives de leur marque.
export type ShowcaseStore = {
  slug: string;
  name: string;
  category: string;
  language: string;
  brief: string;
  headline: string;
  sub: string;
  product: string;
  price: string;
  palette: { bg: string; ink: string; accent: string; soft: string };
  font: "serif" | "sans" | "mono";
  layout: "split" | "center" | "grid";
  highlights: string[];
  image?: string; // vraie photo générée par Vigenia (sinon visuel dessiné aux couleurs de la marque)
  why?: string; // pourquoi ce produit convient à une boutique en ligne (texte propre à l'exemple)
  checks?: string[]; // ce qu'il faut vérifier avant de vendre un produit de ce type
};

export const SHOWCASE: ShowcaseStore[] = [
  {
    slug: "delie", name: "Délié", category: "Auto", language: "français",
    brief: "Adaptateur CarPlay sans fil, à brancher une fois sur le port USB de la voiture.",
    headline: "Votre CarPlay, enfin sans câble.", sub: "Branchez-le une fois, votre iPhone se connecte seul à chaque démarrage.", product: "Adaptateur CarPlay sans fil", price: "39,90 €",
    palette: { bg: "#eef4ff", ink: "#0b1b3f", accent: "#2563eb", soft: "#d6e4ff" }, font: "sans", layout: "split",
    highlights: ["Photos produit créées par l'IA", "Offres par lot (×2, ×3)", "Vrais avis acheteurs importés"],
    why: "Le câble à rebrancher à chaque trajet agace tout le monde, et la promesse « branché une fois, connecté à chaque démarrage » se comprend en une phrase.",
    checks: ["Liste les voitures compatibles : ce type d'adaptateur ne fonctionne qu'avec un CarPlay filaire d'origine.", "Teste le temps de connexion au démarrage et la qualité du son en appel avant de les décrire.", "CarPlay est une marque d'Apple : présente l'adaptateur comme compatible, sans reprendre le logo."],
    image: "/showcase/delie.jpg",
  },
  {
    slug: "macho", name: "Mâchô", category: "Gourmandise", language: "français",
    brief: "Chewing-gums aux saveurs originales, sans sucres ajoutés, en coffret découverte.",
    headline: "Du goût qui dure. Enfin.", sub: "Des saveurs introuvables en rayon, sans sucres ajoutés.", product: "Coffret découverte Mâchô", price: "14,90 €",
    palette: { bg: "#fff0f5", ink: "#3b0a1f", accent: "#ff4d8d", soft: "#ffd3e3" }, font: "serif", layout: "split",
    highlights: ["Photo produit créée par l'IA", "Lots de 3 et de 6 boîtes", "Livraison offerte dès 25 €"],
    why: "Un petit prix et un coffret de plusieurs saveurs donnent envie de commander pour goûter, puis de revenir pour ses parfums préférés.",
    checks: ["C'est une denrée alimentaire : ingrédients, allergènes et date de durabilité doivent apparaître en français.", "« Sans sucres ajoutés » est une mention encadrée : garde la fiche technique du fabricant qui la justifie.", "Les édulcorants imposent parfois des mentions obligatoires sur l'emballage : demande-les à ton fournisseur."],
    image: "/showcase/macho.jpg",
  },
  {
    slug: "kordo", name: "Kordo", category: "Tech", language: "français",
    brief: "Câble porte-clés 4 en 1 avec écran qui affiche la puissance de charge.",
    headline: "Votre câble, toujours accroché à vos clés.", sub: "Téléphone, tablette, ordinateur : un seul câble court.", product: "Câble porte-clés 4 en 1", price: "14,90 €",
    palette: { bg: "#fff5eb", ink: "#2a1405", accent: "#f97316", soft: "#ffdcbf" }, font: "sans", layout: "split",
    highlights: ["Packshot studio créé par l'IA", "Comparatif avec un câble classique", "Lot de 2 à prix réduit"],
    why: "On oublie toujours son câble au mauvais moment : accroché au trousseau, il est là quand la batterie lâche, et ça se montre en dix secondes de vidéo.",
    checks: ["Mesure la puissance réelle avec un testeur USB avant d'écrire un chiffre en watts.", "Précise les embouts présents (USB-C, Lightning…) et les appareils réellement chargés.", "Tords l'anneau et les jonctions plusieurs fois sur un échantillon : ce sont elles qui encaissent le plus."],
    image: "/showcase/kordo.jpg",
  },
  {
    slug: "pas-sur", name: "Pas Sûr", category: "Maroquinerie", language: "français",
    brief: "Sac cabas en cuir, sobre et solide, à porter tous les jours.",
    headline: "Le sac qu'on garde, saison après saison.", sub: "Cuir souple, grand format, échange gratuit sous 30 jours.", product: "Cabas en cuir", price: "89,00 €",
    palette: { bg: "#fff1f1", ink: "#3a0909", accent: "#dc2626", soft: "#ffd0d0" }, font: "serif", layout: "center",
    highlights: ["Photos en situation créées par l'IA", "Garantie et retours mis en avant", "Description courte et claire"],
    why: "Un sac du quotidien se garde des années : on l'achète pour sa matière et sa finition, ce qui permet un prix plus élevé et des photos sobres.",
    checks: ["Demande la nature exacte du cuir et écris-la telle quelle : en France, le mot « cuir » est réservé à la peau animale.", "Donne les dimensions et une photo portée à l'épaule pour qu'on imagine la taille.", "Écris noir sur blanc qui paie le retour dans l'échange sous 30 jours annoncé sur la page."],
    image: "/showcase/passur.jpg",
  },
  {
    slug: "silencio", name: "Silencio", category: "Gaming", language: "français",
    brief: "Casque gaming avec micro antibruit, pour jouer en équipe sur toutes les plateformes.",
    headline: "Le calme autour de toi. Ta voix pour l'équipe.", sub: "Écoute posée, voix nette, finition mate.", product: "Casque Silencio", price: "59,00 €",
    palette: { bg: "#f4efff", ink: "#1a0b3d", accent: "#7c3aed", soft: "#e2d5ff" }, font: "sans", layout: "split",
    highlights: ["Packshot sur fond blanc créé par l'IA", "Compatibilités par plateforme", "Vrais avis acheteurs importés"],
    why: "Les joueurs comparent beaucoup avant d'acheter : un tableau clair des plateformes compatibles rassure davantage qu'un slogan.",
    checks: ["Teste le micro sur PC, console et téléphone : selon le branchement (jack, USB, sans fil), tout change.", "Réserve le mot « antibruit » au micro si le casque n'a pas de réduction de bruit active.", "Note le poids et porte-le pendant une longue partie avant d'en vanter le confort."],
    image: "/showcase/silencio.jpg",
  },
  {
    slug: "pincee", name: "Pincée", category: "Cuisine", language: "français",
    brief: "Cuillère balance qui pèse levure, sel, épices ou café au dixième de gramme.",
    headline: "Le bon dosage, au dixième de gramme.", sub: "Pesez directement dans la cuillère, sans sortir la balance.", product: "Cuillère balance Pincée", price: "19,90 €",
    palette: { bg: "#fffbeb", ink: "#3a2604", accent: "#f59e0b", soft: "#fde68a" }, font: "serif", layout: "grid",
    highlights: ["Scène produit créée par l'IA", "Usages concrets en cuisine", "Lot cadeau de 2"],
    why: "Pain maison, café de spécialité ou pâtisserie demandent de petites doses précises : le besoin est concret et la pesée se filme très bien.",
    checks: ["Contrôle la précision avec un poids étalon avant de promettre le dixième de gramme.", "Indique la charge maximale, le type de pile et si la cuillère supporte l'eau ou non.", "Un ustensile au contact des aliments doit être conforme : demande l'attestation au fournisseur."],
    image: "/showcase/pincee.jpg",
  },
  {
    slug: "nido", name: "Nido", category: "Maison connectée", language: "français",
    brief: "Station de recharge sans fil 3 en 1 pour téléphone, montre et écouteurs.",
    headline: "Un seul nid pour tout recharger.", sub: "Téléphone, montre et écouteurs se rechargent ensemble, sans un câble qui traîne.", product: "Station de recharge Nido 3 en 1", price: "59,90 €",
    palette: { bg: "#fbf6ef", ink: "#2b1e16", accent: "#a85a24", soft: "#f1dfcb" }, font: "serif", layout: "split",
    highlights: ["Packshot studio créé par l'IA", "Style lifestyle chaleureux", "Bandeaux défilants aux styles variés"],
    why: "Une table de nuit encombrée de câbles parle à tous ceux qui ont téléphone, montre et écouteurs, et l'avant / après se filme en quelques secondes.",
    checks: ["Liste les modèles compatibles : la recharge des montres dépend souvent de la marque.", "Précise si l'adaptateur secteur est fourni et sa puissance, car il conditionne la vitesse de charge.", "C'est un appareil électrique : exige le marquage CE et une notice en français."],
    image: "/showcase/nido.jpg",
  },
  {
    slug: "maison-ouate", name: "Maison Ouate", category: "Maroquinerie", language: "français",
    brief: "Sac doux et bien pensé pour le travail, les courses et le week-end.",
    headline: "Tout emporter, l'épaule légère.", sub: "Un sac doux et bien pensé pour le travail, les courses et le week-end.", product: "Sac Ouate Quotidien", price: "49,90 €",
    palette: { bg: "#f7efe4", ink: "#3b2a1e", accent: "#c8553d", soft: "#f0d9c8" }, font: "serif", layout: "center",
    highlights: ["Packshot sur fond uni créé par l'IA", "Palette douce assortie au produit", "Textes courts et chaleureux"],
    why: "Un même sac sert au bureau, aux courses et le week-end : la page peut montrer ces trois usages l'un après l'autre.",
    checks: ["Remplace « doux » par la matière exacte et précise comment le laver.", "Montre ce qui tient dedans (ordinateur, gourde, courses) avec les dimensions intérieures.", "Charge les anses avec un poids réel sur un échantillon avant de parler d'usage quotidien."],
    image: "/showcase/ouate.jpg",
  },
  {
    slug: "velaro", name: "Vélaro", category: "Sport", language: "français",
    brief: "Vélo de triathlon aérodynamique, livré pré-monté, avec une aide au choix de la taille.",
    headline: "Passez enfin au vrai vélo de triathlon.", sub: "Aérodynamique, livré pré-monté, avec une aide au choix de taille.", product: "Vélo de triathlon Vélaro Aéro", price: "2 490 €",
    palette: { bg: "#0c0d10", ink: "#f2f0ea", accent: "#f2c230", soft: "#1c1e24" }, font: "sans", layout: "split",
    highlights: ["Style sport et tech, fond sombre", "Photos studio créées par l'IA", "Aide au choix de la taille"],
    why: "À ce prix, l'acheteur veut être guidé : l'aide au choix de la taille et la livraison pré-montée enlèvent deux freins importants.",
    checks: ["Un vélo vendu en France doit respecter des exigences de sécurité : demande les certificats au fabricant.", "Explique ce qui reste à monter à la réception, et avec quels outils.", "Calcule le coût d'un retour avec son carton : renvoyer un vélo coûte cher."],
    image: "/showcase/velaro.jpg",
  },
  {
    slug: "klinn", name: "Klinn", category: "Auto", language: "français",
    brief: "Aspirateur sans fil compact pour garder l'habitacle de la voiture propre.",
    headline: "Un habitacle impeccable, en un geste.", sub: "L'aspirateur sans fil compact, pensé pour rester à portée de main.", product: "Klinn Mini", price: "29,90 €",
    palette: { bg: "#fffaf5", ink: "#1c0f05", accent: "#f97316", soft: "#fde3cc" }, font: "sans", layout: "split",
    highlights: ["Créée à partir d'un lien produit", "Packshot studio créé par l'IA", "Ton direct, orienté usage"],
    why: "Miettes, sable et poils dans la voiture : le problème est quotidien, et l'avant / après d'un tapis aspiré parle à tout le monde.",
    checks: ["Mesure l'autonomie et le temps de charge toi-même plutôt que de recopier la fiche du fournisseur.", "Montre chaque embout fourni en action, surtout le suceur long entre les sièges.", "Pour un appareil électrique, vérifie le marquage CE, la notice en français et tes obligations de reprise des appareils usagés."],
    image: "/showcase/klinn.jpg",
  },
  {
    slug: "maison-brume", name: "Maison Brume", category: "Gourmandise", language: "français",
    brief: "Chewing-gum haute gamme aux saveurs fines, dans un étui élégant.",
    headline: "Le chewing-gum, version gourmet.", sub: "Des saveurs fines et durables, dans un étui qu'on aime sortir de sa poche.", product: "Coffret Découverte Brume", price: "24,90 €",
    palette: { bg: "#f7efe7", ink: "#2e1f1a", accent: "#8c3b2e", soft: "#ecd9cb" }, font: "serif", layout: "center",
    highlights: ["Style premium épuré", "Packshot sur fond chaud", "Coffret mis en valeur"],
    why: "Ici, on vend un petit plaisir chic : l'étui et la finesse des saveurs justifient un prix plus élevé que celui des paquets du commerce.",
    checks: ["Fais goûter chaque saveur à plusieurs personnes avant de choisir les mots pour la décrire.", "Comme toute confiserie, l'étiquette doit être en français, avec ingrédients et allergènes.", "Photographie l'étui ouvert sous plusieurs angles : c'est lui qui porte le prix."],
    image: "/showcase/brume.jpg",
  },
  {
    slug: "vortex", name: "Vortex Audio", category: "Gaming", language: "français",
    brief: "Casque gaming confortable et précis, avec un micro clair, à un prix juste.",
    headline: "Entends chaque pas avant qu'il n'arrive.", sub: "Un casque gaming confortable et précis, avec un micro clair.", product: "Casque gaming Vortex Pulse", price: "49,90 €",
    palette: { bg: "#0b0d12", ink: "#f2f2f2", accent: "#ff6a00", soft: "#1b1f27" }, font: "sans", layout: "split",
    highlights: ["Style sport et tech, fond sombre", "Photo studio créée par l'IA", "Accent orange vif"],
    why: "Un casque à prix juste vise ceux qui débutent ou changent de matériel : confort et micro clair comptent plus que les effets lumineux.",
    checks: ["Indique la connectique (jack 3,5 mm ou USB) et les plateformes sur lesquelles tu l'as essayé.", "Enregistre un court extrait du micro pour juger sa clarté avant de l'écrire.", "Demande au fournisseur si des coussinets de rechange existent."],
    image: "/showcase/vortex.jpg",
  },
];

// Accueil : 8 boutiques dans la grille « Exemples », 4 autres (une par style) dans le cœur / croix.
// Accueil : 8 boutiques en 2 lignes de 4, couleurs chaudes et froides alternées.
export const GRID_SLUGS = ["delie", "pas-sur", "pincee", "velaro", "silencio", "maison-ouate", "kordo", "macho"];

// Couleur du fond de la carte (vitrine, cœur / croix) quand elle diffère de la couleur de la marque,
// pour varier : sinon presque toutes les cartes seraient orange ou marron.
const CARD: Record<string, string> = { pincee: "#0d9488", kordo: "#0891b2", klinn: "#4f46e5", vortex: "#0284c7", nido: "#d97706" };
export const cardColor = (s: ShowcaseStore) => CARD[s.slug] ?? s.palette.accent;
