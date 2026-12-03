export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: "Guide" | "Conversion" | "Shopify" | "Marque";
  date: string;
  readingMinutes: number;
  updated?: string; // dernière mise à jour importante (affichée et donnée à Google)
  links?: { href: string; label: string }[]; // pages proches à lire ensuite (maillage interne)
  sections: { heading?: string; paragraphs: string[]; list?: string[] }[];
};

// Questions fréquentes d'un article : chaque paragraphe de la section « Questions fréquentes… » est écrit
// « La question ? La réponse. » ; on les découpe pour les données structurées (FAQ) lues par Google.
export function postFaq(post: BlogPost): { q: string; a: string }[] {
  const sec = post.sections.find((x) => /^questions fréquentes/i.test(x.heading ?? ""));
  if (!sec) return [];
  return sec.paragraphs.map((p) => {
    const i = p.indexOf("? ");
    return i > 0 ? { q: p.slice(0, i + 1).trim(), a: p.slice(i + 2).trim() } : null;
  }).filter((x): x is { q: string; a: string } => !!x && x.a.length > 0);
}

export const POSTS: BlogPost[] = [
  {
    slug: "passer-de-wix-a-shopify",
    title: "Passer de Wix à Shopify : comment déplacer sa boutique sans rien perdre",
    excerpt: "Tu veux passer de Wix à Shopify ? Voici les étapes concrètes pour déplacer tes produits, tes pages, ton nom de domaine et ton référencement, sans perdre tes clients ni tes visites Google.",
    category: "Shopify",
    date: "2026-11-29",
    readingMinutes: 8,
    sections: [
      { paragraphs: [
        "Passer de Wix à Shopify se fait en quelques étapes : tu prépares la nouvelle boutique Shopify, tu y déplaces tes produits et tes pages, tu mets en place des redirections pour garder ton référencement, puis tu bascules ton nom de domaine. Le tout peut se faire sans fermer ta boutique actuelle, en gardant Wix en ligne jusqu'au dernier moment.",
        "Ce guide ne refait pas le match Shopify contre Wix (on a une page dédiée pour ça). Il part du principe que ta décision est prise, et il te montre comment déménager proprement, dans le bon ordre, sans perdre tes produits, tes clients ni tes visites Google.",
      ] },
      { heading: "Pourquoi passer de Wix à Shopify ?", paragraphs: [
        "Beaucoup de vendeurs commencent sur Wix parce que c'est simple pour créer un site, puis passent à Shopify quand la vente devient le cœur de leur activité : plus d'applications pour le e-commerce, des outils pensés pour les commandes, le dropshipping et les canaux de vente. Ce n'est pas obligatoire : si ta boutique Wix te convient et vend bien, rien ne t'oblige à déménager. Déménage pour un vrai besoin, pas par effet de mode.",
      ] },
      { heading: "Ce qu'il faut préparer avant de commencer", paragraphs: [
        "Avant de toucher à quoi que ce soit, fais l'inventaire de ce que tu as. C'est ce qui évite les oublis le jour de la bascule.",
      ], list: [
        "La liste de tes produits, avec leurs variantes, prix, photos et descriptions.",
        "La liste de tes pages : accueil, à propos, livraison, retours, contact, pages légales, articles de blog.",
        "La liste des adresses (URL) de tes pages les plus visitées et les mieux placées sur Google, que tu retrouves dans Google Search Console.",
        "Tes clients et tes commandes passées, si tu as besoin de les garder.",
        "Les réglages de ton nom de domaine : où il a été acheté et qui le gère.",
      ] },
      { heading: "Étape 1 : créer et préparer la boutique Shopify", paragraphs: [
        "Crée ton compte Shopify (les formules et tarifs sont sur le site officiel) et laisse la boutique protégée par mot de passe pendant la préparation. Choisis un thème simple, règle tes couleurs, ta police et ton logo, puis configure les paiements et la livraison. Tant que le mot de passe est actif, tes clients continuent d'acheter sur Wix sans rien voir.",
      ] },
      { heading: "Étape 2 : déplacer tes produits de Wix vers Shopify", paragraphs: [
        "Pour quelques produits, le plus sûr est souvent de les recréer à la main dans Shopify : tu en profites pour améliorer les photos et réécrire les descriptions. Pour un catalogue plus grand, passe par un fichier CSV : regarde dans ton tableau de bord Wix si ta formule permet d'exporter tes produits, puis adapte le fichier au modèle CSV que propose Shopify dans la partie Produits avant de l'importer. Des applications de migration existent aussi sur l'App Store Shopify ; lis bien ce qu'elles importent avant de les utiliser.",
        "Après l'import, vérifie chaque produit : variantes, prix, photos, poids pour la livraison et stock. Une erreur de prix copiée sur tout le catalogue se repère vite en relisant quelques fiches au hasard.",
      ] },
      { heading: "Étape 3 : recréer tes pages et ton contenu", paragraphs: [
        "Les pages ne se copient pas automatiquement d'une plateforme à l'autre. Recrée-les dans Shopify : page d'accueil, à propos, FAQ, livraison, retours, contact, conditions de vente, mentions légales et confidentialité. Si tu as un blog sur Wix, recrée aussi tes articles les plus utiles dans le blog de Shopify. C'est l'occasion de mettre à jour ce qui a vieilli.",
      ] },
      { heading: "Étape 4 : garder ton référencement Google avec les redirections", paragraphs: [
        "C'est l'étape la plus importante pour ne pas perdre tes visites. Les adresses de tes pages vont changer, par exemple tes fiches produit passeront à une adresse en /products/ sur Shopify. Sans redirection, les liens de Google mèneraient vers des pages introuvables.",
        "Dans Shopify, la partie Navigation permet de créer des redirections d'URL : pour chaque ancienne adresse importante, indique la nouvelle page correspondante. Commence par les pages qui reçoivent le plus de visites d'après Search Console. Ensuite, quand la boutique est en ligne, envoie le nouveau sitemap à Google Search Console.",
      ] },
      { heading: "Étape 5 : basculer ton nom de domaine", paragraphs: [
        "Quand tout est prêt, connecte ton nom de domaine à Shopify. Si tu l'as acheté chez un bureau d'enregistrement, tu modifies ses réglages DNS en suivant les instructions de Shopify. Si tu l'as acheté via Wix, tu peux soit le connecter à Shopify, soit le transférer ; renseigne-toi sur la procédure dans l'aide de Wix et de Shopify avant de lancer quoi que ce soit.",
        "Choisis un moment calme pour la bascule, pas la veille d'une grosse période de ventes. Les changements de nom de domaine peuvent mettre un peu de temps à s'appliquer partout.",
      ] },
      { heading: "Étape 6 : tester puis ouvrir", paragraphs: [
        "Avant de retirer le mot de passe de Shopify, passe une commande test complète, vérifie les e-mails de confirmation, ouvre la boutique sur téléphone et teste quelques anciennes adresses pour voir si les redirections fonctionnent. Ensuite seulement, retire le mot de passe et préviens tes clients du changement.",
      ] },
      { heading: "Les erreurs à éviter pendant la migration", paragraphs: [
        "Un déménagement mal préparé peut faire perdre des ventes pendant plusieurs semaines.",
      ], list: [
        "Fermer la boutique Wix avant que Shopify soit prêt et testé.",
        "Oublier les redirections des pages les mieux placées sur Google.",
        "Importer les produits sans vérifier les prix et les variantes.",
        "Basculer le nom de domaine en pleine période de forte vente.",
        "Résilier Wix trop tôt, avant d'avoir récupéré tout ce dont tu as besoin.",
      ] },
      { heading: "Et mes clients et anciennes commandes ?", paragraphs: [
        "Tes clients peuvent souvent être exportés puis importés en fichier CSV, mais leurs mots de passe ne suivent pas : ils devront recréer un mot de passe sur la nouvelle boutique. Garde un export de tes anciennes commandes pour ta comptabilité. Pour l'envoi d'e-mails à ta liste, vérifie que tu respectes leur consentement, comme expliqué sur le site de la CNIL.",
      ] },
      { heading: "La checklist du jour de la bascule", paragraphs: [
        "Garde cette liste sous les yeux le jour où tu changes le nom de domaine. Elle tient en une heure si tout a été préparé avant.",
      ], list: [
        "Vérifier une dernière fois les prix et les stocks de chaque produit.",
        "Connecter le nom de domaine à Shopify et le définir comme domaine principal.",
        "Tester trois ou quatre anciennes adresses importantes : elles doivent arriver sur la bonne page.",
        "Retirer le mot de passe de la boutique Shopify.",
        "Passer une vraie commande test et l'annuler ensuite.",
        "Envoyer le sitemap de Shopify dans Google Search Console.",
        "Prévenir tes clients et mettre à jour les liens de tes réseaux sociaux.",
      ] },
      { heading: "Faut-il garder Wix quelques jours après ?", paragraphs: [
        "Oui, c'est prudent : garde ton abonnement Wix actif quelques jours ou quelques semaines après la bascule, le temps de vérifier que tout fonctionne et que tu as bien récupéré tes données (produits, clients, commandes, textes et images).",
        "Pendant cette période, surveille dans Search Console les pages signalées comme introuvables : chacune mérite une redirection supplémentaire vers la page la plus proche.",
      ] },
      { heading: "Repartir sur une boutique Shopify plus vite avec Vigenia", paragraphs: [
        "Si ta boutique Wix est petite ou vieillissante, une autre option est de repartir d'une boutique neuve plutôt que de tout recopier. Sur vigenia.com, tu colles le lien de ton produit et Vigenia crée l'aperçu complet d'une boutique Shopify : textes, pages, design et photos. L'aperçu est gratuit ; tu compares avec ta boutique actuelle avant de décider, puis tu l'installes sur ton compte Shopify. Tu peux aussi passer par le quiz sur vigenia.com/quiz.",
      ] },
      { heading: "Questions fréquentes", paragraphs: [
        "Combien de temps prend une migration de Wix à Shopify ? Pour une petite boutique, quelques jours de préparation suffisent souvent ; un gros catalogue ou beaucoup de pages demandent plus de temps.",
        "Vais-je perdre mon référencement Google ? Le risque existe pendant la transition, mais des redirections bien faites et un sitemap envoyé à Search Console limitent fortement la perte.",
        "Peut-on garder le même nom de domaine ? Oui, tu le connectes ou le transfères vers Shopify ; c'est même conseillé pour que tes clients te retrouvent.",
        "Faut-il tout faire en un jour ? Non : prépare Shopify tranquillement derrière son mot de passe, et ne bascule qu'à la fin.",
      ] },
    ],
  },
  {
    slug: "gerer-boutique-shopify-telephone",
    title: "Gérer sa boutique Shopify depuis son téléphone : la routine simple de chaque jour",
    excerpt: "Tu peux gérer ta boutique Shopify depuis ton téléphone : commandes, messages, produits et statistiques. Voici une routine courte, étape par étape, pour ne rien oublier et garder du temps pour vendre.",
    category: "Shopify",
    date: "2026-11-29",
    readingMinutes: 7,
    sections: [
      { paragraphs: [
        "Oui, tu peux gérer ta boutique Shopify depuis ton téléphone, et pour beaucoup de petits vendeurs c'est même là que tout se passe. L'application mobile Shopify permet de suivre les commandes, répondre aux clients, modifier un produit ou regarder tes ventes du jour. Le plus dur n'est pas de savoir où cliquer : c'est d'avoir une routine qui ne laisse rien passer. Ce guide te donne une routine simple, en quelques blocs, que tu peux faire entre deux cours, dans les transports ou le soir.",
        "Si tu cherches seulement comment installer et découvrir l'application, commence par notre question dédiée à l'application mobile Shopify. Ici, on parle d'organisation : quoi faire chaque jour, chaque semaine, et comment éviter les erreurs qu'on fait sur un petit écran.",
      ] },
      { heading: "Peut-on vraiment gérer une boutique Shopify uniquement sur téléphone ?", paragraphs: [
        "Pour le quotidien, oui : traiter les commandes, répondre aux messages, ajouter une photo, changer un prix ou créer un code promo se fait très bien sur mobile. Pour les gros chantiers, un ordinateur reste plus confortable : changer de thème, réorganiser la page d'accueil, importer beaucoup de produits ou lire des rapports détaillés.",
        "La bonne méthode : le téléphone pour le suivi de tous les jours, et une session sur ordinateur de temps en temps pour les changements importants. Si tu n'as pas d'ordinateur, c'est faisable aussi, il faudra juste plus de patience sur les réglages du thème.",
      ] },
      { heading: "Les réglages à faire une fois pour toutes", paragraphs: [
        "Avant de parler de routine, prends cinq minutes pour régler ton téléphone. Ces réglages évitent d'oublier une commande ou un message.",
      ], list: [
        "Active les notifications des nouvelles commandes, mais pas forcément toutes les autres : trop de notifications, et tu finis par les ignorer.",
        "Installe une application de messagerie client (comme la messagerie de Shopify) pour recevoir les questions des visiteurs au même endroit.",
        "Ajoute l'accès à ton fournisseur ou à ton application de dropshipping sur ton téléphone, si elle a une version mobile.",
        "Enregistre dans tes notes 5 réponses toutes faites : délai de livraison, suivi de colis, retour, taille, paiement.",
        "Mets ta boutique en favori dans ton navigateur pour la voir comme un client.",
      ] },
      { heading: "La routine du matin (10 minutes)", paragraphs: [
        "Le matin, l'objectif est simple : que chaque commande et chaque message de la nuit soient traités.",
      ], list: [
        "Ouvre les commandes non traitées et vérifie l'adresse de chaque client.",
        "En dropshipping, passe ou vérifie la commande chez le fournisseur.",
        "Réponds aux messages reçus, en commençant par les questions avant achat : ce sont des ventes possibles.",
        "Regarde les paniers abandonnés de la veille ; si la relance automatique est activée, vérifie qu'elle est bien partie.",
        "Note en une ligne ce qui pose question (un client inquiet, un produit en rupture).",
      ] },
      { heading: "Dans la journée : répondre vite sans y passer sa vie", paragraphs: [
        "Un client qui pose une question attend une réponse rapide. Sur téléphone, tu peux répondre en une minute avec tes réponses toutes faites, en les personnalisant avec son prénom et le détail de sa question.",
        "Évite en revanche de modifier ta boutique toutes les heures. Changer un prix ou une photo plusieurs fois par jour rend tes résultats impossibles à lire. Note tes idées, et fais les changements à un moment précis de la semaine.",
      ] },
      { heading: "La routine du soir (10 minutes)", paragraphs: [
        "Le soir, c'est le moment de regarder ce qui s'est passé et de préparer le lendemain.",
      ], list: [
        "Regarde les ventes et les visites du jour dans les statistiques de l'application.",
        "Vérifie les numéros de suivi des commandes expédiées et envoie-les aux clients si ce n'est pas automatique.",
        "Publie ta vidéo du jour sur ton réseau principal, avec le lien de ta boutique.",
        "Réponds aux derniers messages.",
        "Prépare l'idée de la vidéo de demain.",
      ] },
      { heading: "Ce qu'il vaut mieux faire une fois par semaine", paragraphs: [
        "Certaines tâches n'ont pas besoin d'être quotidiennes. Regroupe-les sur un créneau d'une heure par semaine, idéalement sur un écran plus grand si tu peux.",
      ], list: [
        "Analyser les chiffres de la semaine : visites, taux de conversion, panier moyen, sources de trafic.",
        "Changer une seule chose sur la fiche produit (photo, titre ou offre) pour voir l'effet la semaine suivante.",
        "Vérifier le stock ou la disponibilité chez le fournisseur.",
        "Relire tes pages livraison et retours si quelque chose a changé.",
        "Préparer les vidéos de la semaine suivante.",
      ] },
      { heading: "Comment modifier un produit Shopify sur téléphone ?", paragraphs: [
        "Dans l'application, ouvre Produits, choisis le produit, puis modifie le titre, la description, le prix ou les photos. Pour ajouter une photo, tu peux la prendre directement avec l'appareil photo du téléphone : pratique pour montrer un détail ou une nouvelle couleur. Enregistre, puis ouvre la fiche dans ton navigateur pour vérifier le rendu comme un client.",
      ] },
      { heading: "Les erreurs fréquentes sur petit écran", paragraphs: [
        "Le téléphone rend tout plus rapide, mais aussi plus facile de se tromper.",
      ], list: [
        "Modifier le mauvais produit ou la mauvaise variante : relis toujours le nom avant d'enregistrer.",
        "Oublier de vérifier le rendu : une description qui semble courte sur l'application peut être un gros bloc de texte sur la page.",
        "Répondre trop vite et promettre un délai que le fournisseur ne peut pas tenir.",
        "Laisser les notifications envahir ta journée : fixe-toi des moments pour répondre.",
      ] },
      { heading: "Faire ses vidéos produit avec le même téléphone", paragraphs: [
        "Ton téléphone sert aussi à faire venir des visiteurs. Une vidéo courte qui montre le produit en action, filmée près d'une fenêtre pour avoir une belle lumière, suffit souvent. Garde les premières secondes pour montrer le problème que le produit règle, puis le résultat. Ajoute des sous-titres : beaucoup de gens regardent sans le son.",
      ] },
      { heading: "Gérer les commandes en dropshipping depuis son téléphone", paragraphs: [
        "En dropshipping, chaque commande de ta boutique doit être passée chez le fournisseur. Sur téléphone, garde une méthode fixe : tu ouvres la commande dans Shopify, tu copies l'adresse du client, tu passes la commande chez le fournisseur, puis tu notes le numéro de commande du fournisseur dans les notes de la commande Shopify. Ce petit numéro te fera gagner beaucoup de temps le jour où un client demande où est son colis.",
        "Si tu utilises une application qui relie ta boutique au fournisseur, vérifie quand même chaque jour que les commandes sont bien parties : une carte refusée ou un produit en rupture peut bloquer l'envoi sans que tu le remarques.",
      ] },
      { heading: "Sécuriser son compte Shopify sur téléphone", paragraphs: [
        "Ton téléphone contient l'accès à ta boutique, à tes ventes et parfois à tes paiements. Active la validation en deux étapes sur ton compte Shopify, verrouille ton téléphone avec un code et ne partage jamais tes identifiants. Si quelqu'un t'aide, ajoute-le comme collaborateur avec ses propres accès plutôt que de lui donner ton mot de passe.",
        "Méfie-toi aussi des faux messages qui imitent Shopify pour te faire entrer ton mot de passe : en cas de doute, ouvre toi-même l'application plutôt que de cliquer sur un lien reçu.",
      ] },
      { heading: "Créer et préparer sa boutique sans ordinateur avec Vigenia", paragraphs: [
        "Si tu n'as pas encore de boutique, tu peux aussi la préparer depuis ton téléphone : sur vigenia.com, colle le lien de ton produit ou réponds au quiz, et Vigenia crée l'aperçu complet de ta boutique Shopify (textes, design, photos) en quelques minutes. L'aperçu est gratuit : tu vois le résultat avant de décider, puis tu l'installes sur ton compte Shopify. Tu peux commencer par le quiz sur vigenia.com/quiz.",
      ] },
      { heading: "Questions fréquentes", paragraphs: [
        "L'application Shopify est-elle gratuite ? L'application se télécharge gratuitement ; elle sert à gérer ta boutique, qui a son propre abonnement Shopify (tarifs sur le site officiel).",
        "Peut-on changer de thème depuis son téléphone ? C'est possible mais peu confortable ; mieux vaut le faire sur un ordinateur ou une tablette quand tu peux.",
        "Comment être prévenu de chaque commande ? Active les notifications de commande dans l'application et sur ton téléphone.",
        "Combien de temps par jour faut-il pour gérer une petite boutique ? Avec une routine comme celle-ci, une vingtaine de minutes de gestion suffit souvent ; le reste du temps sert à créer du contenu pour attirer des clients.",
      ] },
    ],
  },
  {
    slug: "relancer-paniers-abandonnes",
    title: "Paniers abandonnés : relancer ses clients par e-mail (avec exemples)",
    excerpt: "Comment relancer un panier abandonné par e-mail sur ta boutique en ligne : quand envoyer les relances, quoi écrire, faut-il offrir une réduction, et comment réduire les abandons avant même qu'ils arrivent.",
    category: "Conversion",
    date: "2026-11-28",
    readingMinutes: 7,
    sections: [
      { paragraphs: [
        "Un panier abandonné, c'est un visiteur qui a ajouté un produit à son panier, parfois même commencé à payer, puis qui est parti sans acheter. Relancer un panier abandonné par e-mail est l'une des actions les plus simples pour récupérer des ventes : la personne a déjà montré de l'intérêt, il faut juste l'aider à finir.",
        "Dans ce guide, tu vas voir pourquoi les gens abandonnent leur panier, quand et comment les relancer, des exemples d'e-mails à adapter, et comment réduire les abandons à la source.",
      ] },
      { heading: "Pourquoi les clients abandonnent leur panier ?", paragraphs: [
        "Les raisons sont souvent les mêmes. Le plus souvent, ce n'est pas un refus du produit, mais un doute ou un obstacle au moment de payer.",
      ], list: ["Des frais de livraison découverts au dernier moment", "Un délai de livraison trop long ou pas clair", "Un doute sur la boutique (pas de contact, pas d'avis, site peu clair)", "Un moyen de paiement préféré absent", "Une distraction : le client voulait juste réfléchir ou comparer", "Un paiement trop long sur téléphone"] },
      { heading: "Quand envoyer un e-mail de panier abandonné ?", paragraphs: [
        "Un bon rythme pour débuter : un premier e-mail quelques heures après l'abandon, quand le produit est encore en tête, puis éventuellement un deuxième le lendemain ou le surlendemain. Au-delà de deux ou trois e-mails, tu risques d'agacer plus que de convaincre.",
        "Sur Shopify, les relances de paniers abandonnés s'activent dans les paramètres des notifications et du checkout. Tu peux régler le délai d'envoi et personnaliser le texte.",
      ] },
      { heading: "Que mettre dans un e-mail de relance ?", paragraphs: [
        "Un bon e-mail de relance est court et rassurant. Il rappelle le produit, répond aux doutes les plus fréquents et donne un lien direct vers le panier.",
      ], list: ["Un objet simple et personnel (« Tu as oublié quelque chose ? »)", "Une photo et le nom du produit", "Une phrase qui rassure : livraison, retours, paiement sécurisé", "Un bouton qui ramène directement au panier", "Une façon de te contacter si la personne a une question"] },
      { heading: "Exemple d'e-mail de panier abandonné", paragraphs: [
        "Voici un exemple à adapter à ta boutique et à ton ton :",
        "Objet : Ton panier t'attend 🙂 — « Salut ! Tu as laissé [nom du produit] dans ton panier. Pas de souci, on l'a gardé pour toi. Pour rappel : livraison suivie en [délai réel], retours possibles selon nos conditions, paiement sécurisé. Une question avant de commander ? Réponds simplement à cet e-mail. [Bouton : Reprendre ma commande] »",
        "Le deuxième e-mail peut répondre à une question fréquente (taille, entretien, délai) ou montrer le produit utilisé, avec de vrais avis s'il y en a.",
      ] },
      { heading: "Faut-il offrir une réduction dans la relance ?", paragraphs: [
        "Pas forcément dans le premier e-mail : beaucoup de clients reviennent juste parce qu'on les a rassurés. Une petite réduction ou la livraison offerte peut être utile dans le deuxième e-mail, mais vérifie toujours ta marge. Attention aussi à ne pas habituer tes clients à abandonner leur panier pour obtenir une remise.",
        "La réduction doit être réelle et ses conditions claires (durée, produits concernés).",
      ] },
      { heading: "Comment réduire les paniers abandonnés avant même de relancer ?", paragraphs: [
        "La meilleure relance, c'est celle dont tu n'as pas besoin. Quelques changements réduisent les abandons :",
      ], list: ["Affiche les frais et le délai de livraison dès la fiche produit", "Propose plusieurs moyens de paiement (carte, Apple Pay, PayPal…)", "Rends le paiement rapide sur téléphone", "Ajoute une FAQ et un contact visibles", "Montre de vrais avis quand tu en as", "Teste toi-même tout le parcours d'achat"] },
      { heading: "Les règles à respecter", paragraphs: [
        "Les e-mails de panier abandonné sont liés à une commande commencée, mais ils restent des e-mails commerciaux : respecte les règles de consentement et de désinscription, et explique dans ta politique de confidentialité comment tu utilises les e-mails. Les explications sont sur le site de la CNIL.",
      ] },
      { heading: "Comment Vigenia peut t'aider", paragraphs: [
        "Une boutique claire et rassurante réduit déjà les abandons. Avec Vigenia, l'IA crée l'aperçu complet de ta boutique Shopify : fiche produit qui répond aux questions, FAQ, pages livraison et contact. Tu le vois gratuitement sur vigenia.com, puis tu actives les relances dans Shopify.",
      ] },
      { heading: "Questions fréquentes sur les paniers abandonnés", paragraphs: [
        "Combien d'e-mails de relance envoyer ? Deux, parfois trois, suffisent. Plus, c'est souvent trop.",
        "Peut-on relancer par SMS ? Certaines applications le permettent, mais il faut le consentement du client et respecter les règles des messages commerciaux.",
        "Pourquoi mes relances ne marchent pas ? Souvent parce que le problème vient de la boutique elle-même : frais cachés, délai flou, manque de confiance. Corrige d'abord ces points.",
        "La relance est-elle automatique sur Shopify ? Oui, une fois activée dans les paramètres, Shopify envoie l'e-mail tout seul aux clients qui ont laissé leur e-mail au paiement.",
      ] },
    ],
  },
  {
    slug: "vendre-sur-instagram-boutique",
    title: "Vendre sur Instagram : faire connaître sa boutique en ligne pas à pas",
    excerpt: "Comment vendre sur Instagram avec ta boutique en ligne : préparer ton compte, quoi publier en Reels et en stories, comment amener les gens vers ta boutique et les erreurs à éviter quand on débute.",
    category: "Conversion",
    date: "2026-11-28",
    readingMinutes: 7,
    sections: [
      { paragraphs: [
        "Vendre sur Instagram, c'est surtout donner envie : les gens n'y vont pas pour acheter, ils y vont pour regarder. Ton rôle est de montrer ton produit dans la vraie vie, de façon assez intéressante pour qu'on ait envie d'en savoir plus, puis de rendre le passage vers ta boutique en ligne le plus simple possible.",
        "Dans ce guide, tu vas voir comment préparer ton compte, quoi publier, comment utiliser les Reels et les stories, comment amener les visiteurs vers ta boutique et les erreurs qui font perdre du temps.",
      ] },
      { heading: "Comment préparer son compte Instagram pour vendre ?", paragraphs: [
        "Avant de publier, prépare un compte clair. Un visiteur doit comprendre en trois secondes ce que tu vends et pour qui.",
      ], list: ["Passe en compte professionnel (gratuit) pour avoir les statistiques", "Un nom de compte proche du nom de ta boutique", "Une photo de profil simple : ton logo ou ton produit", "Une bio en une phrase : ce que tu vends, pour qui, et ce qui te rend différent", "Le lien de ta boutique dans la bio", "Quelques stories à la une : livraison, avis réels, questions fréquentes"] },
      { heading: "Quoi publier sur Instagram pour vendre ses produits ?", paragraphs: [
        "Le plus efficace pour une jeune boutique, ce sont les Reels : des vidéos courtes qui montrent le produit en action. Ils peuvent être vus par des personnes qui ne te suivent pas encore, ce qui est idéal pour se faire connaître.",
        "Voici des idées de contenus qui marchent bien pour une boutique : le produit qui règle un problème (avant, après), le déballage d'une commande, un tutoriel rapide, trois façons d'utiliser le produit, les coulisses de la préparation des colis, ou la réponse en vidéo à une question reçue en commentaire.",
      ] },
      { heading: "Comment faire un bon Reel pour sa boutique ?", paragraphs: [
        "Un bon Reel accroche dès la première seconde. Commence par le résultat ou le problème, pas par ton logo. Montre ensuite le produit en gros plan, avec un texte court à l'écran pour ceux qui regardent sans le son, et termine en disant où le trouver.",
      ], list: ["Filme en vertical, à la lumière du jour", "Première seconde : le problème ou le résultat", "Gros plans sur le produit utilisé", "Texte court à l'écran", "Fin : « lien dans la bio »", "Une musique autorisée pour un usage professionnel"] },
      { heading: "Comment utiliser les stories pour vendre ?", paragraphs: [
        "Les stories sont vues surtout par tes abonnés : elles servent à créer de la confiance et à répondre aux doutes. Utilise les sondages et les questions pour savoir ce que ton public pense, montre les commandes que tu prépares, et ajoute un lien vers ton produit quand c'est pertinent. Range les meilleures dans les stories à la une pour que les nouveaux visiteurs les voient.",
      ] },
      { heading: "Comment amener les gens d'Instagram vers sa boutique ?", paragraphs: [
        "Le passage d'Instagram à la boutique doit être simple. Le lien de la bio doit mener directement à la bonne page, pas à une page d'accueil confuse. Avec un compte professionnel, tu peux aussi relier ton catalogue de produits pour identifier tes produits dans tes publications, quand cette fonction est disponible pour ton compte.",
        "Et surtout : réponds vite aux messages privés. Beaucoup de ventes commencent par une simple question (« vous livrez en Belgique ? »). Une réponse rapide et sympa peut faire la différence.",
      ] },
      { heading: "À quelle fréquence publier ?", paragraphs: [
        "Il vaut mieux publier régulièrement et longtemps que beaucoup pendant une semaine puis plus rien. Fixe-toi un rythme que tu peux tenir, par exemple trois Reels par semaine et quelques stories par jour, et regarde tes statistiques chaque semaine pour garder ce qui marche.",
      ] },
      { heading: "Les erreurs à éviter sur Instagram", paragraphs: [
      ], list: ["Publier seulement des photos de catalogue sans montrer le produit utilisé", "Acheter des abonnés : ils n'achètent jamais et faussent tes statistiques", "Inventer des avis ou des chiffres : c'est interdit et ça se voit", "Envoyer des messages en masse à des inconnus", "Changer de style à chaque publication", "Oublier de mettre à jour le lien de la bio"] },
      { heading: "Comment Vigenia peut t'aider", paragraphs: [
        "Pour vendre sur Instagram, il faut d'abord une boutique prête à recevoir les visiteurs. Avec Vigenia, tu décris ton produit ou tu colles un lien, et l'IA crée l'aperçu complet de ta boutique Shopify en quelques minutes : nom, design, textes, photos et fiche produit. L'aperçu est gratuit, sans carte bancaire. Tu peux ensuite te concentrer sur tes Reels.",
      ] },
      { heading: "Questions fréquentes sur la vente sur Instagram", paragraphs: [
        "Faut-il beaucoup d'abonnés pour vendre sur Instagram ? Non. Un petit compte avec des abonnés intéressés par ton univers vend mieux qu'un gros compte qui te suit par hasard.",
        "Faut-il payer de la publicité sur Instagram ? Pas au début. Commence par des Reels gratuits ; la publicité devient utile quand tu sais quelles vidéos marchent et que ta marge le permet.",
        "Instagram ou TikTok pour vendre ? Les deux marchent. Beaucoup publient la même vidéo sur les deux et regardent où elle fonctionne le mieux.",
        "Combien de temps avant les premières ventes ? Il n'y a pas de délai garanti : ça dépend du produit, de tes vidéos et de ta régularité.",
      ] },
    ],
  },
  {
    slug: "choisir-niche-ecommerce",
    title: "Choisir sa niche en e-commerce : la méthode simple pour débutant (avec exemples)",
    excerpt: "Comment choisir sa niche en e-commerce ? Une niche = un public précis + un problème précis. La méthode en 5 étapes, une grille pour comparer tes idées, des exemples de niches, les signes qu'une niche peut vendre et les erreurs à éviter.",
    category: "Guide",
    date: "2026-11-28",
    readingMinutes: 9,
    updated: "2026-12-02",
    links: [
      { href: "/idees-produits", label: "72 idées de produits classées en 12 univers" },
      { href: "/blog/quoi-vendre-en-ligne", label: "Quoi vendre en ligne quand on débute ?" },
      { href: "/blog/boutique-de-marque-vs-generaliste", label: "Boutique de marque ou généraliste ?" },
      { href: "/blog/trouver-produit-gagnant-dropshipping", label: "Trouver un produit gagnant en dropshipping" },
      { href: "/quiz", label: "Le quiz Vigenia : des niches selon ton profil" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : pour choisir ta niche, pars d'un public précis que tu comprends, trouve un problème concret qu'il a, vérifie que des gens achètent déjà pour le régler, puis calcule si tu peux le faire avec une vraie marge. Une niche ne se choisit pas parfaitement sur le papier : elle se valide en la testant.",
        "Choisir sa niche en e-commerce, c'est décider à qui tu vends et quel problème tu règles. C'est souvent l'étape qui bloque le plus les débutants : trop de choix, peur de se tromper, envie de tout vendre. Bonne nouvelle : il existe une méthode simple pour choisir une niche, la tester rapidement et changer si elle ne marche pas.",
        "Dans ce guide, tu vas voir ce qu'est vraiment une niche, comment en trouver une qui te correspond, comment vérifier qu'il y a des acheteurs, et les erreurs qui font perdre du temps.",
      ] },
      { heading: "C'est quoi une niche en e-commerce ?", paragraphs: [
        "Une niche, c'est un public précis avec un besoin précis. « La maison », c'est trop large. « Les personnes qui vivent dans un petit appartement et manquent de rangement », c'est une niche. Plus ton public est clair, plus il est facile d'écrire tes textes, de choisir tes photos et de faire des vidéos qui lui parlent.",
        "Une boutique de niche paraît aussi plus sérieuse qu'une boutique qui vend de tout : le visiteur comprend tout de suite que la boutique est faite pour lui.",
      ] },
      { heading: "Pourquoi choisir une niche plutôt qu'une boutique généraliste ?", paragraphs: [
        "Une boutique généraliste permet de tester beaucoup de produits, mais elle inspire souvent moins confiance et elle est difficile à faire connaître : à qui parles-tu dans tes vidéos ? Une boutique de niche, elle, a une identité claire. Elle peut proposer des produits complémentaires, ce qui fait monter le panier moyen, et fidéliser ses clients.",
      ], list: ["Des textes et des visuels qui parlent à un public précis", "Des vidéos plus faciles à imaginer", "Des produits complémentaires logiques", "Une marque plus facile à retenir"] },
      { heading: "Comment choisir sa niche : la méthode en 5 étapes", paragraphs: [
        "Voici une méthode que tu peux suivre en une soirée, avec une feuille et ton téléphone.",
      ], list: ["1. Liste ce que tu connais : tes passions, ton quotidien, les problèmes de ton entourage (animaux, sport, bébé, cuisine, voyage, gaming…)", "2. Pour chaque idée, écris le public précis et son problème (ex. « propriétaires de chats en appartement qui s'ennuient »)", "3. Cherche 3 produits qui règlent ce problème et qui se montrent bien en vidéo", "4. Vérifie la demande : vidéos récentes avec beaucoup de commentaires, recherches Google, produits déjà vendus par d'autres", "5. Calcule la marge possible sur ton produit principal, avec tous les frais"] },
      { heading: "Comment savoir si une niche est rentable ?", paragraphs: [
        "Personne ne peut te le garantir à l'avance, mais quelques signes aident. Si d'autres vendent déjà dans cette niche, c'est plutôt une bonne nouvelle : cela prouve qu'il y a des acheteurs. Ce qu'il faut ensuite, c'est une façon de te différencier : un meilleur produit, une meilleure présentation, un service plus rassurant ou un public encore plus précis.",
        "Vérifie aussi que tu peux vendre avec une vraie marge : prix de vente moins le produit, la livraison, les frais de paiement, la TVA et le coût pour trouver un client. S'il ne reste presque rien, la niche n'est pas forcément mauvaise, mais ce produit-là l'est.",
      ] },
      { heading: "Des exemples de niches pour débuter", paragraphs: [
        "Voici des exemples de niches précises, pour t'inspirer. Ce ne sont pas des garanties de ventes, juste des pistes à vérifier avec la méthode ci-dessus.",
      ], list: ["Accessoires pour chats d'appartement", "Rangement pour petits espaces", "Sport à la maison sans matériel encombrant", "Accessoires de voyage pour les longs trajets", "Déco cocooning pour l'hiver", "Accessoires de bureau pour gamers", "Premiers mois de bébé : sommeil et bain", "Cuisine rapide pour étudiants"] },
      { heading: "Les erreurs à éviter quand on choisit sa niche", paragraphs: [
        "La première erreur, c'est de chercher la niche parfaite pendant des semaines : une niche se valide en la testant, pas en y réfléchissant. La deuxième, c'est de choisir une niche réglementée (compléments alimentaires, cosmétiques, produits pour enfants très encadrés) sans connaître les règles. La troisième, c'est de vendre des produits de marque ou sous licence : ce sont souvent des contrefaçons, et c'est interdit.",
      ], list: ["Chercher la niche parfaite au lieu de tester", "Choisir un public trop large (« tout le monde »)", "Ignorer la marge", "Choisir une niche très réglementée pour commencer", "Vendre des produits de marque ou sous licence"] },
      { heading: "Tester ta niche rapidement", paragraphs: [
        "Une fois ta niche choisie, crée une boutique simple centrée sur un produit phare, publie quelques vidéos courtes et regarde les réactions : commentaires, clics, ajouts au panier. Si rien ne bouge après plusieurs vidéos, change d'abord d'accroche, puis de produit, et seulement ensuite de niche.",
        "Avec Vigenia, tu peux tester plusieurs idées très vite : le quiz te propose des niches et des produits selon ton profil, puis l'IA crée l'aperçu complet de ta boutique Shopify en quelques minutes, gratuitement. Tu peux comparer deux niches avant de choisir. Tu trouveras aussi des idées classées par univers sur notre page Idées de produits.",
      ] },
      { heading: "La grille pour comparer tes idées de niche", paragraphs: ["Quand tu hésites entre plusieurs niches, note chacune de 1 à 3 sur ces critères, puis additionne. Ce n'est pas une science exacte, mais ça évite de choisir sur un coup de cœur."], list: ["Je comprends ce public et je sais lui parler", "Le problème est concret et facile à montrer en vidéo", "Il existe déjà des vendeurs et des contenus (preuve qu'il y a des acheteurs)", "Je peux me différencier par l'angle, le public ou la présentation", "Le produit est léger, solide et simple à livrer", "La marge reste correcte après tous les frais", "La niche n'est pas très réglementée (santé, enfants en bas âge, électrique)"] },
      { heading: "Niche large, sous-niche ou micro-niche : jusqu'où aller ?", paragraphs: ["Une niche large (« les animaux ») attire beaucoup de monde mais ne dit rien de précis. Une sous-niche (« les chats d'appartement ») parle déjà à quelqu'un. Une micro-niche (« les chats d'appartement qui s'ennuient seuls la journée ») permet des textes et des vidéos très ciblés.", "Pour débuter, vise la sous-niche : assez précise pour avoir une identité, assez large pour trouver des clients et ajouter plus tard des produits complémentaires."] },
      { heading: "Où trouver des idées de niche", paragraphs: ["Les meilleures idées viennent souvent de ce que tu observes autour de toi. Quelques sources simples à explorer :"], list: ["Les commentaires sous les vidéos TikTok et Instagram de ton univers : on y lit les vrais problèmes", "Les avis négatifs des produits existants : chaque plainte est une piste d'amélioration", "Les forums et groupes de passionnés (jardinage, vélo, aquariophilie…)", "Les saisons et fêtes : rentrée, Noël, été, Saint-Valentin", "Ta propre vie : ce qui t'agace au quotidien en agace sûrement d'autres"] },
      { heading: "Questions fréquentes sur le choix d'une niche", paragraphs: [
        "Peut-on changer de niche après le lancement ? Oui. Beaucoup de vendeurs changent de produit ou de public après les premiers tests. Garde ce qui a marché (photos, textes, méthode) et adapte-le.",
        "Faut-il être passionné par sa niche ? Ce n'est pas obligatoire, mais comprendre son public aide énormément à écrire de bons textes et à faire de bonnes vidéos.",
        "Une niche saturée, c'est forcément mauvais ? Non. Beaucoup de concurrence prouve une demande. Il faut simplement un angle différent ou un public plus précis.",
        "Combien de produits pour une boutique de niche ? Un produit phare et deux ou trois produits complémentaires suffisent pour commencer.",
        "Comment trouver une niche rentable en dropshipping ? Cherche un public précis avec un problème qu'un produit léger règle bien, vérifie qu'il existe déjà des acheteurs, puis calcule ta marge avec tous les frais. La rentabilité se confirme seulement en testant.",
        "Peut-on avoir plusieurs niches sur une même boutique ? C'est possible, mais la boutique perd vite son identité. Mieux vaut une boutique par niche, quitte à en tester deux en parallèle.",
      ] },
      { heading: "Exemple : choisir une niche en 30 minutes", paragraphs: [
        "Imaginons que tu aimes les animaux. Tu notes trois publics : propriétaires de chats en appartement, chiens qui tirent en laisse, animaux âgés. Pour chacun, tu cherches un problème et un produit : jouet d'occupation, harnais anti-traction, coussin orthopédique.",
        "Tu regardes ensuite les vidéos et commentaires pour chaque produit, tu calcules la marge, et tu gardes celui qui réunit demande, marge et facilité à montrer en vidéo. Tu as ta niche de départ : il ne reste qu'à la tester.",
      ] },
    ],
  },
  {
    slug: "obtenir-avis-clients-boutique-en-ligne",
    title: "Obtenir des avis clients sur sa boutique en ligne : la méthode honnête (et ce qui est interdit)",
    excerpt: "Comment obtenir des avis clients quand ta boutique démarre ? Le bon moment pour demander, un modèle de message, où afficher les avis sur Shopify, comment répondre aux avis négatifs, et les pratiques interdites en France.",
    category: "Conversion",
    date: "2026-11-27",
    readingMinutes: 8,
    updated: "2026-12-02",
    links: [
      { href: "/questions/comment-ajouter-des-avis-clients-sur-shopify", label: "Comment ajouter des avis clients sur Shopify ?" },
      { href: "/questions/comment-rendre-sa-boutique-en-ligne-digne-de-confiance", label: "Rendre sa boutique en ligne digne de confiance" },
      { href: "/blog/fiche-produit-qui-convertit", label: "Anatomie d'une fiche produit qui convertit" },
      { href: "/blog/politique-de-retour-boutique-en-ligne", label: "Écrire sa politique de retour" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : demande un avis quelques jours après la réception du colis, avec un message court et un lien direct ; affiche tous les avis (même les moins bons) près du bouton d'achat ; et n'invente, n'achète ni ne filtre jamais d'avis, c'est interdit.",
        "Avant d'acheter sur une boutique qu'il ne connaît pas, un visiteur cherche presque toujours ce qu'en pensent les autres. Les avis rassurent. Le problème : quand tu démarres, tu n'en as aucun. Voici comment obtenir tes premiers avis, honnêtement.",
      ] },
      { heading: "Ce qui est interdit", paragraphs: [
        "Commençons par l'essentiel : inventer des avis, en acheter, ou les écrire toi-même est une pratique commerciale trompeuse, interdite en France et dans l'Union européenne. Supprimer uniquement les avis négatifs pour ne garder que les bons pose aussi problème. Et si un client a reçu une réduction ou un cadeau en échange de son avis, il faut l'indiquer.",
        "Au-delà de la loi, les faux avis se repèrent facilement et détruisent la confiance. Mieux vaut trois vrais avis que trente faux.",
      ] },
      { heading: "Demander au bon moment", paragraphs: [
        "Le meilleur moment pour demander un avis, c'est quelques jours après la réception du produit, quand le client a eu le temps de l'utiliser. Un e-mail court et personnel marche mieux qu'un long formulaire : « Ton colis est bien arrivé ? Tu as 30 secondes pour me dire ce que tu en penses ? »",
      ] },
      { heading: "Rendre l'avis facile à laisser", paragraphs: [], list: [
        "Un lien direct vers le formulaire, sans connexion compliquée",
        "Une ou deux questions simples, plus une note",
        "La possibilité d'ajouter une photo du produit",
        "Un rappel unique si le client n'a pas répondu, pas plus",
      ] },
      { heading: "Tes tout premiers avis", paragraphs: [
        "Quand personne n'a encore commandé, tu peux envoyer le produit à quelques personnes (proches, petits créateurs de ton univers) en leur demandant un avis honnête. Dans ce cas, indique clairement que le produit a été offert. Les avis de tes proches doivent rester sincères : un avis trop parfait sonne faux.",
      ] },
      { heading: "Répondre aux avis négatifs", paragraphs: [
        "Un avis négatif n'est pas une catastrophe : la façon dont tu y réponds compte beaucoup. Réponds poliment, sans te justifier pendant des lignes, propose une solution concrète, et règle le problème en privé si besoin. Un visiteur qui voit un vendeur réactif et honnête est souvent rassuré.",
      ] },
      { heading: "Où afficher tes avis", paragraphs: [], list: [
        "Sur la fiche produit, près du bouton d'achat",
        "Avec les photos envoyées par les clients, plus parlantes qu'un texte",
        "Sur la page d'accueil, une sélection représentative (pas seulement les meilleurs)",
      ] },
      { heading: "Avec Vigenia", paragraphs: [
        "Vigenia ne crée jamais de faux avis. Ta boutique est prête à accueillir les vrais avis de tes clients, et l'IA t'indique quoi collecter pour prouver ce que tu avances. Aperçu gratuit de ta boutique sur vigenia.com.",
      ] },
      { heading: "Un modèle de message pour demander un avis", paragraphs: ["Court, personnel, sans pression. Tu peux t'en inspirer et l'adapter à ton ton :", "« Bonjour [prénom], ton colis est bien arrivé ? J'espère que [produit] te plaît. Si tu as une minute, ton avis aiderait beaucoup d'autres personnes à se décider (et moi à m'améliorer) : [lien]. Merci ! »", "Envoie-le quelques jours après la livraison, pas le jour de la commande : le client doit avoir eu le temps d'utiliser le produit."] },
      { heading: "Ajouter les avis sur une boutique Shopify", paragraphs: ["Sur Shopify, les avis s'ajoutent avec une application dédiée, dont beaucoup ont une version gratuite. Elles envoient l'e-mail de demande automatiquement après la livraison, affichent les étoiles sur la fiche produit et permettent aux clients d'ajouter des photos.", "Choisis une application qui n'importe pas de faux avis et qui affiche aussi les avis moyens : c'est ce qui rend l'ensemble crédible."] },
      { heading: "Les erreurs qui font perdre la confiance", paragraphs: ["Même avec de vrais avis, certaines pratiques font fuir les visiteurs :"], list: ["Afficher uniquement des notes parfaites, toutes écrites de la même façon", "Laisser des questions de clients sans réponse pendant des jours", "Supprimer les avis négatifs au lieu d'y répondre", "Mettre des avis d'un autre produit sur ta fiche", "Promettre une réduction en échange d'un avis positif"] },
      { heading: "Questions fréquentes sur les avis clients", paragraphs: [
        "Peut-on demander un avis contre une réduction ? C'est possible, mais il faut l'indiquer clairement à côté de l'avis, et ne jamais demander un avis positif en échange.",
        "Faut-il afficher les avis négatifs ? Oui. Une réponse calme et une solution rassurent souvent plus qu'une page remplie uniquement d'avis parfaits.",
        "Quand demander un avis ? Quelques jours après la réception, quand le client a eu le temps d'utiliser le produit.",
        "Que faire sans aucun avis au début ? Rassure autrement : contact visible, délais clairs, politique de retour, vraies photos et vidéos du produit.",
        "Les avis du fournisseur AliExpress peuvent-ils être affichés ? Ce sont de vrais avis sur le même produit, mais pas sur ta boutique : si tu les affiches, dis clairement d'où ils viennent et ne les présente pas comme des avis de tes propres clients.",
        "Combien d'avis faut-il pour rassurer ? Il n'y a pas de chiffre magique : quelques avis détaillés avec photos rassurent souvent plus qu'une longue liste de notes sans texte.",
      ] },
    ],
  },
  {
    slug: "photos-produit-telephone-boutique",
    title: "Photos produit avec son téléphone : le guide pour une boutique en ligne pro",
    excerpt: "Comment faire de belles photos produit avec un téléphone ? Lumière, fond, réglages, angles indispensables, retouches et photos en situation : la méthode pas à pas pour des photos qui donnent envie d'acheter, sans matériel pro.",
    category: "Conversion",
    date: "2026-11-27",
    readingMinutes: 8,
    updated: "2026-12-02",
    links: [
      { href: "/questions/comment-faire-des-photos-produit-avec-l-ia", label: "Faire des photos produit avec l'IA" },
      { href: "/questions/peut-on-utiliser-les-photos-aliexpress-sur-sa-boutique", label: "Peut-on utiliser les photos AliExpress ?" },
      { href: "/blog/fiche-produit-qui-convertit", label: "Anatomie d'une fiche produit qui convertit" },
      { href: "/quiz", label: "Créer l'aperçu de ta boutique (photos comprises)" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : place ton produit près d'une fenêtre en journée, sur un fond uni et clair, nettoie l'objectif, coupe le flash, fais au moins cinq photos (face, angles, détail, en situation, taille réelle), puis retouche légèrement sans changer les couleurs.",
        "En ligne, le client ne peut pas toucher ton produit : les photos font tout le travail. Bonne nouvelle, les téléphones récents suffisent largement pour faire de belles photos produit, à condition de soigner quelques détails.",
      ] },
      { heading: "La lumière avant tout", paragraphs: [
        "La lumière naturelle est ta meilleure alliée. Place-toi près d'une fenêtre, en journée, sans soleil direct sur le produit (il crée des ombres dures). Éteins les lampes de la pièce pour éviter les couleurs bizarres. Une feuille blanche placée de l'autre côté du produit renvoie la lumière et adoucit les ombres.",
      ] },
      { heading: "Un fond simple", paragraphs: [
        "Pour les photos principales, un fond uni et clair met le produit en valeur : une grande feuille blanche ou crème, posée en courbe contre un mur pour éviter la ligne du coin. Pour les photos d'ambiance, montre le produit dans son vrai environnement (une cuisine, une chambre, un bureau).",
      ] },
      { heading: "Les réglages du téléphone", paragraphs: [], list: [
        "Nettoie l'objectif (souvent oublié, et ça change tout)",
        "N'utilise pas le flash",
        "Évite le zoom numérique : rapproche-toi plutôt",
        "Touche l'écran sur le produit pour faire la mise au point, puis baisse un peu la luminosité si c'est trop clair",
        "Tiens le téléphone bien droit, ou pose-le sur une pile de livres",
      ] },
      { heading: "Les photos à faire pour chaque produit", paragraphs: [], list: [
        "Le produit seul, de face, sur fond clair",
        "Plusieurs angles (côté, dos, dessus)",
        "Un gros plan sur un détail (matière, finition)",
        "Le produit en utilisation, dans la main ou dans son décor",
        "Une photo qui montre la taille réelle (à côté d'un objet connu)",
      ] },
      { heading: "Les retouches", paragraphs: [
        "Une retouche légère suffit : recadrer, redresser, éclaircir un peu. Ne change jamais la couleur ou l'aspect du produit : le client doit recevoir exactement ce qu'il a vu, sinon c'est des retours assurés.",
      ] },
      { heading: "En dropshipping", paragraphs: [
        "Les photos du fournisseur sont souvent les mêmes que chez tous les autres vendeurs. Commande un échantillon et fais tes propres photos : c'est un vrai moyen de te démarquer, et tu vérifies la qualité au passage.",
      ] },
      { heading: "Avec Vigenia", paragraphs: [
        "Vigenia crée des photos de ton produit pour ta boutique, à partir de tes photos ou de celles du lien fournisseur, avec des fonds naturels et des mises en scène. Tu peux les mélanger avec tes propres photos. Aperçu gratuit sur vigenia.com.",
      ] },
      { heading: "Le petit studio maison à moins d'une heure", paragraphs: ["Pas besoin d'acheter de matériel pour commencer. Avec ce que tu as chez toi, tu peux monter un coin photo propre :"], list: ["Une table près d'une fenêtre, en journée", "Une grande feuille blanche ou crème posée en courbe contre le mur (fond sans coin visible)", "Une seconde feuille blanche ou un carton pour renvoyer la lumière dans les ombres", "Une pile de livres ou un petit trépied pour garder le téléphone stable", "Un chiffon pour nettoyer le produit et l'objectif avant chaque séance"] },
      { heading: "Photos en situation : montrer le produit dans la vraie vie", paragraphs: ["La photo sur fond blanc montre le produit ; la photo en situation montre ce qu'il change. Mets-le dans son vrai décor (cuisine, bureau, salle de bain), avec une main qui l'utilise si possible, et garde le décor simple pour que le produit reste le sujet.", "Une courte vidéo prise au téléphone, quelques secondes du produit en action, complète très bien les photos sur la fiche produit et sert aussi pour tes réseaux."] },
      { heading: "Les erreurs qui trahissent une photo amateur", paragraphs: ["Elles se corrigent toutes en quelques minutes :"], list: ["Une lumière jaune de lampe mélangée à la lumière du jour", "Un arrière-plan encombré qui attire l'œil", "Des photos de tailles et de cadrages différents sur la même fiche", "Un produit poussiéreux ou avec des traces de doigts", "Des filtres qui changent la couleur réelle du produit"] },
      { heading: "Questions fréquentes sur les photos produit", paragraphs: [
        "Combien de photos par produit ? Assez pour répondre aux questions : produit seul, en situation, en détail, à l'échelle et contenu de la boîte.",
        "Quel fond utiliser ? Un fond simple et uni pour la photo principale, puis des photos en situation pour donner envie.",
        "Peut-on utiliser l'IA pour les photos ? Oui pour des mises en situation, à condition que le produit reste fidèle à la réalité.",
        "Faut-il un appareil photo ? Non, un téléphone récent avec une bonne lumière naturelle suffit largement.",
        "Quel format de photo pour Shopify ? Des photos carrées de même taille donnent une fiche plus nette ; garde une bonne résolution et compresse-les pour que la page reste rapide.",
        "Faut-il un fond blanc obligatoire ? Non, mais un fond uni et clair pour la photo principale rend la fiche plus lisible ; garde les décors pour les photos suivantes.",
      ] },
    ],
  },
  {
    slug: "creer-logo-boutique-en-ligne",
    title: "Créer un logo pour sa boutique en ligne gratuitement : méthode, outils et erreurs à éviter",
    excerpt: "Comment créer un logo de boutique en ligne gratuitement, sans graphiste ? Logo texte, choix de la police et des couleurs, outils gratuits, logo avec l'IA, format pour Shopify, et les erreurs qui posent problème (droits, marques).",
    category: "Marque",
    date: "2026-11-27",
    readingMinutes: 7,
    updated: "2026-12-02",
    links: [
      { href: "/questions/comment-creer-une-identite-visuelle-pour-sa-boutique", label: "Créer une identité visuelle pour sa boutique" },
      { href: "/questions/comment-choisir-les-couleurs-de-sa-boutique-en-ligne", label: "Choisir les couleurs de sa boutique" },
      { href: "/blog/trouver-nom-boutique-en-ligne", label: "Trouver un nom pour sa boutique" },
      { href: "/quiz", label: "Créer l'aperçu de ta boutique (nom et couleurs compris)" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : pour démarrer, un logo texte suffit. Choisis une police qui colle à ton univers, deux couleurs maximum, vérifie qu'il reste lisible en tout petit, puis exporte-le en PNG transparent. Tu pourras le faire évoluer quand ta boutique vendra.",
        "Quand on lance sa boutique, on pense souvent qu'il faut un logo parfait. En réalité, pour démarrer, un logo simple, lisible et cohérent avec ta boutique suffit largement. Tu pourras toujours le faire évoluer quand tu vendras.",
      ] },
      { heading: "Ce qui fait un bon logo de boutique", paragraphs: [], list: [
        "Lisible en petit (sur un téléphone, dans l'onglet du navigateur)",
        "Simple : une police, une ou deux couleurs",
        "Cohérent avec ton produit et ta cible",
        "Utilisable sur fond clair et sur fond foncé",
      ] },
      { heading: "Commencer par un logo texte", paragraphs: [
        "Beaucoup de marques connues utilisent simplement leur nom dans une belle police. C'est la solution la plus sûre pour débuter : choisis une police qui correspond à ton univers (arrondie et douce pour le bébé, fine et élégante pour les bijoux, épaisse pour le sport), écris ton nom, et c'est tout.",
      ] },
      { heading: "Choisir tes couleurs", paragraphs: [
        "Choisis une couleur principale et une couleur secondaire, et garde-les partout : logo, boutique, réseaux sociaux. Évite d'en mettre trop : deux couleurs bien choisies font plus professionnel que cinq.",
      ] },
      { heading: "Les outils gratuits", paragraphs: [
        "Des outils de design en ligne comme Canva proposent une version gratuite avec des polices et des modèles. Vérifie toujours les conditions d'utilisation des éléments que tu utilises : certains modèles ou icônes ne peuvent pas être déposés comme marque.",
      ] },
      { heading: "Les erreurs à éviter", paragraphs: [], list: [
        "Copier ou s'inspirer de trop près du logo d'une marque connue",
        "Utiliser une image trouvée sur internet sans en avoir les droits",
        "Un logo trop détaillé, illisible en petit",
        "Changer de logo tous les mois : la cohérence aide à être reconnu",
      ] },
      { heading: "Quelle taille et quel format pour un logo Shopify ?", paragraphs: [
        "Prépare ton logo en PNG avec un fond transparent, assez grand pour rester net (par exemple quelques centaines de pixels de large), et une version carrée pour l'icône d'onglet et les réseaux sociaux. Dans Shopify, le logo s'ajoute depuis l'éditeur de thème, dans l'en-tête, où tu règles aussi sa largeur.",
        "Teste toujours le rendu sur téléphone : un logo trop large écrase le menu, un logo trop fin devient illisible.",
      ] },
      { heading: "Créer ton logo en 5 étapes", paragraphs: ["Une méthode simple, à faire en une soirée :"], list: ["Écris le nom de ta boutique dans trois ou quatre polices différentes", "Garde celle qui correspond le mieux à ton public (douce, élégante, sportive, ludique)", "Choisis une couleur principale et teste le logo en noir, en blanc et en couleur", "Réduis-le à la taille d'une icône d'onglet : s'il devient illisible, simplifie", "Exporte une version horizontale et une version carrée, en PNG transparent"] },
      { heading: "Les polices selon ton univers", paragraphs: ["La police dit beaucoup de ta boutique avant même qu'on lise le nom. Quelques repères simples :"], list: ["Bébé, enfants, cocooning : des lettres arrondies et douces", "Bijoux, beauté, déco haut de gamme : une police fine, avec ou sans empattements", "Sport, outils, tech : une police épaisse et nette", "Cuisine, gourmandise : une police chaleureuse, un peu manuscrite mais lisible"] },
      { heading: "Questions fréquentes sur le logo d'une boutique", paragraphs: [
        "Faut-il déposer son logo ? Ce n'est pas obligatoire pour démarrer, mais vérifie que personne n'utilise déjà un nom ou un logo proche. Les démarches de dépôt sont expliquées sur le site de l'INPI.",
        "Peut-on créer son logo avec l'IA ? Oui, des outils génèrent des propositions ; vérifie les conditions d'utilisation et retouche le résultat pour qu'il reste simple et lisible.",
        "Logo ou nom de marque : par quoi commencer ? Par le nom : le logo texte se construit ensuite autour de lui.",
        "Quelle taille pour un logo sur Shopify ? Assez grand pour rester net à l'écran ; l'éditeur de thème te laisse régler la largeur affichée. Prévois aussi une petite version carrée pour l'icône d'onglet.",
        "Peut-on utiliser une icône trouvée sur internet ? Seulement si sa licence l'autorise pour un usage commercial ; sinon, reste sur un logo texte ou crée ton propre symbole simple.",
      ] },
      { heading: "Avec Vigenia", paragraphs: [
        "Quand Vigenia crée ta boutique, l'IA propose un nom de marque, des couleurs et une typographie cohérents avec ton produit. C'est une bonne base pour ton logo texte. Aperçu gratuit sur vigenia.com.",
      ] },
    ],
  },
  {
    slug: "delais-livraison-dropshipping",
    title: "Délais de livraison en dropshipping : les connaître, les annoncer et rassurer tes clients",
    excerpt: "Quels délais de livraison annoncer en dropshipping ? Comment mesurer tes vrais délais, les afficher honnêtement (fiche produit, page livraison, e-mails), réduire les retards, gérer un colis en retard et respecter la loi sur l'information du client.",
    category: "Conversion",
    date: "2026-11-27",
    readingMinutes: 9,
    updated: "2026-12-02",
    links: [
      { href: "/blog/livraison-gratuite-boutique-en-ligne", label: "Faut-il offrir la livraison ?" },
      { href: "/questions/comment-gerer-les-retours-en-dropshipping", label: "Gérer les retours en dropshipping" },
      { href: "/questions/quels-sont-les-autres-fournisseurs-que-aliexpress-pour-le-dropshipping", label: "Les fournisseurs autres qu'AliExpress" },
      { href: "/blog/trouver-fournisseur-dropshipping", label: "Trouver un fournisseur de dropshipping fiable" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : mesure ton vrai délai avec un échantillon, annonce une fourchette honnête avant l'achat (fiche produit, page livraison, confirmation de commande), envoie le suivi dès qu'il existe, et préviens toi-même le client en cas de retard.",
        "En dropshipping, ce n'est pas toi qui envoies les colis : c'est ton fournisseur. Et quand il est loin, la livraison peut prendre du temps. C'est l'une des premières causes de messages inquiets, de demandes de remboursement et de mauvais avis.",
        "La bonne nouvelle : un délai un peu long n'est pas forcément un problème. Ce qui pose problème, c'est un délai mal annoncé. Voici comment connaître tes vrais délais, les afficher honnêtement et garder tes clients sereins.",
      ] },
      { heading: "Pourquoi les délais sont si importants", paragraphs: [
        "Un client qui achète en ligne compare sans le savoir avec les grandes plateformes qui livrent très vite. S'il ne sait pas quand son colis arrivera, il s'inquiète. S'il découvre après coup que c'est plus long que prévu, il se sent trompé.",
        "En plus, la loi demande d'informer clairement le client sur les délais de livraison avant qu'il commande. Être transparent n'est donc pas seulement une bonne pratique : c'est une obligation.",
      ] },
      { heading: "Connaître tes vrais délais", paragraphs: ["Ne te fie pas seulement à ce qu'affiche la page du fournisseur. Pour connaître le délai réel :"], list: [
        "Commande un échantillon chez toi et note le nombre de jours entre la commande et la réception",
        "Distingue le délai de préparation (le fournisseur prépare le colis) et le délai de transport",
        "Demande au fournisseur s'il a un entrepôt plus proche (en Europe par exemple) et quelles méthodes d'envoi il propose",
        "Garde une marge : si ton échantillon a mis 10 jours, annonce plutôt une fourchette un peu plus large",
        "Pense aux périodes chargées (fêtes, soldes) où tout ralentit",
      ] },
      { heading: "Annoncer les délais clairement", paragraphs: ["Les délais doivent être visibles avant l'achat, pas cachés :"], list: [
        "Sur la fiche produit, près du bouton d'achat : « Livraison estimée : entre le X et le Y »",
        "Sur une page « Livraison » simple : délais, prix, pays livrés, suivi",
        "Dans la FAQ : « Pourquoi la livraison prend-elle ce temps ? »",
        "Dans l'e-mail de confirmation de commande, avec la date estimée",
      ] },
      { heading: "Expliquer sans t'excuser", paragraphs: [
        "Tu n'as pas à cacher que ton produit vient de loin, mais tu peux l'expliquer positivement et honnêtement. Par exemple : « Chaque commande est préparée spécialement pour toi et expédiée avec un numéro de suivi. Compte entre X et Y jours ouvrés. » C'est clair, ça ne promet pas l'impossible, et ça montre que tu as pensé au client.",
        "À éviter absolument : afficher « livré en 48 h » alors que le colis met deux semaines. Le client le découvrira, et tu perdras sa confiance, ton argent (remboursement) et peut-être d'autres clients avec un mauvais avis.",
      ] },
      { heading: "Rassurer après la commande", paragraphs: ["La période entre la commande et la réception est celle où le client doute le plus. Pour le rassurer :"], list: [
        "Envoie un e-mail de confirmation clair, avec le délai estimé",
        "Partage le numéro de suivi dès qu'il est disponible",
        "Préviens toi-même le client si un retard arrive, avant qu'il ne te le demande",
        "Réponds vite aux messages, même pour dire « je vérifie et je reviens vers toi »",
      ] },
      { heading: "Réduire les délais quand c'est possible", paragraphs: ["Quelques pistes pour livrer plus vite :"], list: [
        "Choisir un fournisseur qui a un entrepôt en Europe",
        "Choisir une méthode d'envoi plus rapide, même un peu plus chère, et l'intégrer dans ton prix",
        "Proposer deux options au client : standard et rapide",
        "Quand un produit se vend bien, envisager un petit stock local",
      ] },
      { heading: "Le lien avec les remboursements et les retours", paragraphs: [
        "Un retard non expliqué se transforme souvent en demande de remboursement, voire en litige avec la banque du client. Une communication claire réduit beaucoup ces situations. Prévois quand même une petite réserve d'argent pour les colis perdus ou très en retard : ça arrive à tous les vendeurs. Pour les règles de base sur les retours, lis notre article sur la politique de retour d'une boutique en ligne.",
      ] },
      { heading: "Un modèle de texte de livraison honnête", paragraphs: ["Voici une base à adapter avec tes propres délais, mesurés sur ton échantillon :", "« Chaque commande est préparée puis expédiée avec un numéro de suivi, envoyé par e-mail. Livraison estimée : entre [X] et [Y] jours ouvrés après l'expédition. En période de fêtes, compte quelques jours de plus. Une question sur ta commande ? Écris-nous, on répond rapidement. »"] },
      { heading: "Que faire quand un colis est en retard", paragraphs: ["Un retard arrive à tous les vendeurs. Ce qui compte, c'est la réaction :"], list: ["Vérifie le suivi et contacte le fournisseur avant que le client ne s'inquiète", "Écris au client avec une information précise, pas une phrase vague", "Propose une solution si le retard devient important : renvoi, remboursement partiel ou total", "Note les fournisseurs et les méthodes d'envoi qui posent problème pour en changer", "Garde une trace de tous les échanges en cas de litige"] },
      { heading: "Questions fréquentes sur les délais en dropshipping", paragraphs: [
        "Combien de temps prend une livraison depuis la Chine ? Ça dépend du fournisseur et du mode d'envoi : regarde le délai réel reçu sur ton échantillon plutôt que celui annoncé.",
        "Faut-il cacher que le produit vient de loin ? Non : annonce un délai honnête. Un délai clair déçoit beaucoup moins qu'une promesse non tenue.",
        "Comment livrer plus vite ? Cherche un fournisseur qui a un entrepôt en Europe, ou garde un petit stock de ton produit principal une fois qu'il se vend bien.",
        "Que dit la loi sur les délais de livraison ? Le vendeur doit indiquer la date ou le délai de livraison avant la commande et le respecter ; en cas de dépassement, le client a des recours. Les règles détaillées sont sur service-public.fr.",
        "Un délai long fait-il fuir les clients ? Un délai long annoncé clairement fait moins fuir qu'un délai court non tenu ; pour les produits qui marchent, cherche ensuite un fournisseur plus proche.",
      ] },
      { heading: "Comment Vigenia peut t'aider", paragraphs: [
        "Quand Vigenia crée ta boutique Shopify, les textes de livraison sont pensés pour le dropshipping : délais annoncés honnêtement, page et FAQ qui rassurent. Tu indiques tes vrais délais et tu peux tout ajuster en discutant avec l'IA. L'aperçu de ta boutique est gratuit sur vigenia.com.",
        "Tu cherches encore ton produit ? Les 72 idées de produits par univers sont sur vigenia.com/idees-produits.",
      ] },
    ],
  },
  {
    slug: "livraison-gratuite-boutique-en-ligne",
    title: "Livraison gratuite sur sa boutique en ligne : bonne idée ou piège ? (et comment l'offrir sans perdre d'argent)",
    excerpt: "Faut-il offrir la livraison gratuite sur sa boutique en ligne ? Ce que ça coûte vraiment, les 3 façons de l'offrir sans perdre d'argent (prix inclus, seuil, offre limitée), comment fixer un seuil, l'afficher clairement et l'activer sur Shopify.",
    category: "Conversion",
    date: "2026-11-27",
    readingMinutes: 7,
    updated: "2026-12-02",
    links: [
      { href: "/blog/calculer-prix-de-vente-dropshipping", label: "Calculer son prix de vente en dropshipping" },
      { href: "/blog/delais-livraison-dropshipping", label: "Délais de livraison en dropshipping" },
      { href: "/blog/ameliorer-taux-de-conversion-shopify", label: "10 corrections pour améliorer sa conversion Shopify" },
      { href: "/quiz", label: "Créer l'aperçu de ta boutique" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : la livraison gratuite aide souvent à vendre, mais elle n'est jamais gratuite pour toi. Intègre son coût dans ton prix, ou offre-la à partir d'un montant de panier, et affiche-la clairement dès la fiche produit.",
        "Les frais de livraison découverts au dernier moment font partie des raisons qui font abandonner un panier. Beaucoup de vendeurs se demandent donc s'ils doivent offrir la livraison. La réponse : souvent oui, mais jamais sans faire le calcul.",
      ] },
      { heading: "La livraison n'est jamais vraiment gratuite", paragraphs: [
        "Quand tu offres la livraison, quelqu'un la paie : toi. Si tu ne l'intègres pas dans ton prix, elle mange ta marge. Avant de décider, calcule ce que te coûte réellement l'envoi d'une commande.",
      ] },
      { heading: "Les 3 façons de l'offrir sans perdre d'argent", paragraphs: [], list: [
        "L'inclure dans le prix : ton produit coûte un peu plus cher, mais le client ne voit pas de frais en plus au moment de payer",
        "La rendre gratuite à partir d'un montant : par exemple dès 2 produits, ce qui pousse aussi à acheter plus",
        "L'offrir pendant une période précise : une vraie offre limitée (pas un faux compte à rebours)",
      ] },
      { heading: "Quand garder des frais de livraison", paragraphs: [
        "Si ton produit est lourd, volumineux, ou si ta marge est déjà très serrée, des frais de livraison clairs et justes valent mieux qu'une « livraison gratuite » qui te fait perdre de l'argent à chaque commande.",
      ] },
      { heading: "L'afficher clairement", paragraphs: ["Le plus important, c'est la transparence :"], list: [
        "Indique les frais (ou la gratuité) dès la fiche produit, pas seulement au paiement",
        "Annonce un délai de livraison réaliste, surtout en dropshipping",
        "Crée une page « Livraison » simple : délais, prix, pays livrés, suivi du colis",
      ] },
      { heading: "Comment activer la livraison gratuite sur Shopify ?", paragraphs: [
        "Dans les paramètres de Shopify, partie Expédition et livraison, crée un tarif à 0 € pour ta zone, ou un tarif gratuit à partir d'un montant de commande. Tu peux aussi créer une remise « livraison gratuite » avec un code, pour une offre limitée ou un créateur.",
      ] },
      { heading: "Comment fixer un seuil de livraison gratuite", paragraphs: ["Le seuil sert à faire monter le panier, pas seulement à offrir un cadeau. Une méthode simple :"], list: ["Regarde le prix de ton produit phare et de tes lots", "Place le seuil un peu au-dessus du prix d'un seul produit, pour qu'il vaille la peine d'en prendre deux ou d'ajouter un accessoire", "Vérifie qu'au seuil, ta marge couvre bien la livraison offerte", "Affiche le seuil dans la barre d'annonce et rappelle-le dans le panier (« plus que … pour la livraison offerte »)"] },
      { heading: "Livraison gratuite ou livraison rapide : que préférer ?", paragraphs: ["Certains clients préfèrent payer un peu pour recevoir plus vite. Proposer deux options, standard offerte au-dessus du seuil et rapide payante, laisse le choix sans que tu perdes d'argent. En dropshipping, ne propose une option rapide que si ton fournisseur peut vraiment la tenir."] },
      { heading: "Questions fréquentes sur la livraison gratuite", paragraphs: [
        "La livraison gratuite fait-elle vendre plus ? Les frais de livraison découverts au dernier moment font abandonner beaucoup de paniers ; les afficher clairement, ou les inclure dans le prix, aide à rassurer.",
        "Quel seuil choisir pour la livraison offerte ? Un montant un peu au-dessus de ton panier moyen, pour donner envie d'ajouter un produit.",
        "Doit-on l'offrir à l'international ? Pas forcément : commence par ton pays principal et calcule le coût réel ailleurs.",
        "La livraison gratuite fait-elle vraiment vendre plus ? Souvent, des frais de livraison découverts au dernier moment font abandonner le panier ; mais l'effet dépend de ton produit et de ton prix. Teste et compare tes ventes avant et après.",
        "Peut-on afficher « livraison gratuite » si elle est incluse dans le prix ? Oui, tant que le prix affiché est le prix total payé par le client et qu'aucun frais ne s'ajoute ensuite.",
      ] },
      { heading: "Avec Vigenia", paragraphs: [
        "Les boutiques créées par Vigenia affichent clairement la livraison et les délais, et proposent des offres par lot qui augmentent le panier moyen. De quoi offrir la livraison à partir de 2 produits sans y perdre. Aperçu gratuit sur vigenia.com.",
      ] },
    ],
  },
  {
    slug: "politique-de-retour-boutique-en-ligne",
    title: "Politique de retour d'une boutique en ligne : règles, modèle et cas du dropshipping",
    excerpt: "Comment écrire la politique de retour de ta boutique en ligne ? Le droit de rétractation de 14 jours, qui paie le retour, les délais de remboursement, les produits défectueux, le cas du dropshipping, et un modèle simple à adapter.",
    category: "Guide",
    date: "2026-11-27",
    readingMinutes: 8,
    updated: "2026-12-02",
    links: [
      { href: "/questions/comment-gerer-les-retours-en-dropshipping", label: "Gérer les retours en dropshipping" },
      { href: "/questions/quelles-mentions-legales-mettre-sur-sa-boutique", label: "Quelles mentions légales sur sa boutique ?" },
      { href: "/questions/comment-rendre-sa-boutique-en-ligne-digne-de-confiance", label: "Rendre sa boutique digne de confiance" },
      { href: "/blog/delais-livraison-dropshipping", label: "Annoncer ses délais de livraison" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : en France, ton client peut en général changer d'avis pendant 14 jours après la réception, sans se justifier. Ta politique de retour doit dire clairement comment retourner un produit, qui paie le renvoi et sous quel délai il est remboursé. Les règles officielles sont sur service-public.fr.",
        "Quand on vend en ligne à des particuliers, on ne peut pas faire ce qu'on veut avec les retours. La loi protège les acheteurs, et une politique de retour claire est aussi un argument de confiance. Voici les bases, expliquées simplement.",
        "Cet article donne des repères généraux : pour ta situation précise, vérifie sur les sites officiels (comme service-public.fr) ou auprès d'un professionnel.",
      ] },
      { heading: "Le droit de rétractation de 14 jours", paragraphs: [
        "En France et dans l'Union européenne, un particulier qui achète en ligne dispose en principe de 14 jours pour changer d'avis, sans avoir à se justifier. Pour un produit, ce délai commence en général à la réception de la commande. Certains produits font exception (par exemple les produits personnalisés ou les produits descellés pour des raisons d'hygiène).",
      ] },
      { heading: "Le remboursement", paragraphs: [
        "Quand un client se rétracte, tu dois le rembourser, en général dans les 14 jours suivant sa décision. Tu peux attendre d'avoir récupéré le produit (ou une preuve d'envoi) avant de rembourser.",
      ] },
      { heading: "Qui paie le retour ?", paragraphs: [
        "Les frais de retour peuvent rester à la charge du client, à condition de l'avoir clairement indiqué avant l'achat. Si tu ne l'as pas indiqué, c'est à toi de les payer. Certaines boutiques offrent le retour pour rassurer : c'est un choix commercial, pas une obligation.",
      ] },
      { heading: "Les produits défectueux", paragraphs: [
        "Indépendamment de la rétractation, un produit défectueux ou non conforme est couvert par la garantie légale de conformité. Dans ce cas, c'est au vendeur de trouver une solution (réparation, remplacement ou remboursement).",
      ] },
      { heading: "Le cas du dropshipping", paragraphs: [
        "En dropshipping, c'est toi le vendeur, même si tu n'as jamais touché le produit. Avant de choisir un fournisseur, vérifie comment il gère les retours et les produits défectueux, et prévois une petite réserve d'argent pour les cas où tu devras rembourser.",
      ] },
      { heading: "Que mettre dans ta politique de retour", paragraphs: [], list: [
        "Le délai pour se rétracter et à partir de quand il compte",
        "Comment faire la demande (adresse e-mail, formulaire)",
        "Où renvoyer le produit et dans quel état",
        "Qui paie les frais de retour",
        "Le délai et le moyen de remboursement",
        "Les produits exclus, s'il y en a",
      ] },
      { heading: "Exemple de politique de retour simple", paragraphs: [
        "« Tu as 14 jours après réception pour changer d'avis. Écris-nous à [ton e-mail] avec ton numéro de commande : on t'explique comment renvoyer le produit. Le remboursement est fait dès réception, avec le même moyen de paiement. Produit abîmé ou défectueux ? Envoie-nous une photo, on trouve une solution. » Adapte chaque point à ta boutique et vérifie les règles sur service-public.fr.",
      ] },
      { heading: "Les étapes d'un retour, côté client", paragraphs: ["Décris-les simplement sur ta page, dans cet ordre :"], list: ["Le client te contacte par e-mail avec son numéro de commande", "Tu lui indiques l'adresse de retour et comment emballer le produit", "Il renvoie le colis, idéalement avec un suivi", "Tu vérifies l'état du produit à réception", "Tu rembourses avec le même moyen de paiement que la commande"] },
      { heading: "Où afficher ta politique de retour", paragraphs: ["Elle doit être facile à trouver avant l'achat : un lien dans le pied de page, une ligne courte sous le bouton d'achat (« Retours possibles pendant 14 jours ») et un rappel dans l'e-mail de confirmation. Dans Shopify, les pages de politique se créent depuis les réglages, puis s'ajoutent au menu du pied de page."] },
      { heading: "Questions fréquentes sur les retours", paragraphs: [
        "Peut-on refuser un retour ? Le droit de rétractation s'applique à la plupart des ventes en ligne, avec quelques exceptions (produits personnalisés, par exemple) détaillées sur service-public.fr.",
        "Où afficher sa politique de retour ? Dans le pied de page, sur une page dédiée, et en résumé sur chaque fiche produit.",
        "Comment réduire les retours ? Des photos fidèles, un guide des tailles et une description précise évitent la plupart des déceptions.",
        "Peut-on refuser un retour ? Pour certains produits, le droit de rétractation ne s'applique pas (par exemple les produits personnalisés ou descellés pour des raisons d'hygiène). Vérifie la liste exacte sur service-public.fr avant de l'écrire.",
        "Faut-il rembourser les frais de livraison ? En cas de rétractation, le vendeur rembourse en principe aussi les frais de livraison initiaux au tarif standard ; les frais de renvoi peuvent rester à la charge du client si tu l'as indiqué clairement.",
      ] },
      { heading: "Avec Vigenia", paragraphs: [
        "Vigenia propose des modèles de pages (dont la politique de retour) à adapter à ta boutique, avec les champs à compléter. Relis-les toujours et adapte-les à ta situation réelle.",
      ] },
    ],
  },
  {
    slug: "idees-produits-noel-boutique-en-ligne",
    title: "Idées de produits à vendre pour Noël sur sa boutique en ligne (2026)",
    excerpt: "Quels produits vendre pour Noël sur ta boutique en ligne ? Les critères d'un bon produit de fêtes, des idées par univers (cadeaux pour elle, pour lui, cocooning, animaux), le calendrier pour ne rater aucune commande et comment présenter ton produit comme un cadeau.",
    category: "Guide",
    date: "2026-11-27",
    readingMinutes: 7,
    updated: "2026-12-02",
    links: [
      { href: "/classements/meilleurs-produits-a-vendre-noel", label: "Tier list : les meilleurs produits à vendre pour Noël" },
      { href: "/blog/preparer-boutique-en-ligne-noel", label: "Préparer sa boutique pour Noël : la checklist" },
      { href: "/idees-produits", label: "72 idées de produits par univers" },
      { href: "/quiz", label: "Créer l'aperçu de ta boutique de Noël" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : pour Noël, vends un produit qui s'offre facilement (pas besoin de connaître la taille), qui se livre à temps et qui se montre bien en vidéo. Le plus important est le calendrier : il faut que les colis arrivent avant le 24.",
        "Noël est la période où les gens cherchent le plus d'idées de cadeaux. Pour une boutique en ligne, c'est une belle occasion, à condition d'avoir le bon produit et de tenir les délais.",
      ] },
      { heading: "Ce qui fait un bon produit de Noël", paragraphs: [], list: [
        "Il fait plaisir à quelqu'un d'autre : c'est un cadeau, pas un achat pour soi",
        "Il est facile à offrir : joli, compréhensible, sans taille compliquée",
        "Il a un prix « cadeau », souvent entre 20 € et 50 €",
        "Il peut arriver à temps avant le 25 décembre",
      ] },
      { heading: "Des idées par univers", paragraphs: [], list: [
        "Maison : lampes d'ambiance, diffuseurs, objets déco qui changent une chambre",
        "Beauté : coffrets soin, accessoires cheveux, organisateurs",
        "Animaux : jouets, lits douillets, accessoires de promenade",
        "Gaming : éclairage du setup, accessoires de confort",
        "Cuisine : ustensiles malins, accessoires pour les gourmands",
        "Bébé et parents : cadeaux de naissance, veilleuses, accessoires pratiques",
      ] },
      { heading: "Le calendrier à respecter", paragraphs: [
        "Les délais sont la clé. Si ton fournisseur est loin, les commandes passées trop tard n'arriveront pas avant Noël. Calcule la date limite de commande avec ton fournisseur, affiche-la clairement sur ta boutique, et préviens tes clients honnêtement après cette date.",
      ] },
      { heading: "Présenter ton produit comme un cadeau", paragraphs: [
        "Montre-le emballé, dans une ambiance de fête, et dis pour qui c'est un bon cadeau (« pour ta sœur qui adore… »). Les offres par lot (2 achetés, le 3e à prix doux) marchent bien quand on a plusieurs cadeaux à faire.",
      ] },
      { heading: "Quelle date limite de commande afficher pour Noël ?", paragraphs: [
        "Calcule ta date limite à partir du délai réel de livraison de ton fournisseur, puis ajoute quelques jours de marge. Affiche-la dans la barre d'annonce et sur les fiches produit : « Commande avant le [date] pour recevoir avant Noël ». Après cette date, propose plutôt une carte cadeau.",
      ] },
      { heading: "Des idées par type de cadeau", paragraphs: ["Pour t'aider à trouver un angle, pense « pour qui » plutôt que « quoi » :"], list: ["Pour elle : petits soins, accessoires de bien-être, bijoux simples sans marque", "Pour lui : gadgets utiles du quotidien, accessoires de voyage ou de bureau", "Pour la maison : lumière d'ambiance, plaids, déco d'hiver", "Pour les animaux : jouets d'occupation, couchages douillets", "Pour les enfants : jeux simples et sûrs, conformes aux normes de sécurité européennes"] },
      { heading: "Vendre pour Noël en dropshipping : le piège des délais", paragraphs: ["Si ton fournisseur est loin, les délais s'allongent encore en fin d'année. Mesure-les avec un échantillon dès maintenant, affiche une date limite de commande honnête, et privilégie un fournisseur avec un entrepôt proche pour les commandes de dernière minute. Après cette date, tu peux proposer une carte cadeau à imprimer."] },
      { heading: "Questions fréquentes sur les ventes de Noël", paragraphs: [
        "Quand commencer à vendre pour Noël ? Prépare tes vidéos et tes fiches dès octobre ou début novembre : les recherches de cadeaux commencent tôt.",
        "Quels produits éviter à Noël ? Ceux qui arrivent trop tard, les produits fragiles et les produits sous licence ou de marque.",
        "Faut-il faire des promotions ? Seulement si ta marge le permet, et avec de vraies dates : les fausses urgences font perdre la confiance.",
        "Est-il trop tard pour lancer une boutique pour Noël ? Ça dépend de tes délais de livraison : si ton produit arrive en quelques jours, il reste du temps ; sinon, vise plutôt les soldes de janvier ou la Saint-Valentin.",
        "Faut-il des emballages cadeaux ? Ce n'est pas obligatoire, mais une option « prêt à offrir » ou une jolie photo du produit emballé aide à se décider.",
      ] },
      { heading: "Aller plus loin", paragraphs: [
        "Retrouve 72 idées de produits par univers sur vigenia.com/idees-produits, et notre checklist pour préparer ta boutique en ligne pour Noël sur le blog. Avec Vigenia, tu peux aussi créer l'aperçu de ta boutique gratuitement en quelques minutes.",
      ] },
    ],
  },
  {
    slug: "trouver-premiers-clients-boutique-en-ligne",
    title: "Trouver ses premiers clients quand on lance sa boutique en ligne : 7 méthodes sans gros budget",
    excerpt: "Ta boutique en ligne est prête mais personne n'achète ? 7 façons concrètes de trouver tes premiers clients sans gros budget (vidéos courtes, entourage, communautés, créateurs, Google, offre de lancement, publicité), un plan sur 14 jours et les erreurs qui font fuir.",
    category: "Conversion",
    date: "2026-11-27",
    readingMinutes: 9,
    updated: "2026-12-02",
    links: [
      { href: "/blog/vendre-sur-tiktok-boutique-en-ligne", label: "Vendre sur TikTok avec sa boutique" },
      { href: "/questions/comment-avoir-ses-premieres-ventes-sur-shopify", label: "Avoir ses premières ventes sur Shopify" },
      { href: "/questions/combien-de-temps-pour-avoir-sa-premiere-vente-en-dropshipping", label: "Combien de temps pour la première vente ?" },
      { href: "/blog/ameliorer-taux-de-conversion-shopify", label: "Améliorer son taux de conversion" },
      { href: "/questions/comment-creer-une-newsletter-pour-sa-boutique", label: "Créer une newsletter pour sa boutique" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : tes premiers clients viendront surtout de vidéos courtes publiées régulièrement, de ton entourage et des communautés de ton univers. Garde la publicité payante pour plus tard, quand ta boutique est testée et que tu connais ta marge.",
        "Une boutique en ligne sans visiteurs, c'est comme un magasin dans une rue où personne ne passe. Le plus dur au début, ce n'est pas de créer la boutique : c'est de faire venir les premières personnes, puis de les convaincre d'acheter.",
        "Bonne nouvelle : pour les premières ventes, tu n'as pas forcément besoin d'un gros budget publicitaire. Voici 7 pistes concrètes.",
      ] },
      { heading: "1. Les vidéos courtes (TikTok, Reels, Shorts)", paragraphs: [
        "C'est la piste la plus accessible quand on débute. Montre ton produit en action dans les premières secondes : le problème, puis la solution. Publie souvent, teste plusieurs accroches, et regarde lesquelles retiennent les gens. Une seule vidéo ne suffit presque jamais : c'est la régularité qui compte.",
      ] },
      { heading: "2. Ton entourage, mais intelligemment", paragraphs: [
        "Tes proches peuvent être tes premiers clients ou tes premiers ambassadeurs. Ne leur demande pas juste d'acheter : demande-leur un avis honnête sur ta boutique, et s'ils connaissent quelqu'un que ton produit pourrait intéresser.",
      ] },
      { heading: "3. Les groupes et communautés de ton univers", paragraphs: [
        "Groupes Facebook, forums, serveurs Discord, communautés Reddit : il existe des groupes pour presque tous les sujets (animaux, sport, parents, déco…). Participe d'abord en aidant, sans spammer. Quand ton produit répond vraiment à une question, tu pourras en parler naturellement, en respectant les règles du groupe.",
      ] },
      { heading: "4. Les petits créateurs de contenu", paragraphs: [
        "Plutôt qu'un influenceur connu et cher, contacte des créateurs avec une petite communauté engagée dans ton univers. Propose-leur ton produit en échange d'une vidéo honnête. Si c'est une collaboration, elle doit être clairement indiquée comme telle.",
      ] },
      { heading: "5. Être trouvé sur Google", paragraphs: [
        "Des articles utiles sur ton sujet (conseils, guides, comparatifs) peuvent t'amener des visiteurs gratuitement pendant des mois. C'est plus lent que les réseaux sociaux, mais ça travaille pour toi même quand tu ne publies pas.",
      ] },
      { heading: "6. Une offre de lancement honnête", paragraphs: [
        "Une petite réduction pour les premiers clients, ou un lot à prix doux, peut aider à démarrer. Elle doit être vraie : un faux compte à rebours ou un faux prix barré, c'est interdit et ça détruit la confiance.",
      ] },
      { heading: "7. La publicité payante, au bon moment", paragraphs: [
        "La publicité (Meta, TikTok, Google) peut accélérer les choses, mais seulement quand ta boutique est prête : une fiche produit claire, des prix qui laissent une marge, et quelques vidéos qui ont déjà bien marché gratuitement. Sinon, tu paies pour envoyer des visiteurs vers une boutique qui ne convertit pas.",
      ] },
      { heading: "Pourquoi les visiteurs repartent sans acheter", paragraphs: ["Si tu as des visites mais pas de ventes, vérifie ces points :"], list: [
        "La boutique n'inspire pas confiance : pas de page contact, design bâclé, fautes",
        "On ne comprend pas tout de suite ce que fait le produit",
        "Les délais et frais de livraison ne sont pas clairs, ou découverts trop tard",
        "Les photos ne montrent pas bien le produit",
        "Le prix paraît trop élevé par rapport à ce qui est montré",
      ] },
      { heading: "Combien de temps pour avoir ses premiers clients ?", paragraphs: [
        "Il n'y a pas de délai garanti. Ce qui accélère le plus, c'est la régularité : une vidéo par jour pendant plusieurs semaines apprend vite quel angle intéresse les gens. Note chaque semaine tes visites, tes paniers et tes ventes pour voir ce qui avance.",
      ] },
      { heading: "Un plan simple sur 14 jours", paragraphs: ["Pour ne pas t'éparpiller, suis ce rythme :"], list: ["Jours 1 à 2 : vérifie ta boutique sur téléphone, passe une commande test", "Jours 3 à 9 : publie une vidéo courte par jour, chaque fois avec une accroche différente", "Jours 3 à 9 : partage ta boutique dans deux ou trois communautés de ton univers, en apportant quelque chose d'utile", "Jour 10 : regarde quelles vidéos ont le plus de vues et de commentaires", "Jours 10 à 14 : refais des vidéos dans le style de celles qui ont marché, et améliore la fiche produit selon les questions reçues"] },
      { heading: "Les idées de vidéos qui marchent pour un produit", paragraphs: ["Tu n'as pas besoin d'être face caméra. Quelques formats simples :"], list: ["Le problème, puis le produit qui le règle, en moins de 15 secondes", "Le déballage du colis et la première utilisation", "Avant / après, quand le produit s'y prête", "Trois façons d'utiliser le produit", "La réponse filmée à une question posée en commentaire"] },
      { heading: "Questions fréquentes sur les premiers clients", paragraphs: [
        "Faut-il payer de la publicité pour avoir ses premiers clients ? Pas forcément : les vidéos courtes, les communautés et le bouche-à-oreille fonctionnent sans budget, mais demandent du temps.",
        "Mes amis peuvent-ils être mes premiers clients ? Oui, et leurs avis honnêtes et leurs photos rassurent les suivants. Ne leur demande jamais de faux avis.",
        "Combien de vidéos publier par semaine ? Ce que tu peux tenir dans la durée : mieux vaut 4 vidéos par semaine pendant deux mois que 20 vidéos la première semaine puis plus rien.",
        "Faut-il payer des influenceurs pour avoir ses premiers clients ? Pas forcément : des petits créateurs de ton univers acceptent parfois un produit offert contre une vidéo honnête. Dans tous les cas, le partenariat doit être indiqué clairement.",
        "Pourquoi j'ai des vues mais pas de ventes ? Souvent, la vidéo attire mais la fiche produit ne rassure pas : prix, délais, avis, photos. Vérifie aussi que le lien mène bien au produit montré.",
      ] },
      { heading: "Une boutique qui donne envie d'acheter avec Vigenia", paragraphs: [
        "Faire venir des visiteurs ne sert à rien si la boutique ne les convainc pas. Vigenia crée ta boutique Shopify avec l'IA : textes qui expliquent clairement le produit, photos, pages rassurantes et offres par lot. Tu peux voir l'aperçu gratuitement sur vigenia.com.",
      ] },
    ],
  },
  {
    slug: "nom-de-domaine-boutique-en-ligne",
    title: "Nom de domaine pour sa boutique en ligne : comment le choisir, .com ou .fr, et le relier à Shopify",
    excerpt: "Faut-il un nom de domaine pour sa boutique en ligne ? Comment le choisir (court, sans tirets, libre), .com ou .fr, où l'acheter, comment le relier à Shopify pas à pas, et l'erreur à éviter avec les marques déposées.",
    category: "Marque",
    date: "2026-11-27",
    readingMinutes: 7,
    updated: "2026-12-02",
    links: [
      { href: "/questions/comment-connecter-un-nom-de-domaine-a-shopify", label: "Connecter un nom de domaine à Shopify" },
      { href: "/blog/trouver-nom-boutique-en-ligne", label: "Trouver un nom pour sa boutique" },
      { href: "/questions/comment-trouver-un-nom-pour-sa-boutique-en-ligne", label: "Comment trouver un nom de boutique ?" },
      { href: "/quiz", label: "Créer l'aperçu de ta boutique (nom compris)" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : un nom de domaine à toi (ta-marque.com ou ta-marque.fr) rend ta boutique bien plus crédible qu'une adresse en myshopify.com. Choisis-le court, facile à dire, sans tiret, vérifie qu'il ne reprend pas une marque déposée, puis relie-le à Shopify en quelques minutes.",
        "Le nom de domaine, c'est l'adresse de ta boutique sur internet, par exemple « maboutique.com ». Ça paraît être un détail, mais une bonne adresse inspire confiance et se retient plus facilement.",
      ] },
      { heading: "Est-ce vraiment nécessaire ?", paragraphs: [
        "Quand tu crées une boutique sur Shopify, tu reçois une adresse gratuite qui se termine par « myshopify.com ». Elle fonctionne, mais elle fait moins professionnel. Pour une boutique sérieuse, un nom de domaine à toi vaut le petit coût annuel qu'il représente.",
      ] },
      { heading: ".com, .fr ou autre ?", paragraphs: ["Quelques repères simples :"], list: [
        ".fr : rassurant pour une clientèle française",
        ".com : le plus connu, idéal si tu vends dans plusieurs pays",
        "Les extensions originales (.shop, .store…) : possibles, mais parfois moins faciles à retenir",
        "Si tu peux, réserve le .fr et le .com pour éviter qu'un autre les prenne",
      ] },
      { heading: "Les règles d'un bon nom de domaine", paragraphs: [], list: [
        "Le même nom que ta boutique, pour ne pas embrouiller tes clients",
        "Court et facile à taper sur un téléphone",
        "Sans tirets ni chiffres si possible",
        "Facile à épeler après l'avoir entendu (pense aux vidéos)",
        "Jamais le nom d'une marque connue : tu risques de devoir l'abandonner",
      ] },
      { heading: "L'erreur à éviter", paragraphs: [
        "Acheter le nom de domaine avant d'avoir vérifié le reste. Avant de payer, vérifie que le nom est libre sur les réseaux sociaux que tu vas utiliser, qu'il n'appartient pas déjà à une marque déposée (tu peux faire une recherche sur la base de l'INPI), et qu'il ne ressemble pas trop à une boutique concurrente.",
      ] },
      { heading: "Le relier à ta boutique Shopify", paragraphs: [
        "Tu peux acheter ton domaine directement dans Shopify (c'est le plus simple, la connexion se fait toute seule) ou chez un registrar externe puis le connecter en suivant le guide de Shopify. Dans les deux cas, garde bien l'accès au compte où il est enregistré : c'est un élément important de ta marque.",
      ] },
      { heading: "Où acheter son nom de domaine pour Shopify ?", paragraphs: [
        "Tu peux l'acheter directement dans Shopify, ce qui le relie tout seul à ta boutique, ou chez un bureau d'enregistrement, puis le connecter en modifiant ses réglages DNS. Compare le prix de renouvellement, pas seulement celui de la première année.",
      ] },
      { heading: "Vérifier ton nom de domaine avant de l'acheter", paragraphs: ["Avant de payer, fais ces vérifications rapides :"], list: ["Le nom est libre en .com et en .fr (ou au moins dans l'extension que tu veux)", "Le nom d'utilisateur est disponible sur TikTok et Instagram", "Personne n'utilise déjà ce nom pour une marque proche (recherche sur le site de l'INPI)", "Le nom se dit et s'écrit sans hésitation quand tu le dis à voix haute", "Il ne contient pas le nom d'une marque connue ni le mot « Shopify »"] },
      { heading: "Relier ton domaine à Shopify, étape par étape", paragraphs: ["Si tu achètes le domaine directement dans Shopify, il est relié automatiquement. Si tu l'as acheté ailleurs :"], list: ["Dans Shopify, ouvre la partie Domaines et choisis de connecter un domaine existant", "Copie les informations demandées (enregistrements DNS)", "Colle-les dans l'espace de gestion de ton registraire", "Reviens dans Shopify pour vérifier la connexion (ça peut prendre un peu de temps)", "Choisis ton domaine comme adresse principale de la boutique"] },
      { heading: "Questions fréquentes sur le nom de domaine", paragraphs: [
        "Peut-on changer de nom de domaine plus tard ? Oui, mais il faut rediriger l'ancien vers le nouveau pour ne pas perdre les visiteurs et le référencement.",
        "Faut-il acheter plusieurs extensions ? Ce n'est pas obligatoire ; si ton nom compte beaucoup pour toi, prendre aussi le .fr ou le .com peut éviter qu'un autre le prenne.",
        "Le nom de domaine doit-il contenir le produit ? Non : un nom de marque court et facile à retenir vaut souvent mieux qu'une suite de mots-clés.",
        "Combien de temps pour que le domaine fonctionne ? Souvent rapidement, mais la propagation des réglages DNS peut prendre jusqu'à plusieurs heures. Shopify indique quand la connexion est vérifiée.",
        "Faut-il acheter le .com et le .fr ? Ce n'est pas obligatoire ; si tu vends surtout en France, le .fr ou le .com suffit. Prendre les deux évite qu'un autre utilise le même nom.",
      ] },
      { heading: "Trouver le nom avec Vigenia", paragraphs: [
        "Pas encore de nom ? Vigenia propose un nom de marque pour ta boutique quand il crée ton aperçu gratuit, et le site propose aussi un générateur de nom de boutique gratuit dans ses outils. Pense ensuite à vérifier que le domaine est disponible.",
      ] },
    ],
  },
  {
    slug: "page-a-propos-boutique-en-ligne",
    title: "Page « À propos » d'une boutique en ligne : quoi écrire, structure et exemple",
    excerpt: "Que mettre dans la page « À propos » de ta boutique en ligne ? La structure en 5 parties, un exemple complet, ce qu'il ne faut pas écrire (fausses histoires, promesses), où l'afficher sur Shopify et comment elle rassure avant un premier achat.",
    category: "Conversion",
    date: "2026-11-27",
    readingMinutes: 7,
    updated: "2026-12-02",
    links: [
      { href: "/questions/comment-ajouter-une-page-a-propos-sur-shopify", label: "Ajouter une page À propos sur Shopify" },
      { href: "/questions/comment-rendre-sa-boutique-en-ligne-digne-de-confiance", label: "Rendre sa boutique digne de confiance" },
      { href: "/questions/quelles-mentions-legales-mettre-sur-sa-boutique", label: "Les mentions légales d'une boutique" },
      { href: "/blog/obtenir-avis-clients-boutique-en-ligne", label: "Obtenir des avis clients" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : ta page « À propos » doit dire qui tu es, pourquoi tu as créé ta boutique, ce que tu vends et à qui, et comment te contacter. Quelques paragraphes sincères suffisent : elle rassure un visiteur qui hésite avant sa première commande.",
        "Avant d'acheter sur une boutique qu'il ne connaît pas, un client se pose une question simple : « Est-ce que je peux faire confiance à ce site ? ». La page « À propos » est souvent là où il va chercher la réponse.",
      ] },
      { heading: "À quoi sert la page « À propos »", paragraphs: [
        "Elle montre qu'il y a une vraie personne ou une vraie équipe derrière la boutique, explique pourquoi elle existe, et rassure sur le sérieux. Pas besoin d'un roman : quelques paragraphes sincères suffisent.",
      ] },
      { heading: "La structure simple à suivre", paragraphs: [], list: [
        "Qui tu es, en une ou deux phrases (tu n'es pas obligé de donner ton nom complet ni ton adresse)",
        "Pourquoi tu as lancé cette boutique : le problème que tu as voulu régler",
        "Ce que tu proposes et ce qui te distingue",
        "Tes engagements concrets : délais annoncés honnêtement, service client qui répond, produits vérifiés",
        "Comment te contacter",
      ] },
      { heading: "Un exemple", paragraphs: [
        "« Lueur Douce est née d'un constat simple : trouver une veilleuse douce pour la chambre d'un enfant, sans lumière agressive, était plus compliqué qu'il n'y paraît. On a testé plusieurs modèles avant de choisir celui qu'on propose aujourd'hui. On répond à chaque message sous 24 h, et on t'indique toujours le délai de livraison réel avant ta commande. »",
        "Cet exemple (inventé pour l'article) est court, concret, et ne promet rien d'impossible.",
      ] },
      { heading: "Ce qu'il ne faut pas faire", paragraphs: [], list: [
        "Inventer une histoire, des années d'expérience ou une équipe qui n'existe pas",
        "Mettre des chiffres ou des avis qu'on ne peut pas prouver",
        "Copier la page d'une autre boutique",
        "Écrire un texte générique qui pourrait être sur n'importe quel site",
      ] },
      { heading: "Où la mettre", paragraphs: [
        "Ajoute un lien vers ta page « À propos » dans le menu ou le pied de page de ta boutique. Tu peux aussi reprendre une phrase de ton histoire sur la page d'accueil ou la fiche produit : c'est souvent ce qui fait la différence avec une boutique « sans visage ».",
      ] },
      { heading: "Les questions auxquelles ta page doit répondre", paragraphs: ["Un visiteur qui ouvre ta page « À propos » cherche, sans le dire, des réponses à ces questions :"], list: ["Qui est derrière cette boutique ? Une vraie personne, une petite équipe ?", "Pourquoi cette boutique existe-t-elle ? Quel problème veut-elle régler ?", "Pourquoi ces produits et pas d'autres ? Comment sont-ils choisis ?", "Que se passe-t-il si j'ai un souci ? Comment vous joindre ?"] },
      { heading: "Le ton à adopter", paragraphs: ["Écris comme tu parlerais à un client en face de toi : simple, chaleureux, sans jargon. Une photo de toi ou de ton espace de travail aide beaucoup, si tu es à l'aise avec ça. Évite le style « leader du marché » quand tu démarres : la sincérité rassure davantage qu'une grande promesse."] },
      { heading: "Questions fréquentes sur la page « À propos »", paragraphs: [
        "Faut-il montrer son visage ? Ce n'est pas obligatoire, mais une vraie photo ou une vraie histoire rassure beaucoup plus qu'un texte générique.",
        "Quelle longueur pour une page À propos ? Quelques paragraphes suffisent : qui tu es, pourquoi tu as créé la boutique, ce que tu promets au client.",
        "Peut-on parler du dropshipping sur sa page À propos ? Tu n'es pas obligé d'expliquer ton organisation, mais tout ce que tu écris doit être vrai, notamment sur l'origine des produits et les délais.",
        "Faut-il montrer son visage sur la page À propos ? Ce n'est pas obligatoire. Une photo du produit, de ton atelier ou de ton bureau humanise déjà la boutique.",
        "Quelle longueur pour une page À propos ? Quelques paragraphes courts suffisent ; l'important est de répondre aux questions du visiteur, pas d'écrire beaucoup.",
      ] },
      { heading: "Avec Vigenia", paragraphs: [
        "Quand Vigenia crée ta boutique Shopify, l'IA prépare les pages importantes et les textes rassurants à partir de ton produit et de ta cible. Tu les relis et tu ajoutes ta touche personnelle : c'est elle qui donne confiance. L'aperçu est gratuit sur vigenia.com.",
      ] },
    ],
  },
  {
    slug: "shopify-c-est-quoi",
    title: "Shopify, c'est quoi ? Définition, fonctionnement, prix et avis pour débutant",
    excerpt: "Shopify, c'est quoi ? La plateforme qui permet de créer une boutique en ligne sans coder : ce qu'elle fait, comment elle marche étape par étape, ce qu'elle coûte, ses avantages et limites, les alternatives, et si c'est fait pour toi.",
    category: "Shopify",
    date: "2026-11-26",
    readingMinutes: 9,
    updated: "2026-12-02",
    links: [
      { href: "/blog/combien-coute-boutique-shopify", label: "Prix Shopify : tous les frais d'une boutique" },
      { href: "/questions/est-ce-que-shopify-est-payant", label: "Est-ce que Shopify est payant ?" },
      { href: "/questions/quel-theme-shopify-choisir-pour-debuter", label: "Quel thème Shopify choisir pour débuter ?" },
      { href: "/questions/amazon-ou-boutique-shopify-que-choisir", label: "Amazon ou boutique Shopify : que choisir ?" },
      { href: "/blog/creer-boutique-shopify-etapes", label: "Créer une boutique Shopify en 7 étapes" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : Shopify est un service en ligne, payé par abonnement, qui te donne tout pour vendre sur ta propre boutique : le site, l'hébergement, le paiement, la gestion des commandes et des applications, sans écrire de code. Tu gardes ta marque, tes clients et tes ventes.",
        "Si tu t'intéresses au e-commerce, tu as forcément entendu parler de Shopify. Mais concrètement, c'est quoi ? Un site ? Une appli ? Un hébergeur ? Voici une explication simple, sans jargon.",
      ] },
      { heading: "Shopify en une phrase", paragraphs: [
        "Shopify est une plateforme en ligne qui te permet de créer ta propre boutique sur internet, de vendre des produits et d'encaisser les paiements, sans savoir coder. C'est une entreprise canadienne, utilisée par des vendeurs du monde entier, des débutants aux grandes marques.",
      ] },
      { heading: "Ce que Shopify fait pour toi", paragraphs: ["En t'inscrivant, tu obtiens tout ce qu'il faut pour vendre :"], list: [
        "Ta boutique en ligne, avec une adresse web, hébergée et sécurisée",
        "Des thèmes (modèles de design) que tu personnalises",
        "Un système de paiement pour encaisser par carte",
        "La gestion des commandes, des clients et des stocks",
        "Des applications pour ajouter des fonctions (avis, e-mails, dropshipping…)",
        "Une appli mobile pour suivre tes ventes depuis ton téléphone",
      ] },
      { heading: "Comment ça marche, concrètement", paragraphs: ["Le parcours classique :"], list: [
        "Tu crées un compte sur Shopify et tu choisis un nom de boutique",
        "Tu choisis un thème et tu le personnalises (couleurs, logo, textes)",
        "Tu ajoutes tes produits : photos, description, prix",
        "Tu crées les pages importantes : contact, livraison, conditions de vente, mentions légales",
        "Tu configures les paiements et la livraison",
        "Tu publies ta boutique et tu commences à la faire connaître",
      ] },
      { heading: "Ce qu'il faut prévoir", paragraphs: [
        "Shopify fonctionne avec un abonnement mensuel, auquel s'ajoutent des frais sur chaque paiement et, parfois, le prix de certaines applications ou d'un thème premium. Les tarifs changent régulièrement : vérifie toujours les prix à jour directement sur le site de Shopify avant de te lancer.",
        "Le temps est aussi un coût : créer une boutique propre (design, textes, photos, pages) peut prendre plusieurs jours quand on débute.",
      ] },
      { heading: "Les avantages", paragraphs: ["Pourquoi tant de vendeurs choisissent Shopify :"], list: [
        "Pas besoin de coder ni de gérer un serveur",
        "Le paiement et la sécurité sont gérés pour toi",
        "Beaucoup de thèmes et d'applications",
        "Une boutique qui fonctionne bien sur téléphone",
        "Beaucoup de tutoriels et d'aide disponibles",
      ] },
      { heading: "Les limites", paragraphs: ["Shopify n'est pas parfait :"], list: [
        "Un abonnement à payer chaque mois, même quand tu ne vends pas encore",
        "Les applications payantes peuvent vite s'additionner",
        "Une boutique « par défaut » ressemble à beaucoup d'autres : il faut la personnaliser pour inspirer confiance",
      ] },
      { heading: "Shopify, c'est fait pour toi si…", paragraphs: [
        "Tu veux vendre des produits physiques (en stock ou en dropshipping) et tu veux une boutique sérieuse, que tu contrôles, sans dépendre d'une plateforme comme Vinted ou Etsy. Si tu veux juste vendre quelques objets d'occasion, une plateforme de vente entre particuliers sera plus simple.",
      ] },
      { heading: "Shopify est-il gratuit ?", paragraphs: [
        "Shopify propose en général une période d'essai, puis un abonnement mensuel pour garder la boutique en ligne et vendre. Les formules et les prix changent : vérifie-les sur le site officiel de Shopify. Le détail des coûts à prévoir est dans notre guide Combien coûte une boutique Shopify.",
      ] },
      { heading: "Shopify ou une place de marché (Amazon, Etsy) : la différence", paragraphs: ["Sur une place de marché, tu vends dans la boutique de quelqu'un d'autre : les clients sont déjà là, mais tu suis ses règles, tu partages ta page avec des concurrents et tu ne gardes pas vraiment le lien avec tes clients.", "Avec Shopify, la boutique est à toi : ton nom, ton design, tes règles et tes clients. En contrepartie, c'est à toi de faire venir les visiteurs. Beaucoup de vendeurs combinent les deux : une boutique Shopify comme base, et une place de marché comme canal en plus."] },
      { heading: "Les alternatives à Shopify", paragraphs: ["D'autres solutions existent, chacune avec son style :"], list: ["Des créateurs de sites tout-en-un, plus orientés vitrine, avec une partie boutique", "Des solutions libres à installer soi-même, plus souples mais plus techniques", "Les places de marché, pour vendre sans créer de site", "Les plateformes spécialisées (créations, produits numériques)"] },
      { heading: "Ce qu'il faut savoir avant de s'inscrire", paragraphs: ["Garde ces points en tête avant d'ouvrir ton compte :"], list: ["Les tarifs et les offres d'essai sont sur la page officielle de Shopify, et ils changent", "Les applications payantes s'ajoutent à l'abonnement", "Il faut un statut pour vendre régulièrement (service-public.fr)", "Ta boutique doit avoir ses pages légales avant d'ouvrir", "Tu peux préparer la boutique avec un mot de passe et ne l'ouvrir qu'une fois prête"] },
      { heading: "Questions fréquentes sur Shopify", paragraphs: [
        "Faut-il savoir coder pour utiliser Shopify ? Non : tout se fait depuis l'administration, avec des thèmes et un éditeur visuel.",
        "Peut-on faire du dropshipping avec Shopify ? Oui, c'est l'une des plateformes les plus utilisées pour ça, grâce aux applications qui relient la boutique aux fournisseurs.",
        "Shopify ou Wix ? Shopify est pensé d'abord pour vendre ; Wix est plus généraliste. Notre comparatif détaille les différences.",
        "Shopify est-il fait pour un débutant ? Oui : il se règle avec des menus, sans code, et des milliers de tutoriels existent. Le plus dur n'est pas l'outil, c'est de choisir le bon produit et de trouver ses clients.",
        "Peut-on utiliser Shopify en français ? Oui, l'interface et la boutique peuvent être en français, et tu peux aussi traduire ta boutique dans d'autres langues.",
      ] },
      { heading: "Créer ta boutique Shopify plus vite avec Vigenia", paragraphs: [
        "L'étape la plus longue, c'est souvent de transformer une boutique vide en boutique qui donne envie d'acheter. Vigenia crée ta boutique Shopify avec l'IA : nom, design, textes, photos et fiche produit, à partir de ton idée ou du lien de ton produit. L'aperçu est gratuit sur vigenia.com.",
      ] },
    ],
  },
  {
    slug: "idee-business-en-ligne",
    title: "Idée de business en ligne : 8 idées réalistes pour débuter en 2026 (et comment choisir)",
    excerpt: "Quelle idée de business en ligne choisir quand on débute ? 8 idées réalistes (boutique, dropshipping, créations, impression à la demande, produits numériques, seconde main, services, contenu), ce qu'elles demandent vraiment, un comparatif et une méthode pour choisir.",
    category: "Guide",
    date: "2026-11-26",
    readingMinutes: 9,
    updated: "2026-12-02",
    links: [
      { href: "/blog/vendre-en-ligne-sans-stock", label: "Vendre en ligne sans stock : 4 façons" },
      { href: "/blog/creer-boutique-en-ligne-debutant", label: "Créer sa boutique en ligne quand on débute" },
      { href: "/questions/quels-outils-d-ia-utiliser-pour-un-business-en-ligne", label: "Quels outils d'IA pour un business en ligne ?" },
      { href: "/blog/boutique-en-ligne-rentable", label: "Une boutique en ligne, c'est rentable ?" },
      { href: "/quiz", label: "Le quiz Vigenia pour trouver ton produit" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : pour débuter un business en ligne avec peu d'argent, les pistes les plus réalistes sont une boutique avec un produit, le dropshipping, l'impression à la demande ou les produits numériques. Choisis selon ton budget, ton temps et ce que tu sais faire, puis teste vite à petite échelle.",
        "Sur internet, on voit passer des centaines d'« idées de business » qui promettent de l'argent facile. La vérité : aucun business n'est facile, et aucun n'est garanti. Mais certains sont beaucoup plus accessibles que d'autres quand on débute avec peu d'argent.",
        "Voici 8 idées réalistes, avec ce qu'elles demandent vraiment.",
      ] },
      { heading: "1. Une boutique en ligne avec un produit", paragraphs: [
        "Tu choisis un produit qui règle un problème, tu crées ta boutique et tu le fais connaître avec des vidéos. Ça demande de trouver un bon produit, un fournisseur fiable et de la régularité sur les réseaux.",
      ] },
      { heading: "2. Le dropshipping", paragraphs: [
        "Une variante de la boutique en ligne, sans stock : ton fournisseur envoie les colis à tes clients. Peu d'argent au départ, mais des marges souvent plus faibles et des délais à bien gérer.",
      ] },
      { heading: "3. Vendre tes créations", paragraphs: [
        "Bijoux, bougies, illustrations, vêtements customisés : si tu fabriques quelque chose, tu peux le vendre en ligne. Ton histoire et ton savoir-faire deviennent ton meilleur argument.",
      ] },
      { heading: "4. L'impression à la demande", paragraphs: [
        "Tu crées des designs et un imprimeur fabrique t-shirts, mugs ou affiches à chaque commande. Idéal si tu as une communauté ou un univers original. Attention aux droits : jamais de logos ou de personnages qui ne t'appartiennent pas.",
      ] },
      { heading: "5. Les produits numériques", paragraphs: [
        "Guides, modèles, fichiers à imprimer : tu crées une fois, tu vends sans livraison. Il faut une vraie compétence à partager.",
      ] },
      { heading: "6. Le revendeur de seconde main", paragraphs: [
        "Acheter des objets d'occasion (vêtements, jeux, électronique) et les revendre plus cher après les avoir nettoyés et bien photographiés. Ça demande du temps et de l'œil, et il faut se renseigner sur les règles quand l'activité devient régulière.",
      ] },
      { heading: "7. Les services en ligne", paragraphs: [
        "Montage vidéo, design, gestion de réseaux sociaux, rédaction : si tu sais faire quelque chose, d'autres sont prêts à payer pour gagner du temps. Pas de stock, mais tu échanges ton temps contre de l'argent.",
      ] },
      { heading: "8. Créer du contenu", paragraphs: [
        "Vidéos, blog, newsletter sur un sujet qui te passionne. C'est souvent long avant de gagner quoi que ce soit, mais l'audience que tu construis peut ensuite servir à vendre tes propres produits.",
      ] },
      { heading: "Comment choisir la tienne", paragraphs: ["Pose-toi ces 4 questions :"], list: [
        "Combien d'argent puis-je mettre au départ sans me mettre en difficulté ?",
        "Combien de temps par semaine puis-je vraiment y consacrer ?",
        "Qu'est-ce que je sais déjà faire, ou qu'est-ce qui m'intéresse vraiment ?",
        "Est-ce que je suis prêt à me montrer (vidéos, réseaux) pour faire connaître mon business ?",
      ] },
      { heading: "Avant de te lancer", paragraphs: [
        "Quel que soit ton choix, renseigne-toi sur le statut à prendre pour vendre régulièrement (souvent la micro-entreprise en France) et sur les règles de ton activité. Si tu es mineur, parles-en avec tes parents : certaines démarches demandent leur accord.",
      ] },
      { heading: "Comparatif rapide des 8 idées", paragraphs: ["Pour t'aider à comparer d'un coup d'œil :"], list: ["Boutique avec stock : plus de contrôle, mais il faut avancer l'argent du stock", "Dropshipping : peu d'argent au départ, marges plus fines, délais à surveiller", "Tes créations : une vraie différence, mais ton temps de fabrication limite les ventes", "Impression à la demande : tes designs sans stock, marge par article plus faible", "Produits numériques : aucun envoi, mais il faut une vraie expertise à transmettre", "Seconde main : démarrage facile, beaucoup de temps passé à trouver et photographier", "Services en ligne : des clients vite si tu as une compétence, mais c'est ton temps que tu vends", "Contenu : très long à démarrer, puis il soutient tous les autres modèles"] },
      { heading: "Les erreurs quand on choisit son business en ligne", paragraphs: ["Elles font perdre des mois :"], list: ["Choisir l'idée qui promet le plus de gains sur les réseaux, plutôt que celle qui te correspond", "Changer d'idée toutes les deux semaines sans en tester aucune jusqu'au bout", "Payer une formation chère avant d'avoir fait un premier test", "Oublier le statut et les règles de la vente en ligne"] },
      { heading: "Questions fréquentes sur les idées de business en ligne", paragraphs: [
        "Quel business en ligne lancer sans argent ? Les services en ligne et le contenu demandent surtout du temps ; une boutique en dropshipping demande un petit budget pour l'abonnement de la plateforme et un échantillon.",
        "Quel business en ligne quand on est jeune ? Une petite boutique ou la revente sont de bons débuts ; si tu es mineur, l'activité et les paiements doivent être déclarés au nom d'un adulte responsable.",
        "Comment savoir si une idée est bonne ? Teste-la vite et à petite échelle : quelques vidéos, une page simple, et regarde si des gens posent des questions ou achètent.",
        "Quel business en ligne lancer sans argent ? Les services et le contenu demandent surtout du temps ; une boutique en dropshipping ou en impression à la demande demande peu d'argent au départ, mais pas zéro (abonnement, échantillon).",
        "Peut-on lancer un business en ligne à côté de ses études ou de son travail ? Oui, beaucoup commencent ainsi ; choisis un modèle qui ne demande pas de répondre à toute heure, et organise des créneaux fixes chaque semaine.",
      ] },
      { heading: "Si tu choisis la boutique en ligne", paragraphs: [
        "Pour les idées 1 à 4, Vigenia peut te faire gagner beaucoup de temps : le quiz te propose des produits si tu n'as pas encore d'idée, puis l'IA crée l'aperçu de ta boutique Shopify gratuitement. Tu trouveras aussi 72 idées de produits sur vigenia.com/idees-produits.",
      ] },
    ],
  },
  {
    slug: "boutique-en-ligne-rentable",
    title: "Une boutique en ligne, c'est rentable ? La réponse honnête, avec le calcul pas à pas",
    excerpt: "Une boutique en ligne est-elle rentable quand on débute ? La différence entre chiffre d'affaires et bénéfice, le calcul de la marge par produit puis par mois, ce qui rend une boutique rentable, les erreurs qui coûtent cher et le temps à prévoir.",
    category: "Guide",
    date: "2026-11-26",
    readingMinutes: 8,
    updated: "2026-12-02",
    links: [
      { href: "/blog/calculer-prix-de-vente-dropshipping", label: "Calculer son prix de vente en dropshipping" },
      { href: "/questions/le-dropshipping-est-il-encore-rentable", label: "Le dropshipping est-il encore rentable ?" },
      { href: "/questions/comment-fixer-son-prix-en-dropshipping", label: "Comment fixer son prix ?" },
      { href: "/blog/combien-coute-boutique-shopify", label: "Prix Shopify : tous les frais" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : une boutique en ligne peut être rentable, mais rien n'est garanti. Elle l'est quand chaque vente laisse une vraie marge après le produit, la livraison, les frais de paiement et la publicité, et quand les ventes du mois couvrent tes frais fixes. Fais le calcul avant de dépenser.",
        "« Est-ce que c'est rentable ? » C'est la bonne question à se poser avant de lancer une boutique en ligne. La réponse honnête : ça peut l'être, mais ce n'est jamais automatique. Beaucoup de boutiques ne gagnent rien, souvent pour les mêmes raisons. Voici comment savoir si la tienne a une chance.",
      ] },
      { heading: "Chiffre d'affaires n'est pas bénéfice", paragraphs: [
        "C'est l'erreur la plus courante. Si tu vends un produit 30 €, tu ne gagnes pas 30 €. Il faut retirer le prix d'achat du produit, la livraison, les frais de paiement, les abonnements (boutique, applications), la publicité, et une réserve pour les retours et les colis perdus. Ce qui reste, c'est ton bénéfice.",
      ] },
      { heading: "Le calcul à faire avant de te lancer", paragraphs: ["Pour un produit, fais ce calcul simple :"], list: [
        "Prix de vente",
        "moins le prix d'achat du produit",
        "moins la livraison",
        "moins les frais de paiement",
        "moins le coût moyen pour obtenir une vente (publicité ou temps passé)",
        "= ta marge par vente",
      ] },
      { heading: "Puis le calcul du mois", paragraphs: [
        "Prends ta marge par vente, multiplie-la par le nombre de ventes que tu penses faire dans le mois, puis retire tes frais fixes (abonnements, applications). Si le résultat est négatif avec des hypothèses raisonnables, change quelque chose avant de te lancer : le produit, le prix ou ta façon de trouver des clients.",
      ] },
      { heading: "Ce qui rend une boutique rentable", paragraphs: ["Les boutiques qui gagnent de l'argent ont souvent ces points en commun :"], list: [
        "Un produit avec une vraie marge, pas un produit vendu à peine plus cher qu'à l'achat",
        "Une boutique qui inspire confiance, ce qui fait acheter plus de visiteurs",
        "Des clients trouvés sans trop dépenser : vidéos, contenu, bouche-à-oreille",
        "Des offres qui augmentent le panier moyen, comme les lots de 2 ou 3",
        "Des clients satisfaits qui reviennent et recommandent",
      ] },
      { heading: "Les erreurs qui font perdre de l'argent", paragraphs: ["À éviter absolument :"], list: [
        "Lancer de la publicité payante avant d'avoir vérifié que la boutique convertit",
        "Vendre trop bas pour « être le moins cher »",
        "Oublier les frais cachés dans le calcul",
        "Promettre des délais de livraison qu'on ne peut pas tenir",
        "Abandonner après une semaine sans avoir testé plusieurs vidéos ou angles",
      ] },
      { heading: "Combien de temps avant d'être rentable ?", paragraphs: [
        "Personne ne peut te donner un délai sérieux : ça dépend du produit, du temps que tu y consacres et de ta façon de trouver des clients. Méfie-toi de ceux qui promettent des résultats rapides. Fixe-toi plutôt un budget et une durée de test, et décide ensuite selon les chiffres réels.",
      ] },
      { heading: "Exemple de calcul de rentabilité", paragraphs: [
        "Prends ton prix de vente, retire le coût du produit, la livraison, les frais de paiement et la TVA si tu y es soumis : il te reste ta marge par vente. Divise ensuite tes frais fixes du mois (abonnements, outils) par cette marge pour savoir combien de ventes il faut pour ne pas perdre d'argent. Fais le calcul avec tes vrais chiffres, pas des estimations optimistes.",
      ] },
      { heading: "Le seuil de rentabilité, expliqué simplement", paragraphs: ["Ton seuil de rentabilité, c'est le nombre de ventes par mois à partir duquel tu ne perds plus d'argent. Pour le trouver, additionne tes frais fixes du mois (abonnement, applications, domaine divisé par 12), puis divise par la marge que te laisse une vente.", "Si ce nombre te paraît impossible à atteindre au début, deux leviers : augmenter la marge par vente (prix, lots, fournisseur) ou réduire les frais fixes (moins d'applications)."] },
      { heading: "Les leviers pour améliorer ta rentabilité", paragraphs: ["Avant de chercher plus de visiteurs, regarde ce que rapporte déjà chaque visiteur :"], list: ["Proposer des lots (2 ou 3 produits) pour augmenter le panier moyen", "Négocier ou comparer les fournisseurs une fois que le produit se vend", "Améliorer la fiche produit pour convertir plus de visiteurs", "Faire revenir les clients avec des e-mails et des produits complémentaires", "Couper les dépenses qui ne rapportent rien (applications, publicités non rentables)"] },
      { heading: "Questions fréquentes sur la rentabilité", paragraphs: [
        "Quelle marge viser par produit ? Assez pour payer la publicité et les imprévus : une marge trop faible ne laisse aucune place à l'erreur.",
        "Une boutique peut-elle être rentable sans publicité ? Oui, si tu trouves des clients par les réseaux, le bouche-à-oreille ou Google, mais c'est souvent plus lent.",
        "Quand faut-il arrêter un produit ? Quand, après un vrai test, il ne se vend pas ou ne laisse pas de marge : change d'angle ou de produit plutôt que d'insister.",
        "Quelle marge viser sur une boutique en ligne ? Il n'y a pas de chiffre universel : vise une marge qui couvre la publicité nécessaire pour trouver un client et qui te laisse encore un bénéfice. Fais le calcul produit par produit.",
        "Peut-on être rentable sans publicité payante ? Oui, avec du contenu gratuit (vidéos courtes, Google), mais ça demande plus de temps et de régularité avant de voir les premières ventes.",
      ] },
      { heading: "Réduire le coût de départ avec Vigenia", paragraphs: [
        "Moins tu dépenses pour créer ta boutique, plus vite tu peux devenir rentable. Vigenia crée ta boutique Shopify avec l'IA au lieu de payer une agence ou un freelance, et tu peux voir l'aperçu gratuitement sur vigenia.com avant de décider.",
      ] },
    ],
  },
  {
    slug: "vendre-en-ligne-sans-stock",
    title: "Vendre en ligne sans stock : les 4 méthodes pour débuter (dropshipping, impression, numérique, précommande)",
    excerpt: "Comment vendre en ligne sans stock ? Les 4 méthodes (dropshipping, impression à la demande, produits numériques, précommande), comment chacune fonctionne, un comparatif, les règles à respecter et comment choisir selon ton profil.",
    category: "Guide",
    date: "2026-11-26",
    readingMinutes: 8,
    updated: "2026-12-02",
    links: [
      { href: "/blog/dropshipping-c-est-quoi", label: "Le dropshipping, c'est quoi ?" },
      { href: "/questions/dropshipping-ou-print-on-demand-que-choisir", label: "Dropshipping ou print on demand ?" },
      { href: "/questions/comment-commencer-le-dropshipping-sans-argent", label: "Commencer le dropshipping sans argent" },
      { href: "/blog/idee-business-en-ligne", label: "8 idées de business en ligne" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : pour vendre en ligne sans stock, tu peux faire expédier tes produits par un fournisseur (dropshipping), faire imprimer tes designs à chaque commande (impression à la demande), vendre des produits numériques, ou vendre en précommande avant de fabriquer. Dans tous les cas, tu restes le vendeur responsable.",
        "Acheter du stock avant d'avoir vendu quoi que ce soit, c'est le plus gros risque quand on lance une boutique : si le produit ne plaît pas, l'argent est bloqué dans des cartons.",
        "Heureusement, il existe plusieurs façons de vendre en ligne sans stock. Chacune a ses avantages et ses limites. Voici les 4 principales, expliquées simplement.",
      ] },
      { heading: "1. Le dropshipping", paragraphs: [
        "Tu vends un produit sur ta boutique, et c'est ton fournisseur qui l'envoie directement à ton client. Tu ne paies le produit qu'après l'avoir vendu.",
        "C'est la méthode la plus connue pour débuter. Ses limites : les délais de livraison peuvent être longs selon le fournisseur, tu ne contrôles pas l'emballage, et beaucoup de vendeurs proposent les mêmes produits. Commande toujours un échantillon avant de vendre.",
      ] },
      { heading: "2. L'impression à la demande", paragraphs: [
        "Tu crées des designs (t-shirts, sweats, mugs, affiches, coques…) et un imprimeur les fabrique seulement quand un client commande, puis les envoie.",
        "C'est idéal si tu as une communauté, un humour ou un univers à toi. La difficulté : les marges sont souvent plus serrées, et il faut des designs vraiment originaux pour se démarquer. Attention à ne jamais utiliser de logos, de personnages ou d'images qui ne t'appartiennent pas.",
      ] },
      { heading: "3. Les produits numériques", paragraphs: [
        "Guides, modèles, fichiers à imprimer, presets photo, formations : tu crées le produit une fois, et tu peux le vendre autant de fois que tu veux, sans livraison.",
        "C'est la méthode avec le moins de frais, mais il faut une vraie compétence à partager et du temps pour créer un produit de qualité. Les clients achètent surtout quand ils te font déjà confiance.",
      ] },
      { heading: "4. La précommande", paragraphs: [
        "Tu présentes ton produit, tu prends les commandes, puis tu fais fabriquer ou tu achètes la quantité vendue. C'est utile pour tester une idée avant de commander un gros stock.",
        "Il faut être très clair avec tes clients sur la date de livraison prévue. Une précommande qui arrive en retard sans explication, c'est des remboursements et de mauvais avis.",
      ] },
      { heading: "Laquelle choisir ?", paragraphs: ["Pour t'aider à décider :"], list: [
        "Tu veux tester des produits rapidement : le dropshipping",
        "Tu as une communauté ou un univers créatif : l'impression à la demande",
        "Tu as une compétence à partager : les produits numériques",
        "Tu as un produit à toi mais pas le budget pour un stock : la précommande",
      ] },
      { heading: "Ce qui ne change pas, quelle que soit la méthode", paragraphs: [
        "Sans stock ou pas, tu restes un vendeur : il te faut une boutique qui inspire confiance, des prix qui te laissent une marge, des délais annoncés honnêtement, et un statut pour vendre régulièrement. Et surtout, il faut faire connaître ton produit : vidéos, réseaux sociaux, bouche-à-oreille.",
        "Tu cherches encore quoi vendre ? Jette un œil aux 72 idées de produits classées par univers sur vigenia.com/idees-produits.",
      ] },
      { heading: "Les étapes communes pour démarrer sans stock", paragraphs: ["Quelle que soit la méthode choisie, l'ordre est le même :"], list: ["Choisir un produit ou un thème et un public précis", "Trouver le fournisseur, l'imprimeur ou l'outil de vente numérique", "Commander un échantillon (sauf numérique) pour vérifier la qualité", "Créer une boutique claire avec des délais honnêtes", "Faire connaître la boutique et mesurer ce qui marche"] },
      { heading: "Les risques de la vente sans stock", paragraphs: ["Ne pas avoir de stock réduit le risque financier, mais en crée d'autres : tu dépends de ton fournisseur pour la qualité et les délais, tu découvres parfois un problème en même temps que ton client, et la marge est souvent plus fine. La parade : un échantillon, un fournisseur de secours, et une communication honnête sur les délais."] },
      { heading: "Questions fréquentes sur la vente sans stock", paragraphs: [
        "Est-ce légal de vendre sans stock ? Oui, le dropshipping et l'impression à la demande sont légaux, à condition de respecter les règles de la vente en ligne (informations, délais, droit de rétractation).",
        "Quels sont les risques ? Les délais de livraison, la qualité variable et les ruptures chez le fournisseur : commande un échantillon et garde un fournisseur de secours.",
        "Peut-on passer au stock plus tard ? Oui : quand un produit se vend régulièrement, un petit stock permet souvent de livrer plus vite et d'améliorer la marge.",
        "Quelle méthode sans stock est la plus simple pour débuter ? Le dropshipping et l'impression à la demande sont les plus courants ; les produits numériques sont simples à livrer mais demandent une vraie compétence à transmettre.",
        "La précommande est-elle légale ? Oui, si tu annonces clairement la date de livraison prévue avant le paiement et que tu la respectes ; sinon ton client a des recours.",
      ] },
      { heading: "Comment Vigenia peut t'aider", paragraphs: [
        "Vigenia crée ta boutique Shopify avec l'IA : tu décris ton produit ou tu colles le lien de ton fournisseur, et tu obtiens un aperçu gratuit avec le nom, le design, les textes et les photos. C'est fait pour le dropshipping comme pour tes propres produits.",
      ] },
    ],
  },
  {
    slug: "creer-boutique-en-ligne-debutant",
    title: "Créer sa boutique en ligne quand on débute : le guide complet, étape par étape (2026)",
    excerpt: "Comment créer sa boutique en ligne quand on débute ? Les 8 étapes dans l'ordre, de l'idée à la première commande : choisir son produit et son fournisseur, sa plateforme, créer les pages, fixer ses prix, se mettre en règle et trouver ses premiers clients. Avec le budget à prévoir et les erreurs de débutant à éviter.",
    category: "Guide",
    date: "2026-11-26",
    updated: "2026-12-02",
    readingMinutes: 11,
    links: [
      { href: "/blog/quoi-vendre-en-ligne", label: "Quoi vendre en ligne quand on débute ?" },
      { href: "/blog/creer-boutique-shopify-etapes", label: "Créer une boutique Shopify : les 7 étapes qui comptent" },
      { href: "/questions/quelles-pages-faut-il-sur-une-boutique-en-ligne", label: "Quelles pages faut-il sur une boutique en ligne ?" },
      { href: "/questions/comment-creer-une-boutique-en-ligne-gratuitement", label: "Peut-on créer une boutique en ligne gratuitement ?" },
      { href: "/blog/trouver-premiers-clients-boutique-en-ligne", label: "Trouver ses premiers clients" },
    ],
    sections: [
      { paragraphs: [
          "Pour créer ta boutique en ligne quand tu débutes, avance dans cet ordre : choisis un seul produit, trouve un fournisseur fiable, ouvre ta boutique sur une plateforme simple comme Shopify, crée les pages essentielles, fixe un prix qui couvre tous tes frais, mets-toi en règle, puis fais connaître ta boutique avec des vidéos. Tu n'as besoin ni de savoir coder, ni d'un gros budget.",
          "Le plus dur, quand on commence, c'est de ne pas se perdre entre les vidéos, les outils et les conseils contradictoires. Ce guide reprend chaque étape en détail, avec ce qu'il faut faire, ce qu'il faut éviter et combien de temps prévoir. Avance une étape à la fois.",
        ] },
      { heading: "Les 8 étapes en un coup d'œil", paragraphs: [
          "Garde cette liste sous la main et coche au fur et à mesure :",
        ], list: [
          "Choisir ce que tu vas vendre",
          "Trouver ton fournisseur et commander un échantillon",
          "Choisir ta plateforme de boutique",
          "Créer les pages essentielles",
          "Fixer tes prix",
          "Te mettre en règle",
          "Trouver tes premiers clients",
          "Analyser et améliorer chaque semaine",
        ] },
      { heading: "Étape 1 : choisir ce que tu vas vendre", paragraphs: [
          "Commence par un seul produit, ou une petite gamme autour d'un même univers. Un bon premier produit règle un petit problème ou fait plaisir, se comprend en quelques secondes de vidéo, se livre facilement, et te laisse une marge correcte une fois tous les frais payés.",
          "Évite au début les produits de marque ou sous licence (ce sont souvent des contrefaçons), les produits lourds ou fragiles, et ceux qui promettent un effet sur la santé. Notre article « Quoi vendre en ligne quand on débute ? » détaille la méthode, et la page Idées de produits de Vigenia propose des idées classées par univers.",
        ] },
      { heading: "Étape 2 : trouver ton fournisseur", paragraphs: [
          "Selon ton modèle, tu travailleras avec un fournisseur en dropshipping, un grossiste, un service d'impression à la demande, ou tu fabriqueras toi-même. Quel que soit le choix, commande un échantillon : c'est le seul moyen de vérifier la qualité réelle, l'emballage et le vrai délai de livraison.",
          "Regarde aussi comment le fournisseur réagit quand tu lui poses une question : un fournisseur qui répond vite et clairement avant la vente sera plus simple à gérer le jour où un colis se perd.",
        ] },
      { heading: "Étape 3 : choisir ta plateforme", paragraphs: [
          "Shopify est la plateforme la plus utilisée pour vendre en ligne : elle gère l'hébergement, le paiement, les commandes et les e-mails aux clients, sans écrire une ligne de code. D'autres solutions existent ; pour un débutant, l'important est d'en choisir une simple et de s'y tenir plutôt que de changer tous les mois.",
          "Vérifie toujours les tarifs à jour sur le site officiel de la plateforme : ils changent régulièrement. On détaille tous les frais de Shopify dans notre guide sur le prix d'une boutique Shopify.",
        ] },
      { heading: "Étape 4 : créer les pages essentielles", paragraphs: [
          "Une boutique qui inspire confiance a au minimum :",
        ], list: [
          "Une page d'accueil claire : ce que tu vends, pour qui, et pourquoi c'est utile",
          "Une fiche produit complète : plusieurs photos, une description simple, le prix, les délais de livraison et une FAQ",
          "Une page contact avec une vraie adresse e-mail, et une page À propos",
          "Les pages légales : mentions légales, conditions générales de vente, politique de retour, confidentialité",
        ] },
      { heading: "Étape 5 : fixer tes prix", paragraphs: [
          "Ton prix doit couvrir le produit, la livraison, les frais de paiement, les retours éventuels et la publicité, puis te laisser une marge. L'erreur la plus fréquente des débutants est de vendre trop bas : ils ont des ventes, mais ne gagnent rien.",
          "Calcule d'abord ce que te coûte une vente, tout compris, puis place ton prix au-dessus en regardant ce que proposent les autres vendeurs. Notre article sur le calcul du prix de vente en dropshipping t'explique la méthode pas à pas.",
        ] },
      { heading: "Étape 6 : te mettre en règle", paragraphs: [
          "Pour vendre régulièrement en France, il te faut un statut (souvent la micro-entreprise pour démarrer) et tu dois respecter les règles de la vente en ligne : prix et délais clairs, droit de rétractation de tes clients, produits conformes aux normes européennes. Les démarches officielles sont expliquées sur service-public.fr.",
          "Si tu es mineur, renseigne-toi avant de lancer : certaines démarches demandent l'accord de tes parents. En cas de doute sur ta situation, demande à un organisme officiel ou à un comptable.",
        ] },
      { heading: "Étape 7 : trouver tes premiers clients", paragraphs: [
          "Une boutique sans visiteurs ne vend rien. Les pistes les plus simples pour commencer :",
        ], list: [
          "Des vidéos courtes sur TikTok et Instagram qui montrent ton produit en action, avec le lien de ta boutique en bio",
          "Ton entourage et les groupes en ligne autour de ton univers, sans spammer",
          "Des contenus utiles (conseils, comparatifs) pour être trouvé sur Google dans la durée",
          "La publicité payante, seulement quand ta boutique est testée et ta marge calculée",
        ] },
      { heading: "Étape 8 : analyser et améliorer", paragraphs: [
          "Chaque semaine, regarde trois choses : combien de visiteurs arrivent, combien ajoutent au panier, combien achètent. Si les visiteurs partent sans rien ajouter, travaille ta fiche produit ; s'ils ajoutent au panier sans payer, regarde la livraison et la confiance. Change une seule chose à la fois pour savoir ce qui marche.",
        ] },
      { heading: "Combien coûte la création d'une boutique en ligne ?", paragraphs: [
          "Pour une première boutique, le budget tient en quelques postes : l'abonnement de la plateforme, un nom de domaine, un ou deux échantillons, et éventuellement de la publicité. Tu peux commencer avec un thème gratuit et des applications gratuites, puis investir seulement quand ton produit commence à se vendre.",
          "Si tu fais créer ta boutique, ajoute le prix de la création : une agence ou un freelance fait un devis selon le travail, et avec Vigenia l'aperçu est gratuit puis la boutique se débloque à 39 € une fois.",
        ] },
      { heading: "Peut-on créer une boutique en ligne gratuitement ?", paragraphs: [
          "Tu peux préparer ta boutique sans rien payer : les plateformes proposent souvent une période d'essai, les thèmes de base sont gratuits, et l'aperçu de Vigenia est gratuit. Mais pour vendre dans la durée, il faut payer au minimum l'abonnement de la plateforme. Méfie-toi des offres présentées comme entièrement gratuites qui se rattrapent sur des commissions élevées ou des options cachées.",
        ] },
      { heading: "Les erreurs de débutant à éviter", paragraphs: [
          "Ce sont elles qui font abandonner le plus de boutiques :",
        ], list: [
          "Passer des semaines sur le design avant d'avoir choisi son produit",
          "Ne jamais commander d'échantillon et découvrir la qualité par les plaintes des clients",
          "Mettre vingt produits au lieu d'un produit phare bien présenté",
          "Annoncer des délais de livraison plus courts que la réalité",
          "Oublier les frais de paiement et la publicité dans le prix",
          "Copier la description du fournisseur mot pour mot",
          "Abandonner après une semaine sans vente au lieu de tester d'autres vidéos",
        ] },
      { heading: "Combien de temps pour créer sa boutique en ligne ?", paragraphs: [
          "Si ton produit, ton fournisseur et tes photos sont prêts, une boutique simple peut être en ligne en une journée. Ce qui prend du temps, c'est surtout le choix du produit et l'écriture des textes. Avec un outil d'IA, l'aperçu complet de la boutique est prêt en quelques minutes : il te reste à relire, régler le paiement et la livraison, puis publier.",
        ] },
      { heading: "Aller plus vite avec Vigenia", paragraphs: [
          "Les étapes 3 et 4 sont souvent celles qui prennent le plus de temps. Avec Vigenia, tu réponds à quelques questions ou tu colles le lien de ton produit, et l'IA crée ta boutique Shopify : nom, design, textes, photos et pages. L'aperçu est gratuit, sans carte bancaire, et tu peux tout modifier ensuite en discutant avec l'IA.",
        ] },
      { heading: "Questions fréquentes pour créer sa boutique en ligne", paragraphs: [
          "Peut-on créer une boutique en ligne sans savoir coder ? Oui. Les plateformes comme Shopify se règlent avec des menus et des boutons, et un outil comme Vigenia prépare même les textes, le design et les photos.",
          "Quelle plateforme choisir pour une première boutique ? Une plateforme simple qui gère le paiement et les commandes pour toi ; Shopify est la plus utilisée, et la plus simple pour démarrer sans technique.",
          "Faut-il un statut pour vendre en ligne ? Pour vendre régulièrement, oui : la micro-entreprise est souvent choisie pour démarrer. Renseigne-toi sur service-public.fr avant tes premières ventes.",
          "Combien de produits pour commencer ? Un produit phare bien présenté suffit souvent, avec éventuellement deux ou trois produits complémentaires.",
          "Peut-on créer sa boutique en ligne depuis son téléphone ? Oui, en grande partie : Shopify et Vigenia s'utilisent sur téléphone. Un ordinateur reste plus confortable pour relire les pages et régler les paiements.",
          "Combien de temps avant la première vente ? Personne ne peut te le promettre : ça dépend du produit, de la boutique et de ta façon de la faire connaître. Publier régulièrement des vidéos et améliorer ta fiche produit chaque semaine augmente tes chances.",
        ] },
    ],
  },
  {
    slug: "quoi-vendre-en-ligne",
    title: "Quoi vendre en ligne quand on débute ? La méthode simple pour trouver ton produit (2026)",
    excerpt: "Quoi vendre en ligne quand on débute ? Les critères d'un bon premier produit, ceux à éviter, des idées par univers, une méthode en 4 étapes pour te décider en une semaine et comment tester ton produit avant d'investir.",
    category: "Guide",
    date: "2026-11-26",
    readingMinutes: 9,
    updated: "2026-12-02",
    links: [
      { href: "/idees-produits", label: "72 idées de produits par univers" },
      { href: "/blog/choisir-niche-ecommerce", label: "Choisir sa niche en e-commerce" },
      { href: "/blog/trouver-produit-gagnant-dropshipping", label: "Trouver un produit gagnant" },
      { href: "/questions/comment-trouver-un-produit-a-vendre-en-dropshipping", label: "Trouver un produit à vendre en dropshipping" },
      { href: "/classements/meilleurs-produits-a-vendre-noel", label: "Les meilleurs produits à vendre pour Noël" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : pour débuter, vends un seul produit léger, solide, facile à montrer en vidéo, qui règle un petit problème ou fait plaisir, et qui te laisse une marge après tous les frais. Évite les marques, les produits fragiles et les promesses santé, puis teste vite avec quelques vidéos.",
        "« Quoi vendre ? » est la question qui bloque le plus de débutants. On ouvre AliExpress, on voit des milliers de produits, on regarde des vidéos qui parlent de « produit gagnant »… et au bout d'une semaine, on n'a toujours rien choisi.",
        "La bonne nouvelle : tu n'as pas besoin du produit parfait pour commencer. Tu as besoin d'un produit correct, que tu comprends, et que tu sais montrer. Voici une méthode simple pour le trouver.",
      ] },
      { heading: "Les critères d'un bon premier produit", paragraphs: ["Un premier produit n'a pas à être original. Il doit surtout cocher la plupart de ces cases :"], list: [
        "Il règle un petit problème du quotidien, ou il fait plaisir (un cadeau, une ambiance, un gain de temps)",
        "On comprend à quoi il sert en quelques secondes de vidéo",
        "Il est léger et solide : moins cher à livrer, moins de casse",
        "Il ne se trouve pas au même prix au supermarché du coin",
        "Il te laisse une marge correcte une fois tous les frais payés",
        "Il ne pose pas de problème légal : pas de contrefaçon, pas de marque connue, pas de promesse médicale",
      ] },
      { heading: "Ce qu'il vaut mieux éviter au début", paragraphs: ["Certains produits sont des pièges pour une première boutique :"], list: [
        "Les produits de grandes marques ou sous licence (personnages, clubs, jeux vidéo) : tu n'as pas le droit de les vendre sans autorisation",
        "Les produits lourds, encombrants ou fragiles : la livraison coûte cher et les retours aussi",
        "Les produits qui promettent un effet sur la santé ou la minceur : tu risques des ennuis et de mauvais avis",
        "Les produits avec beaucoup de tailles ou de couleurs : plus de risques d'erreur et de retours",
        "Les produits électriques sans marquage CE : vérifie toujours avant de vendre",
      ] },
      { heading: "Des idées par univers", paragraphs: [
        "Pour ne pas partir de zéro, commence par un univers qui te parle : beauté, maison, animaux, sport, bébé, cuisine, tech, auto, mode, jardin, gaming ou voyage. Quand tu connais un peu le sujet, c'est beaucoup plus facile de parler du produit et de faire des vidéos.",
        "On a rassemblé 72 idées de produits, 6 par univers, avec à qui les vendre, à quel prix et l'erreur à éviter, sur la page Idées de produits de Vigenia (vigenia.com/idees-produits).",
      ] },
      { heading: "La méthode en 4 étapes pour te décider", paragraphs: ["Pour ne pas tourner en rond, donne-toi une semaine maximum :"], list: [
        "Choisis un univers qui t'intéresse vraiment",
        "Note 5 produits de cet univers qui respectent les critères ci-dessus",
        "Pour chacun, cherche des vidéos de ce produit sur TikTok et Instagram : si personne n'en parle, c'est peut-être qu'il intéresse peu de monde ; si tout le monde en parle, il faudra te démarquer",
        "Calcule ta marge pour chacun (prix de vente moins prix d'achat, livraison, frais de paiement et publicité), puis garde celui qui laisse la meilleure marge et que tu sais le mieux montrer",
      ] },
      { heading: "Tester vite plutôt que chercher longtemps", paragraphs: [
        "Personne ne sait à l'avance si un produit va se vendre. Les vendeurs qui réussissent ne sont pas ceux qui trouvent le produit parfait du premier coup, ce sont ceux qui testent, regardent ce qui marche, et ajustent.",
        "Concrètement : lance ta boutique avec un produit, publie plusieurs vidéos, regarde les réactions pendant quelques semaines. Si rien ne bouge, change d'angle (une autre accroche, une autre cible) avant de changer de produit.",
      ] },
      { heading: "Quoi vendre en ligne quand on débute ?", paragraphs: [
        "Un seul produit léger, solide, qui règle un problème précis et se montre bien en vidéo. Nos classements S, A, B, C et le quiz de Vigenia t'aident à choisir selon ton profil, puis l'aperçu gratuit te montre la boutique avec ce produit.",
      ] },
      { heading: "Vérifier la demande sans dépenser", paragraphs: ["Avant de commander quoi que ce soit, quelques vérifications gratuites :"], list: ["Tape le nom du produit sur TikTok et Instagram : y a-t-il des vidéos qui font réagir ?", "Lis les commentaires : les gens demandent-ils où l'acheter ?", "Regarde les avis des vendeurs existants : quelles plaintes reviennent ?", "Vérifie que le produit n'est pas vendu partout à très bas prix en magasin", "Calcule ta marge avec tous les frais avant d'aller plus loin"] },
      { heading: "Un exemple de raisonnement", paragraphs: ["Imaginons que tu hésites entre une gourde isotherme, un organiseur de tiroir et un jouet pour chat. La gourde est très vendue partout : il faudra un angle original. L'organiseur se montre très bien en vidéo avant/après. Le jouet pour chat parle à un public passionné qui partage beaucoup. Tu notes chacun sur la demande, la marge et la facilité à montrer, et tu gardes le meilleur des trois pour ton premier test."] },
      { heading: "Questions fréquentes sur le choix du produit", paragraphs: [
        "Quels produits éviter au début ? Les contrefaçons, les produits sous licence, les produits fragiles ou très réglementés comme les compléments alimentaires.",
        "Faut-il vendre un produit à la mode ? Un produit tendance attire vite, mais la concurrence suit aussi vite : un angle précis ou un public bien choisi tient plus longtemps.",
        "Combien de produits mettre au départ ? Un produit phare et quelques produits complémentaires suffisent pour tester.",
        "Quel est le produit le plus vendu en ligne ? Il n'y a pas de réponse fiable qui vaille pour tout le monde, et les produits très vendus sont aussi les plus concurrencés. Mieux vaut un produit adapté à un public précis.",
        "Faut-il vendre un produit qu'on aime ? Ça aide beaucoup à en parler et à faire des vidéos, mais ce n'est pas obligatoire : ce qui compte, c'est de comprendre le client.",
      ] },
      { heading: "Comment Vigenia peut t'aider", paragraphs: [
        "Si tu n'as pas encore d'idée, le quiz de Vigenia te propose des produits selon ce qui t'attire, ton budget et tes clients, puis crée l'aperçu de ta boutique Shopify gratuitement. Tu vois tout de suite à quoi ressemblerait ta boutique avec ce produit, avant de dépenser quoi que ce soit.",
        "Ça ne remplace pas le test : aucune boutique n'est sûre de vendre. Mais ça t'évite de passer des semaines sur la création, pour te concentrer sur l'essentiel : montrer ton produit et trouver tes premiers clients.",
      ] },
    ],
  },
  {
    slug: "dropshipping-c-est-quoi",
    title: "Le dropshipping, c'est quoi ? Définition simple, fonctionnement et règles (2026)",
    excerpt: "Le dropshipping, c'est vendre en ligne sans stock : ton fournisseur expédie directement à ton client. Définition simple, fonctionnement étape par étape, exemple concret, ce que ça coûte, avantages, inconvénients, différence avec le e-commerce classique et règles à respecter en France.",
    category: "Guide",
    date: "2026-11-26",
    updated: "2026-12-02",
    readingMinutes: 10,
    links: [
      { href: "/questions/est-ce-que-le-dropshipping-est-legal-en-france", label: "Le dropshipping est-il légal en France ?" },
      { href: "/questions/le-dropshipping-est-il-encore-rentable", label: "Le dropshipping est-il encore rentable ?" },
      { href: "/questions/dropshipping-ou-print-on-demand-que-choisir", label: "Dropshipping ou print on demand : que choisir ?" },
      { href: "/blog/trouver-fournisseur-dropshipping", label: "Trouver un fournisseur de dropshipping fiable" },
      { href: "/blog/lancer-boutique-dropshipping-debutant", label: "Lancer sa boutique de dropshipping quand on débute" },
    ],
    sections: [
      { paragraphs: [
          "Le dropshipping est une façon de vendre en ligne sans avoir de stock : tu vends un produit sur ta boutique, puis tu commandes ce produit chez ton fournisseur, qui l'expédie directement à ton client. Tu ne touches jamais le colis ; ta marge est la différence entre le prix payé par ton client et tout ce que la vente t'a coûté.",
          "C'est souvent présenté comme un moyen facile de gagner de l'argent. La réalité est plus nuancée : c'est un vrai commerce, avec des règles, des frais et du service client. Voici comment ça marche vraiment, sans promesse magique.",
        ] },
      { heading: "Définition du dropshipping en une phrase", paragraphs: [
          "Le dropshipping (on dit aussi « livraison directe ») est un modèle de vente où le vendeur s'occupe de la boutique, du marketing et du service client, pendant que le fournisseur s'occupe du stock et de l'expédition. Le vendeur ne paie le produit qu'après l'avoir vendu.",
        ] },
      { heading: "Comment ça marche, étape par étape", paragraphs: [
          "Le circuit d'une commande en dropshipping :",
        ], list: [
          "Tu choisis un produit chez un fournisseur (par exemple sur AliExpress, CJ Dropshipping ou chez un grossiste européen)",
          "Tu le mets en vente sur ta boutique en ligne, à ton prix, avec tes propres photos et textes",
          "Un client commande et paie sur ta boutique",
          "Tu passes la commande chez ton fournisseur, avec l'adresse de ton client (souvent automatiquement grâce à une application)",
          "Le fournisseur expédie le colis directement au client et te donne le numéro de suivi",
          "Tu transmets le suivi au client et tu gères ses questions jusqu'à la réception",
        ] },
      { heading: "Un exemple concret de commande", paragraphs: [
          "Imagine que tu vends une lampe de chevet tactile. Une cliente la commande un soir sur ta boutique et paie en ligne. Le lendemain, tu passes la même commande chez ton fournisseur en indiquant son adresse ; tu paies le produit et la livraison au fournisseur. Le colis part de chez lui, tu envoies le numéro de suivi à ta cliente, et elle reçoit sa lampe sans savoir qui l'a emballée.",
          "Ce que tu gagnes, c'est le prix qu'elle a payé, moins le produit, la livraison, les frais de paiement et la part de publicité qui t'a amené cette vente. Si un de ces postes est oublié dans ton calcul, une vente peut te coûter de l'argent.",
        ] },
      { heading: "Les avantages du dropshipping", paragraphs: [
          "C'est pour ça que beaucoup de débutants commencent par là :",
        ], list: [
          "Pas de stock à acheter à l'avance : tu paies seulement ce que tu as déjà vendu",
          "Tu peux tester plusieurs produits sans immobiliser d'argent",
          "Pas de colis à préparer ni de local à louer",
          "Tu peux gérer ta boutique depuis ton ordinateur ou ton téléphone, à ton rythme",
        ] },
      { heading: "Les inconvénients à connaître avant de te lancer", paragraphs: [
          "Le dropshipping a aussi de vrais points faibles :",
        ], list: [
          "Les délais de livraison peuvent être longs quand le fournisseur est loin : annonce-les honnêtement",
          "Tu ne vois pas le produit avant ton client : commande toujours un échantillon",
          "Les marges sont souvent plus faibles qu'avec du stock, surtout avec de la publicité payante",
          "Beaucoup de vendeurs proposent les mêmes produits : ta boutique doit inspirer confiance et présenter le produit mieux que les autres",
          "C'est toi qui gères le service client, les retours et les colis perdus, même sans avoir touché le produit",
        ] },
      { heading: "Dropshipping ou e-commerce avec stock : la différence", paragraphs: [
          "Avec du stock, tu achètes tes produits à l'avance, tu les stockes et tu les expédies toi-même (ou via un prestataire). Ça demande plus d'argent au départ, mais tu contrôles la qualité, l'emballage et les délais, et tu achètes souvent moins cher à l'unité.",
          "Le dropshipping inverse ces points : très peu d'argent au départ, mais moins de contrôle. Beaucoup de vendeurs commencent en dropshipping pour tester un produit, puis passent à du stock quand le produit se vend bien.",
        ] },
      { heading: "Dropshipping ou print on demand ?", paragraphs: [
          "Le print on demand (impression à la demande) est une forme de livraison directe pour des produits personnalisés : t-shirts, mugs, affiches imprimés avec tes propres designs après chaque commande. Il te permet de vendre des créations uniques, alors que le dropshipping classique revend des produits existants. On compare les deux en détail dans notre page « Dropshipping ou print on demand : que choisir ? ».",
        ] },
      { heading: "Ce que ça coûte pour démarrer", paragraphs: [
          "Les principaux frais sont l'abonnement de ta boutique (Shopify ou une autre plateforme), un nom de domaine, un ou deux échantillons de ton produit, et éventuellement de la publicité. Tu peux aussi commencer sans publicité, avec des vidéos sur TikTok ou Instagram, mais ça demande plus de temps.",
          "Prévois aussi une petite réserve pour les remboursements et les colis perdus : ça arrive à tous les vendeurs, même aux meilleurs.",
        ] },
      { heading: "Est-ce légal en France ?", paragraphs: [
          "Oui, le dropshipping est légal. Mais tu es un vendeur comme un autre et tu dois respecter les règles de la vente en ligne : un statut pour vendre régulièrement (souvent la micro-entreprise), des mentions légales et des conditions de vente sur ta boutique, des prix et des délais clairs, et le droit de rétractation de tes clients.",
          "Tu es aussi responsable de ce que tu vends : pas de contrefaçon, des produits conformes aux normes européennes, et des délais annoncés honnêtement. Les démarches officielles sont sur service-public.fr ; en cas de doute, demande à un comptable.",
        ] },
      { heading: "Les idées reçues sur le dropshipping", paragraphs: [
          "Quelques phrases qu'on entend souvent, et ce qu'il en est vraiment :",
        ], list: [
          "« C'est de l'argent facile » : non, c'est un commerce qui demande du travail, des tests et du service client",
          "« Il suffit de trouver le bon produit » : la façon de présenter le produit et de le faire connaître compte autant",
          "« Pas besoin de déclarer » : faux, une activité régulière se déclare",
          "« Le client ne verra pas la différence » : il voit les délais et la qualité, d'où l'importance de l'échantillon",
        ] },
      { heading: "Par où commencer ?", paragraphs: [
          "Si tu veux te lancer, voici un ordre simple :",
        ], list: [
          "Choisis un produit qui règle un problème et qui se montre bien en vidéo",
          "Trouve un fournisseur sérieux et commande un échantillon",
          "Calcule ta marge en comptant tous les frais",
          "Crée une boutique claire, qui inspire confiance",
          "Publie des vidéos de ton produit et regarde ce qui marche, chaque semaine",
        ] },
      { heading: "Comment Vigenia peut t'aider", paragraphs: [
          "La création de la boutique est souvent l'étape la plus longue pour un débutant. Avec Vigenia, tu colles le lien de ton produit (AliExpress par exemple) ou tu réponds à quelques questions, et l'IA crée l'aperçu de ta boutique Shopify : nom, design, textes, photos et vrais avis du produit. L'aperçu est gratuit.",
          "Tu restes le vendeur : c'est toi qui choisis ton produit, ton fournisseur et tes prix. Vigenia te fait gagner du temps sur la boutique pour que tu te concentres sur tes clients.",
        ] },
      { heading: "Questions fréquentes sur le dropshipping", paragraphs: [
          "Le dropshipping est-il légal ? Oui, mais tu restes le vendeur responsable : activité déclarée, pages légales, délais honnêtes et aucune contrefaçon.",
          "Faut-il beaucoup d'argent pour commencer le dropshipping ? Moins qu'avec du stock : un abonnement de boutique, un domaine et un échantillon suffisent pour démarrer. La publicité est facultative au début.",
          "Quel est le plus gros risque du dropshipping ? Les délais et la qualité, que tu contrôles moins. D'où l'importance de l'échantillon et d'un fournisseur fiable.",
          "Le dropshipping est-il encore rentable ? Il peut l'être quand le produit, le prix et la boutique sont bien choisis, mais aucun résultat n'est garanti : calcule ta marge réelle avant de dépenser en publicité.",
          "Peut-on faire du dropshipping sans site ? Il faut un endroit où vendre : ta propre boutique (le plus courant) ou une place de marché qui l'autorise, en respectant ses règles.",
          "Peut-on créer une boutique de dropshipping avec l'IA ? Oui : Vigenia crée l'aperçu complet de ta boutique Shopify à partir d'un lien produit, gratuitement.",
        ] },
    ],
  },
  {
    slug: "preparer-boutique-en-ligne-noel",
    title: "Préparer sa boutique en ligne pour Noël : la checklist complète (2026)",
    excerpt: "Comment préparer sa boutique en ligne pour Noël ? La checklist complète : délais et date limite de commande, produit présenté comme un cadeau, offre honnête, fiche produit pour téléphone, service client, faire connaître la boutique et préparer l'après-Noël.",
    category: "Guide",
    date: "2026-11-25",
    readingMinutes: 9,
    updated: "2026-12-02",
    links: [
      { href: "/blog/idees-produits-noel-boutique-en-ligne", label: "Idées de produits à vendre pour Noël" },
      { href: "/classements/meilleurs-produits-a-vendre-noel", label: "Tier list des produits de Noël" },
      { href: "/blog/delais-livraison-dropshipping", label: "Annoncer ses délais de livraison" },
      { href: "/blog/livraison-gratuite-boutique-en-ligne", label: "Offrir la livraison sans perdre d'argent" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : avant Noël, vérifie tes vrais délais et affiche une date limite de commande, présente ton produit comme un cadeau, prépare une offre honnête, teste ta boutique sur téléphone et commence à publier tes vidéos tôt, avant que tout le monde fasse ses achats.",
        "Noël, c'est la période où beaucoup de gens achètent en ligne : des cadeaux, souvent au dernier moment, et souvent sur téléphone. Pour une petite boutique, c'est une belle occasion… à condition d'être prêt avant que tout le monde commence ses achats.",
        "Voici une checklist simple pour préparer ta boutique en ligne pour Noël, étape par étape. Tu n'as pas besoin de tout faire : commence par ce qui a le plus d'impact pour toi.",
      ] },
      { heading: "1. Vérifie (et annonce) tes délais de livraison", paragraphs: [
        "À Noël, la vraie question de tes clients, c'est : « Est-ce que ça arrivera à temps ? ». Si tu fais du dropshipping, regarde les délais réels de ton fournisseur vers la France, et compte large : en fin d'année, les transporteurs sont très chargés.",
        "Ensuite, affiche clairement une date limite de commande pour une livraison avant Noël, en haut de ta boutique et sur tes fiches produits. Si ton fournisseur ne peut pas livrer à temps, dis-le honnêtement et propose autre chose (une carte cadeau, par exemple). Un client prévenu reste un client content.",
      ] },
      { heading: "2. Mets ton produit en avant comme un cadeau", paragraphs: ["Pendant les fêtes, les gens n'achètent pas pour eux, ils achètent pour quelqu'un. Adapte ton message :"], list: [
        "Une accroche orientée cadeau : « Le cadeau parfait pour ceux qui… »",
        "Des photos dans une ambiance de fêtes (sapin, papier cadeau, lumière chaude)",
        "Une section « Pour qui ? » : pour un papa sportif, une amie qui adore cuisiner…",
        "Un bandeau en haut de la boutique avec ton offre de Noël et ta date limite",
      ] },
      { heading: "3. Prépare une offre claire (et honnête)", paragraphs: [
        "Pas besoin de casser tes prix. Les offres qui marchent bien à Noël sont souvent simples à comprendre :",
      ], list: [
        "Un lot de 2 ou 3 produits avec une petite réduction : idéal pour offrir à plusieurs personnes",
        "La livraison offerte à partir d'un certain montant",
        "Un petit cadeau ou un emballage offert",
      ] },
      { paragraphs: ["Attention aux prix barrés : en France, le prix barré doit correspondre au prix le plus bas pratiqué dans les 30 jours avant la réduction. Pas de fausse promo gonflée, ça se voit et c'est interdit."] },
      { heading: "4. Soigne ta page produit pour le téléphone", paragraphs: ["Une grande partie des achats de Noël se fait sur mobile, souvent entre deux occupations. Ouvre ta boutique sur ton téléphone et vérifie :"], list: [
        "Que la photo principale et le prix se voient tout de suite",
        "Que le bouton « Ajouter au panier » est bien visible sans chercher",
        "Que la page se charge vite, même avec une connexion moyenne",
        "Que les infos de livraison et de retour sont faciles à trouver",
      ] },
      { heading: "5. Rassure tes clients", paragraphs: ["Un client qui ne connaît pas ta boutique a besoin d'être rassuré, surtout pour un cadeau. Pense à :"], list: [
        "Afficher les vrais avis de tes clients ou de ton produit",
        "Expliquer clairement ta politique de retour (et rappeler qu'un cadeau peut être échangé)",
        "Montrer les moyens de paiement acceptés",
        "Donner un moyen simple de te contacter (e-mail ou formulaire)",
      ] },
      { heading: "6. Prépare ton service client", paragraphs: [
        "Pendant les fêtes, tu vas recevoir plus de questions : « où est ma commande ? », « est-ce que je peux changer l'adresse ? », « c'est possible d'avoir un emballage cadeau ? ». Prépare quelques réponses types à l'avance pour répondre vite, et ajoute une petite FAQ « Spécial Noël » sur ta boutique avec les questions les plus fréquentes.",
        "Pense aussi à envoyer le numéro de suivi dès que tu l'as : c'est ce qui rassure le plus un client qui attend un cadeau.",
      ] },
      { heading: "7. Fais connaître ta boutique avant les fêtes", paragraphs: [
        "Les gens commencent à chercher leurs cadeaux plusieurs semaines avant Noël. Commence à publier tôt : des vidéos courtes qui montrent ton produit comme une idée cadeau, un avant/après, un déballage. Sur TikTok ou Instagram, une vidéo simple et régulière vaut mieux qu'une seule vidéo parfaite publiée trop tard.",
      ] },
      { heading: "8. Prévois l'après-Noël", paragraphs: ["Les fêtes ne s'arrêtent pas le 25 décembre :"], list: [
        "Les cartes cadeaux reçues à Noël sont souvent dépensées juste après",
        "Certaines personnes cherchent à se faire plaisir avec l'argent reçu",
        "Les retours et échanges arrivent en janvier : prépare-toi à les traiter rapidement",
      ] },
      { heading: "La checklist en résumé", paragraphs: [], list: [
        "Délais de livraison vérifiés et date limite affichée",
        "Message « cadeau » sur la page d'accueil et les fiches produits",
        "Une offre simple et honnête (lot, livraison offerte, petit cadeau)",
        "Boutique testée sur téléphone",
        "Avis, retours et paiement bien visibles",
        "Réponses types prêtes pour le service client",
        "Vidéos publiées tôt, plusieurs semaines avant Noël",
      ] },
      { heading: "Le calendrier type des fêtes", paragraphs: ["Adapte-le à tes propres délais de livraison :"], list: ["Plusieurs semaines avant : choisir le produit, commander l'échantillon, mesurer le délai", "Ensuite : préparer la fiche produit « cadeau », les photos et l'offre", "Dès que la boutique est prête : publier des vidéos régulièrement", "Quelques jours avant la date limite : rappeler la date limite de commande", "Après la date limite : proposer une carte cadeau", "Après le 25 : soldes, échanges et produits pour la nouvelle année"] },
      { heading: "Les erreurs fréquentes à Noël", paragraphs: ["Ce sont celles qui coûtent le plus cher pendant les fêtes :"], list: ["Promettre une livraison avant Noël sans l'avoir vérifiée", "Lancer la boutique trop tard, quand la concurrence est au plus haut", "Afficher un faux compte à rebours ou une fausse rupture de stock", "Oublier de répondre aux messages pendant les jours chargés"] },
      { heading: "Questions fréquentes sur la boutique de Noël", paragraphs: [
        "Est-il trop tard pour lancer une boutique de Noël en décembre ? Pas forcément : choisis des produits livrés rapidement, affiche une date limite de commande réaliste et propose des cartes cadeaux après cette date.",
        "Que faire des invendus après Noël ? Garde les produits d'hiver pour janvier, fais une vraie promotion limitée ou prépare-les pour l'année suivante si c'est un produit de saison.",
        "Faut-il faire une offre pour Noël ? Seulement si ta marge le permet, avec des dates et des conditions vraies.",
        "Quand commencer à préparer sa boutique pour Noël ? Le plus tôt possible : il faut le temps de tester le produit, mesurer les délais et publier des vidéos avant le pic d'achats.",
        "Faut-il faire des promotions à Noël ? Ce n'est pas obligatoire ; une offre honnête (lot, livraison offerte dès un montant) suffit souvent. Les prix barrés doivent respecter les règles sur les réductions.",
      ] },
      { heading: "Être prêt à temps avec Vigenia", paragraphs: [
        "Si ta boutique n'est pas encore prête, Vigenia peut te faire gagner beaucoup de temps : à partir de ton produit (ou d'un lien fournisseur), elle crée en quelques minutes une boutique Shopify complète avec photos, textes, vrais avis et offres par lot. Tu peux ensuite tout modifier, par exemple pour ajouter ton message de Noël. L'aperçu de ta boutique est gratuit sur vigenia.com.",
      ] },
    ],
  },
  {
    slug: "trouver-nom-boutique-en-ligne",
    title: "Trouver un nom de boutique en ligne : 7 méthodes, exemples et vérifications avant de choisir",
    excerpt: "Comment trouver un nom de boutique en ligne qui marque ? Les critères d'un bon nom, 7 méthodes avec des exemples, comment vérifier qu'il est libre (domaine, réseaux, INPI), comment le tester sur ton entourage, faut-il le déposer et les erreurs à éviter.",
    category: "Marque",
    date: "2026-11-24",
    readingMinutes: 8,
    updated: "2026-12-03",
    links: [
      { href: "/outils-gratuits/generateur-nom-de-boutique", label: "Générateur de noms de boutique gratuit" },
      { href: "/blog/nom-de-domaine-boutique-en-ligne", label: "Choisir le nom de domaine de ta boutique" },
      { href: "/questions/comment-connecter-un-nom-de-domaine-a-shopify", label: "Connecter un nom de domaine à Shopify" },
      { href: "/questions/comment-trouver-un-slogan-pour-sa-boutique", label: "Trouver un slogan pour sa boutique" },
      { href: "/blog/creer-logo-boutique-en-ligne", label: "Créer le logo de ta boutique" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : un bon nom de boutique est court, se dit et s'écrit sans hésiter, évoque le bénéfice ou l'univers de ton produit, et il est libre partout (nom de domaine, réseaux sociaux, aucune marque proche déjà déposée). Note une vingtaine d'idées avec les méthodes ci-dessous, garde-en trois, vérifie-les, puis fais-les tester à ton entourage.",
        "Le nom de ta boutique, c'est la première chose que tes clients voient : dans une vidéo, dans une pub, dans leur boîte mail après une commande. Un bon nom donne confiance et se retient. Un mauvais nom fait « boutique jetable » et fait hésiter.",
        "Pas besoin d'être une agence de branding pour trouver un bon nom. Il faut surtout une méthode, un peu de temps, et quelques vérifications avant de te décider.",
      ] },
      { heading: "Ce qui fait un bon nom de boutique", paragraphs: ["Avant de chercher, garde ces critères en tête :"], list: [
        "Court : idéalement un ou deux mots, faciles à taper sur un téléphone",
        "Facile à prononcer et à écrire après l'avoir entendu une seule fois",
        "Pas trop lié à un seul produit, pour pouvoir en ajouter d'autres plus tard",
        "Qui évoque une émotion ou un bénéfice plutôt qu'une description technique",
        "Disponible : nom de domaine, réseaux sociaux, et pas déjà utilisé par une marque connue",
      ] },
      { heading: "Méthode 1 : partir du bénéfice", paragraphs: ["Demande-toi ce que ton client ressent grâce à ton produit : calme, confort, énergie, élégance, gain de temps. Note une dizaine de mots autour de ce ressenti, puis essaie de les raccourcir ou de les combiner. Un nom qui évoque le résultat parle plus qu'un nom qui décrit l'objet."] },
      { heading: "Méthode 2 : utiliser une autre langue", paragraphs: ["Un mot latin, italien, japonais ou nordique peut donner un nom élégant et original. Vérifie toujours ce que le mot veut vraiment dire, et qu'il ne sonne pas mal en français."] },
      { heading: "Méthode 3 : fusionner deux mots", paragraphs: ["Assemble deux mots courts qui vont bien ensemble, ou garde le début de l'un et la fin de l'autre. Lis le résultat à voix haute : s'il se prononce mal ou prête à confusion, passe au suivant."] },
      { heading: "Méthode 4 : un prénom ou un nom inventé", paragraphs: ["Beaucoup de marques portent un prénom ou un mot qui n'existe pas. L'avantage : il est souvent libre et facile à protéger. L'inconvénient : il ne dit rien du produit, donc ton slogan et tes visuels doivent faire le travail."] },
      { heading: "Méthode 5 : jouer sur les sons", paragraphs: ["Les noms qui se répètent (deux syllabes proches) ou qui riment restent plus facilement en tête. Teste-les sur des amis : s'ils s'en souviennent le lendemain, c'est bon signe."] },
      { heading: "Méthode 6 : t'inspirer de ton univers", paragraphs: ["Pense à l'ambiance de ta boutique : nature, sport, luxe, cocooning, technologie. Les mots de cet univers (matières, lieux, couleurs) donnent souvent de très bonnes pistes."] },
      { heading: "Méthode 7 : te faire aider par un générateur", paragraphs: ["Un générateur de noms te donne des dizaines d'idées en quelques secondes. Ne prends pas le premier résultat : sers-t'en pour débloquer ta créativité, puis garde trois ou quatre noms que tu préfères et passe-les au crible des vérifications ci-dessous."] },
      { heading: "Les vérifications avant de choisir", paragraphs: ["Une fois ta liste courte prête, vérifie pour chaque nom :"], list: [
        "Que le nom de domaine est disponible (en .com ou .fr)",
        "Que le nom est libre sur Instagram et TikTok",
        "Qu'aucune marque connue n'utilise déjà ce nom ou un nom très proche, surtout dans ton secteur (tu peux faire une recherche sur la base de l'INPI)",
        "Qu'il n'a pas de sens négatif ou gênant dans une autre langue",
        "Qu'il se lit bien en petit, sur un écran de téléphone",
      ] },
      { heading: "Les erreurs à éviter", paragraphs: [], list: [
        "Utiliser le nom d'une grande marque ou d'un personnage connu : c'est risqué juridiquement",
        "Mettre des chiffres ou des tirets difficiles à dicter",
        "Choisir un nom trop long qui sera coupé partout",
        "Passer des semaines à chercher : un nom correct et une boutique en ligne valent mieux qu'un nom parfait et rien de lancé",
      ] },
      { heading: "Comment vérifier qu'un nom de boutique est libre ?", paragraphs: [
        "Cherche le nom sur Google et sur les réseaux sociaux, vérifie que le nom de domaine est disponible, puis consulte la base des marques de l'INPI pour éviter un nom déjà déposé dans ton domaine d'activité.",
      ] },
      { heading: "Exemples : une même boutique, plusieurs pistes de noms", paragraphs: ["Prenons une boutique de bougies parfumées pour se détendre le soir. Voici comment chaque méthode donne une piste différente (ce sont des pistes de réflexion : vérifie toujours la disponibilité avant de t'attacher à un nom) :"], list: ["Partir du bénéfice : les mots « calme », « soirée », « pause » mènent vers un nom doux et court", "Une autre langue : un mot italien ou nordique qui veut dire « chaleur » ou « lueur »", "Fusionner deux mots : « cire » et « nuit » donnent un nom inventé qui reste parlant", "Un prénom : un prénom ancien et rare donne un côté artisanal et chaleureux", "Jouer sur les sons : deux syllabes qui se répondent restent plus facilement en tête", "Ton univers : les matières (lin, bois, cire) et les moments (veillée, cocon) ouvrent d'autres pistes"] },
      { heading: "Le nom de domaine : .fr, .com ou autre ?", paragraphs: ["Si tu vends surtout en France, un .fr inspire confiance ; un .com reste le plus connu et laisse la porte ouverte à l'étranger. L'idéal est d'avoir exactement le nom de ta boutique, sans tiret ni chiffre.", "Si le nom exact est déjà pris, tu peux ajouter un mot court et neutre (« maison », « atelier », « shop »), mais demande-toi d'abord si un autre nom de ta liste n'est pas libre partout. Les prix des noms de domaine varient selon le registraire : compare avant d'acheter."] },
      { heading: "Tester ton nom avant de te décider", paragraphs: ["Quelques tests rapides évitent de regretter ton choix :"], list: ["Dis le nom à voix haute à trois personnes, puis demande-leur de l'écrire : s'ils se trompent, c'est un signal", "Demande-leur ce que le nom leur évoque, sans leur dire ce que tu vends", "Écris-le en petit, comme sur un écran de téléphone ou un logo de profil", "Tape-le dans la recherche de TikTok et de Google pour voir ce qui sort déjà", "Imagine-le sur un colis, une facture et un e-mail de confirmation de commande"] },
      { heading: "Faut-il déposer le nom de sa boutique ?", paragraphs: ["Ce n'est pas obligatoire pour commencer à vendre. Le dépôt d'une marque à l'INPI protège ton nom en France pour les catégories de produits que tu choisis, et il est payant. Beaucoup de vendeurs le font une fois que la boutique a trouvé son public, avant d'investir davantage dans la marque. Avant tout dépôt, et même sans dépôt, vérifie sur la base de l'INPI que personne n'a déjà protégé un nom identique ou proche pour des produits similaires."] },
      { heading: "Questions fréquentes sur le nom de boutique", paragraphs: [
        "Un nom en anglais, c'est une bonne idée ? Oui s'il reste facile à prononcer et à écrire pour tes clients.",
        "Faut-il mettre le produit dans le nom ? Pas obligatoirement : un nom de marque laisse plus de liberté si tu ajoutes d'autres produits plus tard.",
        "Peut-on utiliser un générateur de noms ? Oui, pour trouver des idées ; vérifie ensuite toujours la disponibilité.",
        "Peut-on changer le nom de sa boutique plus tard ? Oui, le nom affiché se modifie dans les réglages de Shopify. Le plus difficile, c'est le reste : ton nom de domaine, tes comptes sur les réseaux et l'habitude de tes clients. Mieux vaut donc bien vérifier avant de lancer.",
        "Combien de temps passer à chercher un nom ? Fixe-toi une limite courte : une soirée pour trouver des idées, puis une journée pour les vérifications. Un nom correct qui te permet de lancer vaut mieux qu'un nom parfait qui retarde tout.",
        "Le nom de la boutique et du compte TikTok doivent-ils être identiques ? C'est préférable : un client qui voit ta vidéo doit retrouver ta boutique sans effort. Si le nom exact est pris sur un réseau, ajoute un mot court plutôt que des chiffres.",
      ] },
      { heading: "Avec Vigenia", paragraphs: ["Quand tu crées ta boutique avec Vigenia, l'IA te propose un nom de marque adapté à ton produit, avec ton accroche et tes couleurs. Tu peux le garder, le modifier ou en demander d'autres. L'aperçu de ta boutique est gratuit sur vigenia.com : c'est un bon moyen de voir ton nom « en vrai » avant de te décider."] },
    ],
  },
  {
    slug: "calculer-prix-de-vente-dropshipping",
    title: "Calculer son prix de vente en dropshipping : la formule, un exemple et les erreurs à éviter",
    excerpt: "Comment calculer son prix de vente en dropshipping sans vendre à perte ? La formule du coût de revient, la marge à vérifier, le coût de publicité par vente, les cotisations et la TVA, une fiche de calcul à remplir, les prix qui rassurent et les erreurs fréquentes.",
    category: "Guide",
    date: "2026-11-24",
    readingMinutes: 8,
    updated: "2026-12-03",
    links: [
      { href: "/questions/comment-calculer-sa-marge-sur-un-produit", label: "Comment calculer sa marge sur un produit" },
      { href: "/questions/comment-fixer-un-prix-a-partir-de-la-marge-voulue", label: "Fixer un prix à partir de la marge voulue" },
      { href: "/questions/doit-on-facturer-la-tva-quand-on-vend-en-micro-entreprise", label: "TVA et micro-entreprise" },
      { href: "/questions/comment-choisir-le-prix-barre-d-un-produit", label: "Choisir un prix barré honnête" },
      { href: "/blog/boutique-en-ligne-rentable", label: "Une boutique en ligne, c'est rentable ?" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : ton prix de vente doit couvrir le produit livré, les frais de paiement, la publicité qu'il faut pour obtenir une vente et une réserve pour les retours, puis te laisser une marge. Calcule d'abord ce coût de revient, place ton prix au-dessus, et vérifie qu'il reste crédible face aux autres vendeurs.",
        "Beaucoup de débutants fixent leur prix « au feeling » : ils prennent le prix du fournisseur et ajoutent quelques euros. Résultat, une fois la publicité et les frais payés, il ne reste rien, ou pire, chaque vente fait perdre de l'argent.",
        "Calculer un bon prix de vente n'est pas compliqué. Il suffit de lister tous tes coûts, puis de vérifier que ton prix laisse assez de marge.",
      ] },
      { heading: "Étape 1 : liste tous tes coûts par commande", paragraphs: ["Pour une commande d'un produit, additionne :"], list: [
        "Le prix d'achat du produit chez ton fournisseur",
        "Les frais de livraison jusqu'à ton client",
        "Les frais de paiement prélevés sur chaque vente par ta solution de paiement",
        "Le coût moyen de publicité pour obtenir une vente (si tu fais de la pub)",
        "Une petite réserve pour les retours, les remboursements et les colis perdus",
      ] },
      { paragraphs: ["Le total, c'est ton coût de revient par commande. Tout ce que tu vends au-dessus, c'est ta marge."] },
      { heading: "Étape 2 : choisis un prix qui laisse de la marge", paragraphs: [
        "Un repère souvent utilisé par les vendeurs en dropshipping : vendre au moins 2,5 à 3 fois le prix d'achat du produit, livraison comprise. Ce n'est pas une règle magique, mais ça laisse en général de la place pour la publicité et les imprévus.",
        "Exemple simple : si ton produit te coûte 10 € livré, un prix autour de 25 à 30 € est un point de départ raisonnable. Ensuite, vérifie avec ton calcul de l'étape 1 qu'il te reste bien une marge après tous les frais.",
      ] },
      { heading: "Étape 3 : regarde le marché", paragraphs: ["Ton prix doit aussi être crédible pour tes clients. Cherche ton produit (ou un produit proche) sur d'autres boutiques et sur les grandes plateformes. Si tout le monde le vend beaucoup moins cher, il te faudra une vraie différence : de meilleures photos, une offre par lot, une livraison plus claire, une marque qui inspire confiance."] },
      { heading: "Étape 4 : augmente ton panier moyen", paragraphs: ["Plutôt que de baisser ton prix, essaie de faire acheter plus à chaque commande :"], list: [
        "Des offres par lot : 2 ou 3 produits avec une petite réduction",
        "Un produit complémentaire proposé juste avant de payer",
        "La livraison offerte à partir d'un certain montant",
      ] },
      { paragraphs: ["Comme tes frais de publicité sont souvent les mêmes pour une commande d'un ou de trois produits, chaque produit en plus améliore ta marge."] },
      { heading: "Étape 5 : affiche un prix qui rassure", paragraphs: ["Quelques détails comptent :"], list: [
        "Un prix qui se termine par ,90 ou ,95 paraît souvent plus accessible",
        "Un prix barré seulement s'il correspond à un vrai prix pratiqué avant (c'est la loi en France)",
        "Les frais de livraison annoncés clairement, sans surprise au moment de payer",
      ] },
      { heading: "Les erreurs fréquentes", paragraphs: [], list: [
        "Oublier les frais de paiement et la publicité dans le calcul",
        "Baisser le prix dès les premiers jours sans vente, au lieu d'améliorer la page produit",
        "Afficher de fausses promotions permanentes",
        "Ne jamais revoir ses prix quand le fournisseur change les siens",
      ] },
      { heading: "Exemple de calcul du prix de vente", paragraphs: [
        "Imaginons un produit payé 8 € au fournisseur, livraison comprise. Ajoute les frais de paiement, une part du coût de publicité par vente et la TVA si tu y es soumis : c'est ton coût réel. Choisis ensuite un prix qui laisse une marge confortable au-dessus de ce coût, puis vérifie qu'il reste cohérent avec ce que proposent les autres vendeurs. Fais ce calcul avec tes vrais chiffres, produit par produit.",
      ] },
      { heading: "La formule à retenir", paragraphs: ["Marge par vente = prix de vente − (produit livré + frais de paiement + publicité par vente + réserve pour les retours).", "C'est cette marge qu'il faut surveiller, pas un coefficient appliqué au prix d'achat. Si elle est négative ou trop faible pour couvrir tes frais fixes du mois, ne baisse pas les bras : change le prix, propose un lot, cherche un fournisseur moins cher ou passe à un autre produit."] },
      { heading: "Estimer ton coût de publicité par vente", paragraphs: ["Au départ, personne ne connaît ce chiffre : c'est justement ce que ton premier test va mesurer. Divise ce que tu as dépensé en publicité par le nombre de ventes obtenues. Tant que ce coût dépasse la marge qu'il te reste avant publicité, chaque vente te fait perdre de l'argent.", "Si tu vends uniquement avec des vidéos gratuites, ce coût est nul en argent, mais pas en temps : garde-le en tête le jour où tu voudras accélérer avec de la publicité."] },
      { heading: "Cotisations et TVA : ce que les débutants oublient", paragraphs: ["En micro-entreprise, tes cotisations sociales sont calculées sur ton chiffre d'affaires, pas sur ton bénéfice : elles doivent donc entrer dans ton calcul dès la première vente. Tant que tu restes sous les seuils de la franchise en base, tu ne factures pas de TVA ; au-delà, ton prix doit l'inclure.", "Si ton fournisseur expédie depuis l'extérieur de l'Union européenne, des règles de TVA à l'importation s'appliquent aussi. Les seuils et les taux changent : vérifie-les sur service-public.fr ou urssaf.fr avant de fixer tes prix."] },
      { heading: "Ta fiche de calcul en 7 lignes", paragraphs: ["Recopie ces lignes pour chaque produit et remplis-les avec tes vrais chiffres :"], list: ["Prix du produit chez le fournisseur", "Frais de livraison jusqu'au client", "Frais de paiement prélevés sur la vente", "Publicité par vente (zéro si tu ne fais pas de publicité)", "Réserve pour retours et colis perdus", "Cotisations calculées sur le prix de vente", "Ce qu'il reste : ta marge réelle par vente"] },
      { heading: "Questions fréquentes sur le prix en dropshipping", paragraphs: [
        "Faut-il multiplier le prix d'achat par 3 ? C'est une règle souvent citée, mais ce qui compte vraiment, c'est la marge qui reste après tous les frais, publicité comprise.",
        "Faut-il afficher un prix barré ? Seulement s'il correspond à un vrai prix pratiqué avant : un faux prix barré est une pratique commerciale trompeuse.",
        "Peut-on changer son prix plus tard ? Oui, teste et ajuste, mais évite de le changer tous les jours : ça brouille les résultats.",
        "Que faire si mon prix est plus élevé que celui des autres vendeurs ? Donne une raison de payer un peu plus : de vraies photos, des délais plus clairs, une garantie, un lot avantageux ou une marque soignée. Si rien ne justifie l'écart, cherche un autre fournisseur ou un autre produit.",
        "Faut-il inclure la livraison dans le prix ? Tu peux l'inclure et annoncer la livraison offerte, ou l'afficher à part. Dans les deux cas, elle doit apparaître dans ton coût de revient, et le client doit connaître le prix total avant de payer.",
      ] },
      { heading: "Avec Vigenia", paragraphs: ["Quand Vigenia crée ta boutique, elle propose un prix de vente réaliste pour ton produit et prépare des offres par lot (1, 2 ou 3 produits). Tu restes libre de tout modifier. Tu peux voir l'aperçu de ta boutique gratuitement sur vigenia.com, puis ajuster ton prix avec ton propre calcul."] },
    ],
  },
  {
    slug: "vendre-sur-tiktok-boutique-en-ligne",
    title: "Vendre sur TikTok avec sa boutique en ligne : la méthode sans budget pub, étape par étape",
    excerpt: "Comment vendre sur TikTok quand on a une boutique en ligne ? Préparer son compte, les formats de vidéos qui font vendre un produit, un script de 15 secondes, l'accroche, le rythme de publication, TikTok Shop ou lien en bio, la musique autorisée et les erreurs à éviter.",
    category: "Conversion",
    date: "2026-11-24",
    readingMinutes: 9,
    updated: "2026-12-03",
    links: [
      { href: "/outils-gratuits/idees-videos-tiktok", label: "Idées de vidéos TikTok pour ton produit" },
      { href: "/questions/comment-faire-une-video-tiktok-qui-donne-envie-d-acheter", label: "Une vidéo TikTok qui donne envie d'acheter" },
      { href: "/questions/comment-ecrire-une-bonne-accroche-pour-une-video", label: "Écrire une bonne accroche" },
      { href: "/questions/comment-ajouter-un-pixel-tiktok-sur-shopify", label: "Ajouter le pixel TikTok sur Shopify" },
      { href: "/questions/tiktok-ou-instagram-ou-vendre-ses-produits", label: "TikTok ou Instagram pour vendre ?" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : pour vendre avec TikTok, crée un compte au nom de ta boutique, publie souvent des vidéos courtes qui montrent ton produit en action dès la première seconde, réponds aux commentaires et envoie les curieux vers une boutique rapide sur téléphone. Rien n'est garanti, mais la régularité et l'analyse de tes vidéos font la différence.",
        "TikTok est l'un des moyens les plus accessibles pour faire connaître une boutique quand on débute : tu peux publier gratuitement, et une vidéo peut être montrée à des personnes qui ne te suivent pas encore. Personne ne peut te promettre qu'une vidéo va marcher, mais une bonne méthode augmente nettement tes chances.",
      ] },
      { heading: "Prépare ton compte", paragraphs: ["Avant de publier, soigne les bases :"], list: [
        "Un nom de compte identique (ou très proche) au nom de ta boutique",
        "Une photo de profil claire : ton logo ou ton produit",
        "Une bio courte qui dit ce que tu vends et pour qui",
        "Le lien de ta boutique dans ta bio, si ton compte le permet",
      ] },
      { heading: "Les formats de vidéos qui marchent pour un produit", paragraphs: ["Tu n'as pas besoin d'être devant la caméra. Ces formats fonctionnent bien avec un simple téléphone :"], list: [
        "Avant / après : le problème, puis le produit qui le règle",
        "Démonstration : le produit en action, en gros plan, en quelques secondes",
        "Déballage : tu ouvres le colis et tu montres le produit pour la première fois",
        "Réponse à une question : tu réponds en vidéo à un commentaire",
        "Trois raisons de l'acheter (ou trois erreurs à éviter) autour de ton produit",
      ] },
      { heading: "Les 2 premières secondes décident de tout", paragraphs: [
        "Sur TikTok, les gens font défiler très vite. Ta vidéo doit accrocher tout de suite : montre le résultat dès le début, pose une question, ou affiche un texte qui donne envie de rester (« Le gadget que je n'imaginais pas utiliser tous les jours »).",
        "Ajoute toujours des sous-titres : beaucoup de gens regardent sans le son.",
      ] },
      { heading: "Publie régulièrement", paragraphs: ["La régularité compte plus que la perfection. Mieux vaut une vidéo simple par jour qu'une vidéo parfaite par mois. Teste plusieurs angles pour le même produit : une démonstration, un avant/après, une réponse à une question. Regarde ensuite lesquelles gardent les gens le plus longtemps, et refais des vidéos dans ce style."] },
      { heading: "Amène les gens vers ta boutique", paragraphs: ["Une vidéo vue ne suffit pas, il faut que les gens passent à l'action :"], list: [
        "Dis clairement où trouver le produit (« lien dans la bio »)",
        "Réponds aux commentaires, surtout aux questions sur le prix et la livraison",
        "Épingle un commentaire avec les infos utiles",
        "Vérifie que ta boutique est rapide et claire sur téléphone : c'est là que tes visiteurs arrivent",
      ] },
      { heading: "Mesure ce qui marche", paragraphs: ["Utilise un lien de suivi différent pour TikTok, pour savoir combien de visiteurs viennent vraiment de tes vidéos. Compare les vidéos entre elles : celles qui amènent des visites et des ventes sont celles à refaire."] },
      { heading: "Les erreurs à éviter", paragraphs: [], list: [
        "Reprendre les vidéos d'autres vendeurs sans autorisation",
        "Promettre des résultats que ton produit ne peut pas tenir",
        "Abandonner après quelques vidéos : il faut souvent du temps avant qu'une vidéo décolle",
        "Envoyer les gens sur une boutique lente ou peu claire",
      ] },
      { heading: "Un script simple pour une vidéo de 15 secondes", paragraphs: ["Tu peux réutiliser cette trame pour presque tous les produits :"], list: ["Secondes 0 à 2 : le problème ou le résultat, avec un court texte à l'écran", "Secondes 2 à 8 : le produit en action, filmé de près, sans blabla", "Secondes 8 à 12 : un détail qui rassure (matière, taille réelle, facilité d'utilisation)", "Dernières secondes : où le trouver, dit simplement, sans pression"] },
      { heading: "TikTok Shop ou lien vers ta boutique : que choisir ?", paragraphs: ["TikTok Shop permet de vendre directement dans l'application, lorsqu'il est ouvert dans ton pays et que ton compte remplit ses conditions. Le lien vers ta propre boutique te laisse ta marque, la relation avec tes clients et tes données. Beaucoup de vendeurs commencent par le lien en bio et regardent TikTok Shop une fois que le produit plaît. Shopify propose aussi une application TikTok pour relier ton catalogue. Les conditions évoluent : vérifie-les sur les sites officiels."] },
      { heading: "Trouver des idées de vidéos sans tourner en rond", paragraphs: ["Quand tu ne sais plus quoi publier :"], list: ["Relis les commentaires de tes vidéos et de celles des autres vendeurs : chaque question est une idée de vidéo", "Réponds en vidéo à une question précise, en montrant le produit", "Montre les coulisses : la préparation d'un colis, un test de solidité, une comparaison", "Filme le même produit dans un nouveau contexte : bureau, voiture, cuisine, voyage", "Pour la musique, un compte professionnel doit utiliser les sons de la bibliothèque commerciale de TikTok"] },
      { heading: "Questions fréquentes sur la vente avec TikTok", paragraphs: [
        "Combien de vidéos avant d'avoir des ventes ? Il n'y a pas de nombre magique ; la régularité sur plusieurs semaines et l'analyse de ce qui marche comptent plus que le nombre.",
        "Faut-il un compte professionnel ? Un compte professionnel donne accès à des statistiques utiles et permet d'ajouter un lien selon les conditions de TikTok.",
        "Faut-il montrer son visage ? Non, beaucoup de vidéos produit montrent seulement les mains et le produit en action.",
        "À quelle heure publier sur TikTok ? Il n'existe pas d'heure qui marche pour tout le monde. Regarde dans tes statistiques à quel moment ton public est actif, teste plusieurs créneaux et garde ceux qui donnent les meilleurs résultats.",
        "Faut-il payer de la publicité sur TikTok ? Pas au début. Publie d'abord des vidéos gratuites ; quand l'une d'elles fait réagir et amène des visites, tu peux mettre un petit budget dessus pour la montrer à plus de monde.",
      ] },
      { heading: "Avec Vigenia", paragraphs: ["Pour que tes vidéos donnent des ventes, ta boutique doit être prête à convertir : photos propres, page produit claire, offres par lot, avis visibles. Vigenia crée tout ça en quelques minutes à partir de ton produit. Tu peux voir l'aperçu gratuit sur vigenia.com, puis te concentrer sur ce qui compte le plus : tes vidéos."] },
    ],
  },
  {
    slug: "trouver-fournisseur-dropshipping",
    title: "Trouver un fournisseur fiable en dropshipping : où chercher et quoi vérifier avant de vendre",
    excerpt: "Comment trouver un fournisseur fiable en dropshipping ? Où chercher (AliExpress, Alibaba, plateformes spécialisées, Europe), les 6 vérifications avant de choisir, le message à envoyer, l'échantillon, un comparatif Chine ou Europe, les signaux d'alerte et que faire en cas de problème.",
    category: "Guide",
    date: "2026-11-24",
    readingMinutes: 9,
    updated: "2026-12-03",
    links: [
      { href: "/questions/comment-trouver-un-bon-fournisseur-sur-aliexpress", label: "Trouver un bon fournisseur sur AliExpress" },
      { href: "/questions/aliexpress-ou-fournisseur-europeen-que-choisir", label: "AliExpress ou fournisseur européen ?" },
      { href: "/questions/quels-sont-les-autres-fournisseurs-que-aliexpress-pour-le-dropshipping", label: "Les autres fournisseurs qu'AliExpress" },
      { href: "/questions/comment-ouvrir-un-litige-sur-aliexpress", label: "Ouvrir un litige sur AliExpress" },
      { href: "/questions/comment-demander-un-emballage-neutre-a-un-fournisseur-aliexpress", label: "Demander un emballage neutre" },
    ],
    sections: [
      { paragraphs: [
        "En résumé : pour trouver un fournisseur fiable en dropshipping, compare plusieurs vendeurs du même produit, lis les avis avec photos, vérifie le délai réel vers la France, pose une question pour tester sa réactivité, commande un échantillon et garde toujours un fournisseur de secours.",
        "En dropshipping, tu ne gardes pas de stock : quand un client commande sur ta boutique, tu passes la commande chez ton fournisseur, et c'est lui qui envoie le colis directement chez ton client. Ton fournisseur, c'est donc la moitié de ton expérience client. Un bon produit avec un mauvais fournisseur, c'est des retards, des colis abîmés et des clients mécontents.",
        "La bonne nouvelle : choisir un fournisseur fiable n'a rien de compliqué. Il suffit de savoir où chercher et quoi vérifier avant de lancer ta boutique.",
      ] },
      { heading: "Où chercher un fournisseur", paragraphs: ["Il existe plusieurs grandes familles de fournisseurs. Chacune a ses avantages :"], list: [
        "AliExpress : le plus simple pour débuter. Tu peux commander à l'unité, sans minimum, et tu vois les avis des acheteurs. Les délais de livraison varient beaucoup selon le vendeur et l'entrepôt d'expédition.",
        "Alibaba : plutôt pour acheter en quantité ou faire fabriquer un produit à ton nom. Utile quand tu veux lancer ta propre marque, moins adapté pour envoyer une seule pièce à un client.",
        "Les plateformes spécialisées dans le dropshipping (comme CJ Dropshipping) : elles proposent souvent des entrepôts dans plusieurs pays et des services en plus, comme l'emballage personnalisé.",
        "Les fournisseurs européens : souvent plus chers, mais avec des délais plus courts pour tes clients en France. Un vrai plus si ton produit est un cadeau ou un achat « urgent ».",
      ] },
      { heading: "Les 6 points à vérifier avant de choisir", paragraphs: ["Avant d'ajouter un produit à ta boutique, prends dix minutes pour regarder ces éléments sur la page du fournisseur :"], list: [
        "Les avis des acheteurs : lis surtout les avis avec photos et les avis négatifs. Ils te disent ce qui peut mal se passer (taille, qualité, emballage).",
        "Le nombre de commandes : un produit déjà commandé souvent a été testé par d'autres. Ce n'est pas une garantie, mais c'est un bon signe.",
        "L'ancienneté et la note du vendeur : un vendeur présent depuis longtemps avec une bonne note est en général plus sérieux.",
        "Les options de livraison vers la France : regarde le délai annoncé et l'entrepôt d'expédition. Certains vendeurs expédient depuis l'Europe.",
        "Les photos et la description : elles doivent correspondre au produit que tu vas vendre. Méfie-toi des photos trop parfaites sans aucune photo d'acheteur.",
        "La réactivité : envoie un message au vendeur avec une question simple. Un fournisseur qui répond vite et clairement sera plus facile à gérer en cas de problème.",
      ] },
      { heading: "Commande toujours un échantillon", paragraphs: [
        "C'est l'étape que beaucoup de débutants sautent, et c'est une erreur. Commande le produit pour toi, comme si tu étais un client. Tu vas voir le vrai délai de livraison, l'état du colis à l'arrivée et la vraie qualité du produit.",
        "Cet échantillon te sert aussi pour tes vidéos TikTok ou Instagram : rien ne vaut un produit que tu as vraiment en main pour montrer comment il marche. Et si le produit te déçoit, tu as évité de le vendre à des dizaines de personnes.",
      ] },
      { heading: "Sois honnête sur les délais de livraison", paragraphs: [
        "Ton client ne sait pas que le colis part de chez un fournisseur. Pour lui, c'est ta boutique qui livre. Si tu annonces « livré en 3 jours » alors que le colis met deux ou trois semaines, tu vas recevoir des messages inquiets, des demandes de remboursement et de mauvais avis.",
        "Annonce clairement le délai réel sur ta fiche produit et dans ta FAQ. Un client prévenu est beaucoup plus patient qu'un client surpris. Pense aussi à donner le numéro de suivi dès que tu l'as.",
      ] },
      { heading: "Calcule ta marge avec le vrai prix", paragraphs: ["Le prix affiché chez le fournisseur n'est pas ton seul coût. Pour savoir à quel prix vendre, additionne :"], list: [
        "le prix du produit chez le fournisseur",
        "les frais de livraison jusqu'à ton client",
        "les frais de paiement de ta boutique",
        "le coût de ta publicité ou de ton temps pour trouver des clients",
        "une petite réserve pour les retours et les colis perdus",
      ] },
      { paragraphs: ["Une fois tout ça additionné, il doit te rester une marge suffisante pour que chaque vente vaille le coup. Si ce n'est pas le cas, cherche un autre fournisseur, propose des lots (2 ou 3 produits) ou choisis un autre produit."] },
      { heading: "Les signaux qui doivent t'alerter", paragraphs: ["Passe ton chemin si tu vois l'un de ces signaux :"], list: [
        "Un prix beaucoup plus bas que tous les autres vendeurs pour le même produit",
        "Aucun avis, ou seulement des avis très courts et tous identiques",
        "Des produits de grandes marques vendus à petit prix : ce sont souvent des contrefaçons, et tu n'as pas le droit de les revendre",
        "Un vendeur qui ne répond jamais à tes messages",
        "Des délais de livraison qui changent sans arrêt ou qui ne sont pas indiqués",
      ] },
      { heading: "Garde toujours un plan B", paragraphs: [
        "Même un bon fournisseur peut tomber en rupture de stock ou augmenter ses prix. Une fois ton produit choisi, note un ou deux autres vendeurs qui proposent le même article. Si ton fournisseur principal a un souci, tu pourras changer rapidement sans bloquer tes commandes.",
      ] },
      { heading: "Relier ton fournisseur à ta boutique avec Vigenia", paragraphs: [
        "Avec Vigenia, tu peux partir directement du lien de ton produit chez le fournisseur : tu colles le lien AliExpress ou Alibaba, et ta boutique se crée autour de ce produit, avec ses photos, ses avis et une page produit claire. Le fournisseur reste relié à ta boutique : quand une commande arrive, tu sais tout de suite où commander le produit.",
        "Tu n'as pas encore de fournisseur ? Pendant le quiz, Vigenia te propose de chercher ton produit sur AliExpress ou Alibaba, puis de coller le lien de celui que tu as choisi. Tu peux essayer gratuitement et voir l'aperçu de ta boutique sur vigenia.com.",
      ] },
      { heading: "Les questions à poser à un fournisseur avant de travailler avec lui", paragraphs: ["Envoie un message court et poli par la messagerie de la plateforme, et garde les réponses :"], list: ["Combien de jours faut-il pour préparer et expédier une commande ?", "D'où part le colis pour un client en France, et quel mode de livraison proposez-vous ?", "Pouvez-vous envoyer le colis sans facture ni publicité à votre nom ?", "Que se passe-t-il si un colis arrive abîmé ou n'arrive pas ?", "Le stock est-il suffisant si les commandes augmentent ?"] },
      { heading: "Fournisseur en Asie ou en Europe : le comparatif", paragraphs: ["Les deux peuvent fonctionner, selon ton produit et ton public :"], list: ["Délais : souvent plus longs depuis l'Asie, plus courts depuis un entrepôt européen", "Prix d'achat : en général plus bas en Asie, plus élevés en Europe", "Choix de produits : très large en Asie, plus restreint en Europe", "Retours : plus simples à organiser quand le fournisseur est en Europe", "Pour un cadeau ou un achat pressé, un entrepôt proche est un vrai avantage"] },
      { heading: "Que faire quand une commande se passe mal", paragraphs: ["Un problème arrive tôt ou tard, même avec un bon fournisseur. Les bons réflexes :"], list: ["Demande des photos à ton client et transmets-les au fournisseur", "Ouvre un litige sur la plateforme sans dépasser le délai prévu", "Règle le problème de ton client sans attendre la fin du litige : c'est toi le vendeur responsable", "Note chaque incident pour savoir s'il faut changer de fournisseur"] },
      { heading: "Questions fréquentes sur les fournisseurs", paragraphs: [
        "AliExpress ou fournisseur européen ? AliExpress offre un grand choix à petit prix ; un fournisseur européen livre plus vite mais coûte souvent plus cher. Compare la marge finale et la satisfaction client.",
        "Combien de fournisseurs garder ? Un fournisseur principal et un fournisseur de secours pour ton produit phare, c'est une bonne base.",
        "Comment contacter un fournisseur ? Par la messagerie de la plateforme : sois précis, poli, et garde toutes les réponses par écrit.",
        "Peut-on demander un emballage neutre ? Beaucoup de fournisseurs l'acceptent : précise que le colis ne doit contenir ni facture ni publicité à leur nom, et vérifie-le sur ton échantillon.",
        "Comment repérer un fournisseur qui vend des contrefaçons ? Méfie-toi des logos de marques connues, des prix très bas pour un produit de marque et des photos où le logo est flouté. Dans le doute, ne vends pas ce produit.",
      ] },
      { heading: "En résumé", paragraphs: ["Pour choisir un fournisseur fiable : regarde les avis et les photos d'acheteurs, vérifie les délais vers la France, commande un échantillon, annonce des délais honnêtes et garde un fournisseur de secours. Ce sont des gestes simples, mais ce sont eux qui font revenir tes clients."] },
    ],
  },
  {
    slug: "trouver-produit-gagnant-dropshipping",
    title: "Trouver un produit gagnant en dropshipping : méthode, critères et grille pour choisir",
    excerpt: "Comment trouver un produit gagnant en dropshipping quand on débute ? Les 5 critères d'un bon produit, où chercher gratuitement, une grille pour comparer tes idées, les signes qu'un produit plaît, comment le tester sans gros budget et quand l'abandonner.",
    category: "Guide",
    date: "2026-11-20",
    readingMinutes: 9,
    updated: "2026-12-03",
    links: [
      { href: "/questions/comment-trouver-un-produit-sur-tiktok", label: "Trouver un produit sur TikTok" },
      { href: "/questions/quels-produits-eviter-quand-on-debute", label: "Les produits à éviter quand on débute" },
      { href: "/classements/meilleurs-produits-a-vendre-en-ligne", label: "Classement des produits à vendre en ligne" },
      { href: "/idees-produits", label: "Idées de produits par univers" },
      { href: "/quiz", label: "Le quiz Vigenia pour trouver ton produit" },
    ],
    sections: [
      { paragraphs: ["En résumé : un produit gagnant règle un problème visible, se comprend en quelques secondes de vidéo, ne se trouve pas partout au même prix et te laisse une marge après tous les frais. Cherche-le sur TikTok, chez les fournisseurs et dans ton quotidien, compare tes idées avec une grille, puis teste vite avec quelques vidéos.", "Un « produit gagnant », c'est simplement un produit que des gens ont envie d'acheter, au bon prix, et que tu peux faire connaître facilement. Personne ne peut te garantir qu'un produit va marcher. En revanche, une bonne méthode t'évite de perdre du temps et de l'argent sur des produits qui n'avaient aucune chance."] },
      { heading: "Les 5 critères d'un bon premier produit", paragraphs: ["Avant de tomber amoureux d'un produit, vérifie qu'il coche ces cases :"], list: [
        "Il règle un problème clair ou fait gagner du temps (« plus de poils sur le canapé », « un café glacé en 2 minutes »)",
        "Il se comprend en quelques secondes de vidéo, sans long discours",
        "Il ne se trouve pas facilement en supermarché au même prix",
        "Tu peux le revendre au moins 2,5 à 3 fois son prix d'achat, pour couvrir la livraison et la publicité",
        "Il n'est ni fragile, ni encombrant, ni réglementé (pas de médicaments, pas d'électronique dangereuse, pas de marque connue)",
      ] },
      { heading: "Où chercher des idées", paragraphs: ["Les meilleures idées viennent de ce que les gens regardent déjà :"], list: [
        "TikTok et Instagram Reels : cherche « tiktok made me buy it », « gadget maison », « astuce cuisine » et repère les vidéos où les commentaires demandent « où l'acheter ? »",
        "AliExpress et CJ Dropshipping : regarde les produits avec beaucoup de commandes et de bons avis (4,5 étoiles et plus)",
        "Amazon : les catégories « Meilleures ventes » et « Envies du moment » montrent ce qui se vend en ce moment",
        "Ton quotidien : un problème que tu as, tes amis ou ta famille, c'est souvent un bon point de départ",
      ] },
      { heading: "Vérifier avant de se lancer", paragraphs: ["Une fois que tu as 3 ou 4 idées, compare-les. Regarde si d'autres boutiques le vendent déjà (c'est plutôt bon signe : il y a une demande), à quel prix, et ce que disent les avis clients. Les avis négatifs sont une mine d'or : ils te disent quoi améliorer ou quoi promettre dans ta propre boutique.", "Commande aussi un échantillon chez ton fournisseur. Tu verras la qualité réelle, le délai de livraison, et tu pourras faire tes propres photos et vidéos."] },
      { heading: "Les pièges à éviter", paragraphs: ["Ne vends pas de produits de marque (contrefaçon), de produits médicaux ou de cosmétiques sans vérifier les règles, ni de produits qui promettent des résultats miracles. Méfie-toi aussi des listes de « produits gagnants » vendues en ligne : si tout le monde vend le même produit au même moment, la concurrence fait vite baisser tes marges."] },
      { heading: "Exemple : analyser un produit avant de le choisir", paragraphs: [
        "Prends un organiseur de tiroir : règle-t-il un problème ? Oui, le désordre. Se montre-t-il en vidéo ? Oui, avec un avant / après. Est-il léger et solide ? Oui. Laisse-t-il une marge après tous les frais ? À calculer avec le vrai prix fournisseur. Si la réponse est oui partout, il mérite un test avec quelques vidéos.",
      ] },
      { heading: "Une grille pour comparer tes idées", paragraphs: ["Donne à chaque idée une note de 1 à 5 sur ces six points, puis additionne :"], list: ["Le problème qu'il règle est-il clair et fréquent ?", "Fait-il réagir en vidéo dès les premières secondes ?", "La marge reste-t-elle correcte après tous les frais ?", "Est-il léger, solide et simple à expédier ?", "La concurrence laisse-t-elle de la place pour un angle différent ?", "As-tu envie d'en parler pendant plusieurs semaines ?"] },
      { heading: "Les signes qu'un produit plaît vraiment", paragraphs: ["Les vues seules ne suffisent pas. Ce qui compte :"], list: ["Des commentaires qui demandent où l'acheter ou combien il coûte", "Des vidéos enregistrées et partagées, pas seulement aimées", "Des ajouts au panier sur ta boutique", "Des questions précises par message (taille, couleur, délai)", "Une première vente arrivée sans publicité payante"] },
      { heading: "Quand abandonner un produit", paragraphs: ["Un test ne veut dire quelque chose que s'il a eu assez de vues et de visites. Si tes vidéos font réagir mais que personne n'achète, le problème vient souvent de la page produit, du prix ou des délais : corrige-les avant de jeter le produit. Si personne ne réagit après plusieurs angles de vidéo différents, passe au suivant plutôt que de t'acharner."] },
      { heading: "Questions fréquentes sur les produits gagnants", paragraphs: [
        "Un produit gagnant l'est-il pour tout le monde ? Non : le même produit peut marcher chez un vendeur et pas chez un autre, selon la présentation, le public et le moment.",
        "Faut-il acheter une liste de produits gagnants ? Les listes vendues sont souvent partagées avec des milliers de personnes ; ta propre recherche te donne un angle plus original.",
        "Combien de temps tester un produit ? Assez pour avoir des données réelles : plusieurs vidéos et quelques centaines de visites, plutôt qu'une seule journée.",
        "Les produits tendance sont-ils une bonne idée ? Ils peuvent se vendre vite, mais la mode passe aussi vite et les concurrents arrivent en masse. Pour débuter, un produit utile toute l'année est plus simple à tester.",
        "Peut-on trouver un produit gagnant grâce à l'IA ? L'IA aide à trouver des idées et à les comparer, mais seule une vraie réaction du public prouve qu'un produit se vend. Le quiz Vigenia propose des pistes adaptées à ton profil, à tester ensuite.",
      ] },
      { heading: "Tester vite, sans dépenser beaucoup", paragraphs: ["Le plus important n'est pas de trouver le produit parfait du premier coup, mais de tester vite. Crée une boutique simple pour un seul produit, publie quelques vidéos sur TikTok, et regarde les réactions pendant une semaine. Si ça ne prend pas, passe au suivant.", "Avec Vigenia, tu colles le lien du produit (ou tu fais le quiz si tu n'as pas encore d'idée) et la boutique est prête en quelques minutes. Tu peux donc tester plusieurs produits sans passer des jours sur chaque boutique."] },
    ],
  },
  {
    slug: "lancer-boutique-dropshipping-debutant",
    title: "Lancer sa boutique en dropshipping quand on débute : le plan semaine par semaine",
    excerpt: "Comment lancer une boutique de dropshipping quand on débute ? Le plan sur 4 semaines (produit, fournisseur, boutique Shopify, préparation, premiers visiteurs), le budget à prévoir, le statut, les erreurs qui font échouer un lancement et quoi faire après l'ouverture.",
    category: "Shopify",
    date: "2026-11-20",
    readingMinutes: 10,
    updated: "2026-12-03",
    links: [
      { href: "/questions/faut-il-un-statut-pour-faire-du-dropshipping", label: "Faut-il un statut pour le dropshipping ?" },
      { href: "/questions/peut-on-vendre-en-ligne-quand-on-est-mineur", label: "Vendre en ligne quand on est mineur" },
      { href: "/blog/creer-boutique-shopify-etapes", label: "Créer une boutique Shopify étape par étape" },
      { href: "/blog/trouver-premiers-clients-boutique-en-ligne", label: "Trouver ses premiers clients" },
      { href: "/blog/premiere-vente-shopify", label: "Faire sa première vente sur Shopify" },
    ],
    sections: [
      { paragraphs: ["En résumé : pour lancer ta boutique de dropshipping, choisis un produit et un fournisseur fiable, crée une boutique claire centrée sur ce produit, prépare paiements, livraison et pages légales, puis fais venir tes premiers visiteurs avec des vidéos gratuites. Compte quelques semaines, et souvent plusieurs tests avant un produit qui marche.", "Le dropshipping, c'est vendre un produit sans le stocker : quand un client commande sur ta boutique, ton fournisseur l'expédie directement chez lui. C'est une façon accessible de démarrer, mais ce n'est pas de l'argent facile. Voici un plan réaliste sur 4 semaines pour un débutant."] },
      { heading: "Semaine 1 : choisir ton produit et ton fournisseur", paragraphs: ["Fais une liste de 5 produits qui règlent un problème clair, puis garde-en un ou deux. Vérifie chez le fournisseur les avis, les délais de livraison vers la France et la qualité des photos. Commande un échantillon si tu peux."] },
      { heading: "Semaine 2 : créer ta boutique", paragraphs: ["Crée ton compte Shopify, puis ta boutique : nom de marque, design, fiche produit, pages légales. C'est l'étape la plus longue quand on la fait à la main.", "C'est là qu'un outil comme Vigenia fait gagner le plus de temps : à partir du lien de ton produit, il crée le nom, le design, les textes, les photos et la fiche produit. Tu relis, tu ajustes, puis tu l'importes dans Shopify en 2 étapes guidées."] },
      { heading: "Semaine 3 : préparer la vente", paragraphs: ["Avant d'ouvrir, vérifie ces points dans Shopify :"], list: [
        "Paiements activés (Shopify Payments ou autre)",
        "Tarifs et délais de livraison réalistes, affichés sur la fiche produit",
        "Pages légales : mentions légales, CGV, retours, confidentialité",
        "Une commande test passée de bout en bout",
        "Le mot de passe de la boutique retiré",
      ] },
      { heading: "Semaine 4 : faire venir tes premiers visiteurs", paragraphs: ["Sans visiteurs, pas de ventes. Commence gratuitement : crée un compte TikTok pour ta boutique et publie 1 à 3 vidéos par jour qui montrent le produit en action (avant/après, problème puis solution, réaction). Quand une vidéo marche bien, tu peux mettre un petit budget de publicité dessus, pas avant."] },
      { heading: "Le budget à prévoir pour démarrer", paragraphs: ["Les postes de dépense d'un premier lancement :"], list: ["L'abonnement Shopify, dont le prix est affiché sur le site officiel", "Un nom de domaine, facultatif les premiers jours", "Un ou deux échantillons du produit", "D'éventuelles applications, à limiter au strict nécessaire", "La publicité, seulement après un test gratuit qui a fait réagir", "La création de la boutique : toi-même, ou avec Vigenia (aperçu gratuit, puis Ma boutique 39 € une fois)"] },
      { heading: "Les erreurs qui font échouer un premier lancement", paragraphs: ["Elles reviennent chez beaucoup de débutants :"], list: ["Mettre des dizaines de produits au lieu d'en tester un seul", "Payer de la publicité avant d'avoir une vidéo qui fait réagir", "Ouvrir sans pages légales ni délais de livraison clairs", "Abandonner au bout de quelques jours, sans avoir testé plusieurs vidéos", "Copier la boutique d'un autre vendeur au lieu de trouver son propre angle"] },
      { heading: "Après l'ouverture : les bons réflexes", paragraphs: ["Une fois la boutique en ligne, le travail change :"], list: ["Répondre à chaque message dans la journée", "Passer les commandes chez le fournisseur sans attendre et envoyer le numéro de suivi", "Regarder chaque semaine les visites, les ajouts au panier et les ventes", "Améliorer la page produit avant de changer de produit", "Demander un avis aux premiers clients, une fois le colis reçu"] },
      { heading: "Questions fréquentes pour débuter en dropshipping", paragraphs: [
        "Quel budget pour débuter ? Prévois au minimum l'abonnement de ta plateforme et un échantillon du produit ; la publicité peut attendre que le produit ait fait ses preuves.",
        "Faut-il un statut pour commencer ? Oui dès que tu vends régulièrement ; les démarches sont expliquées sur service-public.fr.",
        "Peut-on aller plus vite que 4 semaines ? Oui : avec Vigenia, la boutique complète est prête en quelques minutes, ce qui te laisse plus de temps pour les vidéos et les tests.",
        "Combien de produits mettre dans sa boutique au départ ? Un seul, avec éventuellement quelques variantes. Une boutique centrée sur un produit est plus simple à présenter, à tester et à faire connaître.",
        "Shopify est-il obligatoire pour faire du dropshipping ? Non, d'autres solutions existent. Shopify est très utilisé parce qu'il se relie facilement aux fournisseurs, aux moyens de paiement et aux applications de dropshipping.",
      ] },
      { heading: "Ce qu'il faut savoir avant de se lancer", paragraphs: ["Le dropshipping demande de la régularité : la plupart des gens testent plusieurs produits avant d'en trouver un qui se vend. En France, c'est une vraie activité commerciale : au-delà d'un petit test, il faut un statut (micro-entreprise par exemple) et respecter les règles de vente à distance. Si tu es mineur, renseigne-toi avec tes parents : leur accord et leur aide sont nécessaires."] },
    ],
  },
  {
    slug: "generateur-boutique-shopify-ia",
    title: "Générateur de boutique Shopify IA : comment le choisir (7 critères, comparatif et pièges)",
    excerpt: "Quel générateur de boutique Shopify par IA choisir ? Ce qu'un bon outil fait vraiment, les 7 questions à poser avant de payer, le comparatif générateur IA, thème seul ou freelance, comment tester un outil gratuitement et les signaux d'alerte.",
    category: "Guide",
    date: "2026-11-20",
    readingMinutes: 8,
    updated: "2026-12-03",
    links: [
      { href: "/blog/creer-boutique-shopify-avec-ia", label: "Créer une boutique Shopify avec l'IA" },
      { href: "/boutique-shopify-cle-en-main", label: "Boutique Shopify clé en main" },
      { href: "/questions/comment-creer-une-boutique-shopify-quand-on-debute", label: "Créer une boutique Shopify quand on débute" },
      { href: "/tarifs", label: "Les tarifs de Vigenia" },
      { href: "/quiz", label: "Créer l'aperçu gratuit de ta boutique" },
    ],
    sections: [
      { paragraphs: ["En résumé : un bon générateur de boutique Shopify par IA te montre un aperçu avant de payer, écrit des textes propres à ton produit, crée des photos nettes sans logo, adapte le design à ta niche, se modifie sans code et installe la boutique dans ton compte Shopify avec des étapes guidées, pour un prix clair.", "Les générateurs de boutique Shopify par IA se multiplient. Certains créent une vraie boutique prête à vendre, d'autres changent juste les couleurs d'un modèle. Voici les questions à se poser pour choisir sans se tromper."] },
      { heading: "1. Est-ce que je vois le résultat avant de payer ?", paragraphs: ["Un bon outil te montre au moins un aperçu de ta boutique avant de te demander ta carte. Si tu dois payer sans rien voir, méfie-toi."] },
      { heading: "2. Les textes sont-ils écrits pour MON produit ?", paragraphs: ["La boutique doit parler de ton produit et de tes clients, pas reprendre des phrases toutes faites. Relis la fiche produit : si elle pourrait convenir à n'importe quel produit, c'est mauvais signe."] },
      { heading: "3. Les photos sont-elles nettes et sans logo ?", paragraphs: ["Les photos font vendre. Vérifie qu'elles sont nettes, qu'elles montrent bien le produit et qu'elles ne contiennent pas de logo de marque, ce qui pourrait poser problème."] },
      { heading: "4. Le design change-t-il selon le produit ?", paragraphs: ["Une boutique de soins de la peau ne doit pas ressembler à une boutique de gadgets tech. Un bon générateur adapte le style, les couleurs et l'ordre des sections au produit."] },
      { heading: "5. Est-ce que je peux modifier facilement ?", paragraphs: ["Tu dois pouvoir changer un titre, une couleur ou un prix sans savoir coder, idéalement en écrivant simplement ce que tu veux."] },
      { heading: "6. Comment la boutique arrive-t-elle dans Shopify ?", paragraphs: ["Demande-toi comment la boutique passe dans ton compte Shopify et combien d'étapes ça demande. Une installation guidée, avec des explications claires, évite de rester bloqué à la dernière étape."] },
      { heading: "7. Le prix est-il clair et sans engagement ?", paragraphs: ["Méfie-toi des prix cachés et des abonnements difficiles à arrêter. Vérifie que tu peux arrêter quand tu veux, et ce que tu gardes si tu arrêtes."] },
      { heading: "Ce que fait un générateur de boutique IA, concrètement", paragraphs: ["Tu donnes une description ou le lien d'un produit. L'outil analyse ce produit, propose un nom, un style, des textes, des photos et une structure de page, puis prépare un thème que tu installes dans Shopify.", "Le résultat n'a rien de magique : c'est une base complète, prête à être relue, ajustée et surtout présentée à de vrais clients. Le choix du produit et la façon de le faire connaître restent ton travail."] },
      { heading: "Générateur IA, thème seul ou freelance : le comparatif", paragraphs: ["Trois façons d'obtenir ta boutique, trois compromis :"], list: ["Thème seul : tu as le design, mais tous les textes, les photos et les réglages restent à faire toi-même", "Freelance : du sur-mesure, mais un budget plus élevé, plus de délai et des allers-retours", "Générateur IA : une boutique complète en quelques minutes, à relire et à ajuster, pour un coût plus bas"] },
      { heading: "Comment tester un générateur avant de t'engager", paragraphs: ["Cinq vérifications, dans cet ordre :"], list: ["Lance un aperçu avec un vrai produit que tu veux vendre, pas un exemple au hasard", "Lis la fiche produit jusqu'au bout et vérifie chaque information", "Ouvre l'aperçu sur ton téléphone, là où tes clients le verront", "Demande une modification simple et regarde si elle est bien appliquée", "Lis la page des prix : ce qui se paie une fois, ce qui se paie au mois, et ce que tu gardes si tu arrêtes"] },
      { heading: "Les signaux d'alerte", paragraphs: ["Passe ton chemin si l'outil :"], list: ["Ajoute de faux avis clients ou de faux compteurs de stock", "Promet des revenus ou des ventes garanties", "Demande ta carte avant de montrer le moindre aperçu", "Garde ta boutique chez lui au lieu de l'installer sur ton propre compte Shopify"] },
      { heading: "Questions fréquentes sur les générateurs de boutique IA", paragraphs: [
        "Une boutique générée par IA est-elle bien référencée sur Google ? Elle part avec des textes et une structure propres ; pour bien se classer, il faut ensuite du contenu utile et du temps.",
        "Peut-on modifier la boutique après la génération ? Avec Vigenia, oui : tu modifies les textes, les photos et les couleurs avant et après l'installation sur Shopify.",
        "Faut-il déjà avoir un compte Shopify ? Tu peux voir l'aperçu sans compte Shopify ; il en faut un pour installer et publier ta boutique.",
        "Un générateur IA remplace-t-il un développeur Shopify ? Pour une boutique simple centrée sur un produit, souvent oui. Pour des fonctions sur mesure ou des connexions à d'autres logiciels, un développeur reste utile.",
        "Combien coûte un générateur de boutique IA ? Les prix varient beaucoup d'un outil à l'autre. Chez Vigenia, l'aperçu est gratuit, la boutique seule coûte 39 € une fois et l'abonnement Starter commence à 29 €/mois ; l'abonnement Shopify s'ajoute, au prix affiché sur son site.",
      ] },
      { heading: "Et Vigenia dans tout ça ?", paragraphs: ["Nous avons créé Vigenia en suivant justement ces règles : un aperçu de ta boutique avant de payer, des textes écrits pour ton produit, des photos créées par l'IA sans logo de marque, 4 styles de boutique choisis selon ta niche, un éditeur où tu écris tes modifications, une installation dans Shopify en 2 étapes guidées, et un abonnement sans engagement. À toi de comparer."] },
    ],
  },
  {
    slug: "premiere-vente-shopify",
    title: "Faire sa première vente sur Shopify : 10 actions concrètes et un plan sur 14 jours",
    excerpt: "Ta boutique Shopify est en ligne mais personne n'achète ? 10 actions concrètes et gratuites pour tes premiers visiteurs, comment trouver ce qui bloque, un plan sur 14 jours, les erreurs qui retardent la première vente et quoi faire après la première commande.",
    category: "Conversion",
    date: "2026-11-20",
    readingMinutes: 9,
    updated: "2026-12-03",
    links: [
      { href: "/blog/trouver-premiers-clients-boutique-en-ligne", label: "Trouver ses premiers clients" },
      { href: "/blog/ameliorer-taux-de-conversion-shopify", label: "Améliorer son taux de conversion" },
      { href: "/blog/relancer-paniers-abandonnes", label: "Relancer les paniers abandonnés" },
      { href: "/blog/obtenir-avis-clients-boutique-en-ligne", label: "Obtenir de vrais avis clients" },
      { href: "/blog/vendre-sur-tiktok-boutique-en-ligne", label: "Vendre avec TikTok" },
    ],
    sections: [
      { paragraphs: ["En résumé : pour faire ta première vente sur Shopify, amène des visiteurs chaque jour (vidéos courtes, communautés, entourage), puis rends ta boutique rassurante sur téléphone : prix, délais, retours et contact visibles près du bouton d'achat. Si des visiteurs viennent sans acheter, corrige la page avant de changer de produit.", "Une boutique en ligne sans visiteurs, c'est un magasin dans une rue où personne ne passe. Voici 10 actions concrètes, la plupart gratuites, pour faire venir du monde et décrocher ta première vente. Aucune n'est magique : c'est leur régularité qui fait la différence."] },
      { heading: "Faire venir des visiteurs", paragraphs: [], list: [
        "1. Publie 1 à 3 vidéos courtes par jour sur TikTok et Instagram Reels : le produit en action, un avant/après, une réaction",
        "2. Montre le problème dans les 2 premières secondes de chaque vidéo, sinon les gens passent",
        "3. Mets le lien de ta boutique dans ta bio et réponds à tous les commentaires",
        "4. Parle de ton produit là où ta cible discute déjà : groupes Facebook, forums, Reddit, en aidant vraiment plutôt qu'en faisant de la pub",
        "5. Demande à ton entourage de partager ta boutique et de te donner un avis honnête",
      ] },
      { heading: "Transformer les visiteurs en clients", paragraphs: [], list: [
        "6. Vérifie ta fiche produit sur téléphone : la plupart des visiteurs viennent du mobile",
        "7. Affiche clairement le prix, les délais de livraison et la politique de retour, juste à côté du bouton d'achat",
        "8. Propose une offre simple : livraison offerte, ou un prix réduit pour 2 produits",
        "9. Ajoute de vrais avis clients dès que tu en as, jamais de faux avis (c'est interdit et ça se voit)",
        "10. Regarde tes chiffres dans Shopify : si les gens visitent mais n'achètent pas, travaille la page ; si personne ne visite, travaille tes vidéos",
      ] },
      { heading: "Et la publicité payante ?", paragraphs: ["Attends d'avoir une vidéo qui marche bien en gratuit avant de payer de la publicité. Commence avec un petit budget par jour, que tu peux te permettre de perdre, sur une seule vidéo, et coupe si ça ne rapporte rien au bout de quelques jours."] },
      { heading: "Combien de temps pour faire sa première vente sur Shopify ?", paragraphs: [
        "Ça dépend surtout du trafic que tu amènes : sans visiteurs, pas de vente. Avec des vidéos régulières ou une petite publicité bien ciblée, les premières ventes peuvent arriver en quelques jours comme en quelques semaines. Regarde d'abord si les visiteurs ajoutent au panier : c'est le signe que le produit plaît.",
      ] },
      { heading: "Trouver ce qui bloque, selon tes chiffres", paragraphs: ["Ouvre les statistiques de Shopify et repère où les visiteurs s'arrêtent :"], list: ["Très peu de visites : le travail est à faire sur tes vidéos et ta visibilité, pas sur la boutique", "Des visites mais aucun ajout au panier : la page, le prix ou les photos ne convainquent pas", "Des ajouts au panier sans achat : frais de livraison surprises, manque de confiance ou paiement compliqué", "Des paiements commencés puis abandonnés : vérifie les moyens de paiement et refais une commande test"] },
      { heading: "Un plan sur 14 jours", paragraphs: ["Un exemple d'organisation, à adapter à ton temps libre :"], list: ["Jours 1 et 2 : relire toute la boutique sur téléphone et passer une commande test", "Jours 3 à 7 : publier une vidéo par jour, chacune avec un angle différent", "Jour 8 : repérer les vidéos qui ont amené des visites et des ajouts au panier", "Jours 9 à 13 : refaire des vidéos dans le style de celles qui ont marché, corriger la page si besoin", "Jour 14 : faire le bilan, puis continuer, ajuster l'offre ou tester un autre produit"] },
      { heading: "Les erreurs qui retardent la première vente", paragraphs: ["Elles sont fréquentes et faciles à éviter :"], list: ["Attendre que la boutique soit parfaite avant d'en parler", "Changer de produit tous les deux jours, sans laisser au test le temps de donner des résultats", "Payer des applications avant d'avoir la moindre vente", "Ajouter de faux avis ou un faux compte à rebours", "Laisser des messages de clients sans réponse"] },
      { heading: "Questions fréquentes sur la première vente", paragraphs: [
        "J'ai des visites mais pas de ventes : que faire ? Vérifie la fiche produit sur téléphone, les frais de livraison affichés et les éléments de confiance (avis réels, politique de retour, contact).",
        "Faut-il faire une promotion de lancement ? Une vraie offre limitée peut aider, à condition qu'elle soit honnête et que ta marge le permette.",
        "Que faire après la première vente ? Livre vite, demande un avis honnête et analyse d'où est venu ce client pour refaire la même chose.",
        "Faut-il acheter des avis pour sa première vente ? Non : les faux avis sont interdits et font fuir la confiance. Mise sur des photos réelles, des délais clairs et une politique de retour visible.",
        "Que faire si ma première commande arrive en retard ? Préviens ton client avant qu'il s'inquiète, donne-lui le suivi et propose une solution s'il le souhaite. Un premier client bien traité peut devenir ton premier avis.",
      ] },
      { heading: "Une boutique qui donne confiance", paragraphs: ["Une boutique propre, avec de belles photos et des textes clairs, rassure les visiteurs. Si la tienne ne te convainc pas toi-même, commence par là. Vigenia peut la créer ou la refaire à partir du lien de ton produit en quelques minutes, pour que tu puisses passer ton temps sur ce qui compte : faire venir des clients."] },
    ],
  },
  {
    slug: "creer-boutique-shopify-avec-ia",
    title: "Créer une boutique Shopify avec l'IA : les étapes, ce que l'IA fait vraiment et ses limites",
    excerpt: "Comment créer une boutique Shopify avec l'IA ? Ce que l'IA fait en quelques minutes (textes, photos, design), ce qui reste à faire toi-même, les étapes, les outils IA de Shopify, un exemple, la checklist pour relire une boutique générée et les pièges à éviter.",
    category: "Guide",
    date: "2026-11-07",
    readingMinutes: 8,
    updated: "2026-12-03",
    links: [
      { href: "/blog/generateur-boutique-shopify-ia", label: "Bien choisir un générateur de boutique IA" },
      { href: "/blog/creer-boutique-shopify-sans-coder", label: "Créer une boutique Shopify sans coder" },
      { href: "/boutique-shopify-cle-en-main", label: "Boutique Shopify clé en main" },
      { href: "/questions/quels-outils-d-ia-utiliser-pour-un-business-en-ligne", label: "Quels outils d'IA pour un business en ligne ?" },
      { href: "/quiz", label: "Créer l'aperçu gratuit de ta boutique" },
    ],
    sections: [
      { paragraphs: ["En résumé : pour créer une boutique Shopify avec l'IA, tu décris ton produit ou tu colles son lien, l'outil génère le nom, le design, les textes, les photos et les pages, tu relis et modifies, puis tu installes la boutique sur ton compte Shopify. L'IA fait gagner des heures ; le produit, les prix et la vente restent à toi.", "Les outils d'IA promettent une boutique Shopify « en un clic ». La réalité est plus nuancée : l'IA fait très bien une grande partie du travail le plus long, mais certaines décisions restent les tiennes. Voici, sans exagérer, ce qu'elle fait et ce qu'elle ne fait pas."] },
      { heading: "Ce que l'IA fait très bien", paragraphs: ["Le plus long dans une boutique, ce n'est pas la technique : c'est d'écrire et de mettre en forme. C'est exactement là que l'IA fait gagner des heures."], list: [
        "Écrire la fiche produit : titre court, description, points forts, réponses aux objections",
        "Rédiger le titre et la description que Google affiche dans ses résultats (SEO)",
        "Créer un design cohérent : couleurs, typographies, sections de la page d'accueil",
        "Préparer les photos du produit à partir de celles du fournisseur",
        "Écrire les pages importantes : FAQ, livraison, retours, contact",
      ] },
      { heading: "Ce qui reste à faire toi-même", paragraphs: ["Aucune IA ne peut (ni ne devrait) faire ces étapes à ta place, parce qu'elles engagent ton nom, ton argent ou tes clients :"], list: [
        "Choisir un produit qui se vend et un fournisseur fiable",
        "Activer les paiements et régler la livraison dans Shopify",
        "Vérifier les prix, les délais et les promesses affichés",
        "Faire connaître ta boutique : réseaux sociaux, contenu, publicité",
      ] },
      { heading: "Les pièges à éviter", paragraphs: ["Une boutique générée sans relecture peut contenir des promesses fausses ou des délais irréalistes. Relis toujours tout avant de publier. Méfie-toi aussi des outils qui proposent de faux avis clients ou de faux compteurs « plus que 2 en stock » : c'est interdit par la loi en France et ça détruit la confiance des clients."] },
      { heading: "Créer une boutique Shopify avec l'IA : les étapes", paragraphs: [
        "1. Choisis ton produit et colle son lien ou décris-le. 2. Regarde l'aperçu généré : nom, design, textes, photos. 3. Modifie ce qui ne te plaît pas. 4. Installe la boutique sur ton compte Shopify. 5. Passe une commande test, puis publie. Avec Vigenia, l'aperçu est gratuit : tu vois le résultat avant de décider.",
      ] },
      { heading: "Les outils d'IA intégrés à Shopify", paragraphs: ["Shopify propose ses propres fonctions d'IA, sous les noms Shopify Magic et Sidekick : aide à la rédaction des descriptions, retouche de photos, suggestions dans l'administration. Leur disponibilité dépend de ton offre et de ta langue.", "Ces fonctions aident sur une tâche à la fois. Un générateur de boutique complet prépare tout d'un coup : nom, design, textes et pages, cohérents entre eux. Les deux se complètent très bien."] },
      { heading: "Exemple : d'une phrase à une boutique", paragraphs: ["Tu écris : « une gourde isotherme pour les étudiants qui passent la journée à la fac ». L'IA propose un nom court, un style simple et coloré, une accroche autour des boissons qui restent chaudes en cours, des photos de la gourde sur un bureau, une fiche produit qui répond aux questions (contenance, lavage, fuites) et des offres par lot. Toi, tu vérifies chaque information auprès du fournisseur avant de publier."] },
      { heading: "Relire une boutique générée : la checklist", paragraphs: ["Avant de publier, contrôle ces points un par un :"], list: ["Les prix et les variantes sont justes", "Les délais de livraison correspondent à ceux de ton fournisseur", "Aucune promesse que le produit ne peut pas tenir, surtout sur la santé", "Aucun logo ni nom de marque appartenant à quelqu'un d'autre", "Les pages retours, conditions de vente et contact sont complètes", "Tout se lit bien sur un téléphone"] },
      { heading: "Questions fréquentes sur la boutique Shopify créée par IA", paragraphs: [
        "Les textes générés sont-ils uniques ? Ils sont écrits pour ton produit, mais relis-les et ajoute ce que tu sais vraiment de ton produit pour qu'ils te ressemblent.",
        "Les photos sont-elles libres d'utilisation ? Les photos créées pour ta boutique peuvent être utilisées sur ta boutique ; évite d'y mettre des logos ou des marques.",
        "Combien de temps ça prend ? Quelques minutes pour l'aperçu, puis le temps de relire et de régler ta boutique Shopify.",
        "Peut-on créer une boutique Shopify avec ChatGPT ? Un assistant conversationnel peut t'aider à écrire des textes, mais il ne construit pas le thème ni les pages dans Shopify : tu dois tout copier et mettre en forme toi-même. Un générateur de boutique fait cette mise en place.",
        "Une boutique créée par IA m'appartient-elle ? Avec Vigenia, oui : la boutique est installée sur ton propre compte Shopify. Tu en restes propriétaire, comme de tes clients et de tes ventes.",
      ] },
      { heading: "Comment ça se passe avec Vigenia", paragraphs: ["Avec Vigenia, tu colles le lien d'un produit (AliExpress, Amazon ou autre). L'IA lit la page, puis crée la boutique complète : design, textes, photos, fiche produit et pages importantes. Tu vois un aperçu, tu modifies ce que tu veux en écrivant simplement ta demande (« mets un fond noir », « ton plus premium »), puis tu l'installes sur ta boutique Shopify.", "Vigenia s'occupe de la partie longue. Toi, tu gardes les décisions importantes : le produit, les prix et la façon de vendre."] },
    ],
  },
  {
    slug: "creer-boutique-shopify-sans-coder",
    title: "Créer une boutique Shopify sans savoir coder : le guide débutant en 7 étapes",
    excerpt: "Comment créer une boutique Shopify sans savoir coder ? Les 7 étapes dans l'ordre (produit, compte, fiche produit, thème, pages, paiements, test), où cliquer dans Shopify, le vocabulaire à connaître, ce qu'il faut préparer, les erreurs de débutant et comment aller plus vite.",
    category: "Shopify",
    date: "2026-11-06",
    readingMinutes: 9,
    updated: "2026-12-03",
    links: [
      { href: "/blog/creer-boutique-shopify-etapes", label: "Les 7 étapes qui comptent vraiment" },
      { href: "/questions/quel-theme-shopify-choisir-pour-debuter", label: "Quel thème Shopify choisir pour débuter ?" },
      { href: "/blog/gerer-boutique-shopify-telephone", label: "Gérer sa boutique Shopify depuis son téléphone" },
      { href: "/blog/combien-coute-boutique-shopify", label: "Prix Shopify : tous les frais" },
      { href: "/questions/comment-connecter-un-nom-de-domaine-a-shopify", label: "Connecter un nom de domaine à Shopify" },
    ],
    sections: [
      { paragraphs: ["En résumé : oui, tu peux créer une boutique Shopify sans écrire une ligne de code. Tout se règle avec des menus : tu crées ton compte, ajoutes ton produit, choisis un thème gratuit, crées tes pages, actives les paiements et la livraison, puis passes une commande test avant d'ouvrir.", "Bonne nouvelle : Shopify a été conçu pour les gens qui ne savent pas coder. Tout se fait avec des menus, des boutons et des champs à remplir. Ce qui bloque les débutants, ce n'est pas la technique, c'est de savoir par où commencer. Voici l'ordre à suivre."] },
      { heading: "1. Choisir un seul produit pour commencer", paragraphs: ["Une boutique avec un seul produit est plus simple à créer, plus facile à faire connaître et plus crédible. Choisis un produit qui règle un vrai problème, que tu peux expliquer en une phrase, et dont le prix laisse une marge après le coût du produit, de la livraison et de la publicité."] },
      { heading: "2. Créer ton compte Shopify", paragraphs: ["Va sur shopify.com et crée un compte avec ton e-mail. Shopify propose en général une période d'essai : profite-en pour tout construire avant de payer un abonnement. Choisis ensuite le nom de ta boutique : court, facile à écrire, et disponible en nom de domaine."] },
      { heading: "3. Ajouter ton produit", paragraphs: ["Dans Produits > Ajouter un produit, remplis le titre, la description, le prix, les photos et les variantes (taille, couleur). Écris la description pour ton client : commence par ce que le produit lui apporte, puis donne les détails techniques."] },
      { heading: "4. Choisir et régler un thème", paragraphs: ["Le thème, c'est le design de ta boutique. Dans Boutique en ligne > Thèmes, tu peux en choisir un gratuit et le modifier avec l'éditeur, sans écrire de code : couleurs, polices, images, sections de la page d'accueil."] },
      { heading: "5. Créer les pages obligatoires", paragraphs: ["Pour vendre en France, il te faut au minimum ces pages. Shopify peut générer des modèles dans Paramètres > Politiques, mais relis-les et adapte-les à ta situation :"], list: ["Mentions légales", "Conditions générales de vente", "Politique de retour et de remboursement", "Politique de confidentialité", "Contact"] },
      { heading: "6. Activer les paiements et la livraison", paragraphs: ["Dans Paramètres > Paiements, active Shopify Payments ou un autre moyen de paiement. Dans Paramètres > Expédition et livraison, indique tes tarifs et tes délais. Affiche ensuite ces délais clairement sur la fiche produit : c'est une des premières questions des clients."] },
      { heading: "7. Tester une commande", paragraphs: ["Avant d'ouvrir, passe une commande test pour vérifier que tout fonctionne, du panier jusqu'au mail de confirmation. Puis retire le mot de passe de ta boutique dans Boutique en ligne > Préférences."] },
      { heading: "Le vocabulaire Shopify à connaître", paragraphs: ["Six mots reviennent partout dans l'administration :"], list: ["Thème : le design de ta boutique, que tu modifies dans l'éditeur", "Section : un bloc de page (bannière, avis, FAQ) que tu ajoutes, déplaces ou masques", "Collection : un groupe de produits, par exemple « Nouveautés »", "Variante : une taille ou une couleur d'un même produit", "Application : un module en plus, installé depuis l'App Store Shopify", "Domaine : l'adresse de ta boutique sur internet"] },
      { heading: "Ce qu'il faut préparer avant de commencer", paragraphs: ["Avoir ces éléments sous la main évite de bloquer en plein milieu :"], list: ["Le nom de ta boutique, déjà vérifié", "Ton prix de vente, calculé avec tous les frais", "Des photos nettes du produit", "Les vrais délais de livraison de ton fournisseur", "Une adresse e-mail dédiée au service client", "Les informations de ton statut, pour les pages légales"] },
      { heading: "Les erreurs de débutant dans Shopify", paragraphs: ["Ce sont les plus courantes :"], list: ["Installer beaucoup d'applications, qui ralentissent la boutique", "Acheter un thème payant avant d'avoir essayé un thème gratuit", "Oublier de vérifier l'affichage mobile dans l'éditeur", "Laisser les textes et les images d'exemple du thème", "Ouvrir sans avoir passé de commande test"] },
      { heading: "Questions fréquentes : Shopify sans coder", paragraphs: [
        "Peut-on tout personnaliser sans code ? La plupart des réglages (couleurs, polices, sections, menus) se font dans l'éditeur visuel. Le code n'est utile que pour des besoins très particuliers.",
        "Les applications Shopify demandent-elles du code ? Non, elles s'installent en quelques clics depuis l'App Store Shopify.",
        "Combien de temps pour une boutique sans coder ? Quelques heures à quelques jours à la main, quelques minutes avec un générateur comme Vigenia.",
        "Faut-il acheter un thème payant ? Pas pour commencer : les thèmes gratuits de Shopify sont rapides et pensés pour le téléphone. Passe à un thème payant seulement si une fonction précise te manque.",
        "Peut-on créer sa boutique Shopify depuis son téléphone ? En partie, avec l'application Shopify, mais l'éditeur de thème reste bien plus confortable sur un ordinateur.",
      ] },
      { heading: "Aller plus vite", paragraphs: ["Les étapes 3 à 5 sont les plus longues : écrire les textes, faire le design et les pages peut prendre plusieurs jours. Un outil comme Vigenia les prépare à partir du lien de ton produit, en quelques minutes. Tu n'as plus qu'à relire, ajuster et passer aux étapes 6 et 7."] },
    ],
  },
  {
    slug: "combien-coute-boutique-shopify",
    title: "Prix Shopify 2026 : combien coûte vraiment une boutique Shopify ? Tous les frais",
    excerpt: "Shopify prix : combien coûte une boutique Shopify au total ? Abonnement mensuel ou annuel, frais de paiement, thème, applications, domaine, publicité et création de la boutique : la liste complète des frais, un budget type pour débuter et les erreurs qui font exploser la facture.",
    category: "Shopify",
    date: "2026-11-28",
    updated: "2026-12-02",
    readingMinutes: 10,
    links: [
      { href: "/questions/combien-coute-une-boutique-shopify-par-mois-en-tout", label: "Combien coûte une boutique Shopify par mois, en tout ?" },
      { href: "/questions/est-ce-que-shopify-est-payant", label: "Est-ce que Shopify est payant ?" },
      { href: "/questions/combien-coute-une-boutique-en-ligne-pour-demarrer", label: "Combien coûte une boutique en ligne pour démarrer ?" },
      { href: "/boutique-shopify-cle-en-main", label: "Boutique Shopify clé en main : prix, contenu, agence ou IA" },
      { href: "/tarifs", label: "Les tarifs de Vigenia (aperçu gratuit)" },
    ],
    sections: [
      { paragraphs: [
          "Combien coûte Shopify ? Le prix d'une boutique Shopify, c'est l'abonnement mensuel (ou annuel) à Shopify, plus les frais prélevés sur chaque paiement, plus les options que tu choisis : applications payantes, thème payant, nom de domaine et publicité. Avec un thème gratuit et deux ou trois applications gratuites, ton coût de départ reste proche du seul abonnement.",
          "Les tarifs de Shopify changent selon le pays, la devise et les offres du moment : on ne recopie donc aucun montant ici, pour ne jamais te donner un chiffre périmé. Vérifie toujours le prix à jour sur la page officielle des tarifs de Shopify. Ce guide te donne la liste complète de ce que tu vas payer, et comment garder chaque poste sous contrôle.",
        ] },
      { heading: "Shopify prix : le résumé en 30 secondes", paragraphs: [
          "Si tu ne lis qu'une partie, lis celle-ci. Voici ce que tu paies, et à qui :",
        ], list: [
          "À Shopify, chaque mois ou chaque année : l'abonnement (la formule choisie)",
          "À chaque vente : des frais de paiement, pris automatiquement sur le montant encaissé",
          "Une fois par an : ton nom de domaine, si tu en prends un",
          "Selon tes choix : applications payantes, thème payant",
          "En dehors de Shopify : tes produits, tes échantillons, la livraison et ta publicité",
          "Et si tu ne la fais pas seul : la création de la boutique (agence, freelance ou outil d'IA)",
        ] },
      { heading: "1. L'abonnement Shopify : au mois ou à l'année ?", paragraphs: [
          "Shopify fonctionne avec un abonnement, avec plusieurs formules. Plus la formule est haute, plus tu as de fonctions avancées et de comptes pour tes collaborateurs. Pour débuter seul avec un ou quelques produits, la formule de base suffit presque toujours : tu pourras monter de formule plus tard, en quelques clics, sans refaire ta boutique.",
          "Tu peux en général payer au mois ou à l'année. Le paiement annuel revient moins cher par mois, mais il t'engage sur douze mois : attends d'avoir testé ta boutique et ton produit avant de le choisir. Shopify propose aussi souvent une période d'essai ou des premiers mois à prix réduit : regarde l'offre du moment au moment de t'inscrire.",
        ] },
      { heading: "2. Les frais sur les paiements : ce que Shopify prend sur chaque vente", paragraphs: [
          "À chaque commande, une part du paiement est retenue pour le traitement de la carte bancaire. Le pourcentage dépend de ta formule, du pays et du moyen de paiement. Si tu utilises la solution de paiement intégrée de Shopify, tu évites en général les frais de transaction supplémentaires que Shopify applique quand tu passes par un prestataire de paiement externe : regarde bien ce point sur la page des tarifs avant de choisir.",
          "Ces frais ne se voient pas sur ta facture Shopify : ils sont retirés du montant que tu reçois. C'est pour ça qu'il faut les intégrer dans ton calcul de prix dès le départ, sinon ta marge réelle sera plus faible que prévu.",
        ] },
      { heading: "3. Le thème : gratuit ou payant ?", paragraphs: [
          "Shopify propose des thèmes gratuits, propres et adaptés au téléphone, largement suffisants pour démarrer. Les thèmes payants s'achètent en une fois sur la boutique de thèmes de Shopify. Un thème payant ne fait pas vendre à lui seul : la photo du produit, la clarté de l'offre et la confiance comptent bien plus que le thème.",
        ] },
      { heading: "4. Les applications : le poste qui grimpe en silence", paragraphs: [
          "Les applications ajoutent des fonctions à ta boutique : avis clients, e-mails, dropshipping, traduction. Beaucoup ont une version gratuite ; d'autres se paient chaque mois, et leurs abonnements s'additionnent vite sans qu'on s'en rende compte.",
          "La règle simple : n'installe une application que pour un besoin précis, et fais le tri chaque mois. Une application payante qui ne t'apporte ni ventes ni temps gagné doit sauter. Bonus : moins d'applications, c'est aussi une boutique plus rapide.",
        ] },
      { heading: "5. Le nom de domaine", paragraphs: [
          "Un nom de domaine à toi (par exemple ta-marque.fr) se renouvelle chaque année. Tu peux l'acheter directement dans Shopify ou chez un registraire, puis le connecter. C'est un petit budget, mais il change beaucoup la confiance des visiteurs par rapport à une adresse en myshopify.com.",
        ] },
      { heading: "6. Prix Shopify pour du dropshipping : les frais en plus", paragraphs: [
          "En dropshipping, tu ajoutes à l'abonnement Shopify le prix de chaque produit chez ton fournisseur et la livraison jusqu'à ton client, payés seulement quand tu vends. Il faut aussi compter l'application qui relie ta boutique à ton fournisseur (beaucoup ont une version gratuite), un ou deux échantillons pour vérifier la qualité, et une petite réserve pour les remboursements et les colis perdus.",
          "Le dropshipping coûte peu au départ parce que tu n'achètes pas de stock, mais ta marge par vente est plus fine : calcule-la avant de fixer ton prix, avec tous ces frais.",
        ] },
      { heading: "7. La publicité : souvent la plus grosse dépense", paragraphs: [
          "Une boutique sans visiteurs ne vend pas, et la publicité payante devient vite le premier poste de dépense. Tu peux commencer sans : des vidéos courtes sur TikTok ou Instagram qui montrent ton produit en action. Quand ta fiche produit est prête et que tu connais ta marge, teste la publicité avec un petit budget fixé à l'avance, jamais l'inverse.",
        ] },
      { heading: "8. Le prix de la création : agence, freelance ou IA", paragraphs: [
          "Si tu ne crées pas ta boutique toi-même, il faut ajouter le prix de la création. Une agence fait un travail sur mesure avec un accompagnement, en général l'option la plus chère et la plus longue. Un freelance est souvent plus rapide et moins cher, avec un résultat qui dépend de son expérience : demande toujours plusieurs devis écrits et regarde ses boutiques déjà faites.",
          "Avec un outil d'IA comme Vigenia, l'aperçu de ta boutique (nom, design, textes, photos, fiche produit) est gratuit et prêt en quelques minutes. Pour la débloquer, c'est 39 € une fois avec « Ma boutique », ou un abonnement (Starter 29 € par mois) si tu veux créer et retoucher plusieurs boutiques. L'abonnement Shopify, lui, se paie toujours directement à Shopify.",
        ] },
      { heading: "Combien coûte une boutique Shopify pour débuter : le budget type", paragraphs: [
          "Pour un premier lancement raisonnable, voici ce qu'on te conseille de prévoir, poste par poste, en notant toi-même les montants à jour :",
        ], list: [
          "L'abonnement Shopify de base, au mois pendant les premiers mois de test",
          "Un thème gratuit",
          "Deux ou trois applications gratuites (avis, e-mails, et ton outil de dropshipping si besoin)",
          "Un nom de domaine à ton nom",
          "Un ou deux échantillons de ton produit",
          "Un petit budget de test pour la publicité, fixé à l'avance, ou zéro si tu commences avec des vidéos gratuites",
          "Une réserve pour les imprévus (remboursement, colis perdu)",
        ] },
      { heading: "Comment calculer ton budget Shopify par mois", paragraphs: [
          "Fais un tableau à deux colonnes. Dans la première, les frais fixes qui reviennent chaque mois, que tu vendes ou non. Dans la seconde, les frais variables, qui dépendent de chaque vente. Tu sais alors combien tu dois vendre pour couvrir tes frais fixes.",
          "Mets-le à jour chaque mois avec tes vrais chiffres : tu verras tout de suite ce qui coûte trop cher pour ce que ça rapporte.",
        ], list: [
          "Frais fixes : abonnement Shopify, applications payantes, domaine divisé par 12",
          "Frais variables : prix du produit, livraison, frais de paiement, publicité",
          "Coût d'une vente : produit + livraison + frais de paiement + part de publicité",
          "Ta marge : prix de vente moins le coût d'une vente",
        ] },
      { heading: "Les erreurs qui font exploser le prix d'une boutique Shopify", paragraphs: [
          "La plupart des budgets qui dérapent ont les mêmes causes :",
        ], list: [
          "Payer l'année entière avant d'avoir testé son produit",
          "Installer dix applications « au cas où » et oublier de les désinstaller",
          "Acheter un thème payant pour compenser une fiche produit peu claire",
          "Lancer de la publicité sur une boutique pas encore testée sur téléphone",
          "Oublier les frais de paiement dans le calcul du prix de vente",
          "Payer une boutique « déjà rentable » vendue avec des promesses de gains",
        ] },
      { heading: "Questions fréquentes sur le prix de Shopify", paragraphs: [
          "Shopify est-il gratuit ? Non : Shopify propose en général une période d'essai, puis un abonnement payant pour vendre. Il n'existe pas de formule gratuite pour tenir une boutique dans la durée ; vérifie les offres du moment sur le site officiel.",
          "Combien coûte Shopify par mois au total ? L'abonnement, plus les frais sur chaque paiement, plus les applications payantes que tu choisis, plus le domaine divisé sur l'année. Avec un thème gratuit et peu d'applications, le total reste proche de l'abonnement.",
          "Shopify prend-il une commission sur chaque vente ? Il y a toujours des frais de traitement des paiements par carte. Shopify peut en plus prendre des frais de transaction si tu utilises un prestataire de paiement externe au lieu de sa solution intégrée : les conditions exactes sont sur sa page des tarifs.",
          "Vaut-il mieux payer Shopify au mois ou à l'année ? Au mois pour tester, puisque tu peux arrêter quand tu veux. À l'année une fois que ta boutique vend, car le prix par mois est plus bas.",
          "Pourquoi le prix de Shopify change selon les pays ? Shopify affiche ses tarifs dans la devise et avec les taxes de chaque pays. En France, regarde le prix toutes taxes comprises sur la page officielle.",
          "Quel est le prix d'un site e-commerce Shopify fait par une agence ? Il dépend du travail demandé (nombre de pages, textes, photos, réglages) : demande plusieurs devis détaillés. Avec Vigenia, l'aperçu est gratuit et la boutique se débloque dès 39 € une fois.",
        ] },
      { heading: "Garder un budget de départ raisonnable", paragraphs: [
          "Commence avec la formule de base payée au mois, un thème gratuit, peu d'applications et un seul produit bien présenté. Trouve tes premiers clients avec des vidéos gratuites avant de payer de la publicité. Et calcule ta marge avec tous les frais avant de fixer ton prix.",
          "Pour ne pas payer la création au prix d'une agence, Vigenia crée l'aperçu complet de ta boutique Shopify gratuitement, en quelques minutes : tu vois le résultat avant de dépenser quoi que ce soit.",
        ] },
    ],
  },
  {
    slug: "creer-boutique-shopify-etapes",
    title: "Créer une boutique Shopify : les 7 étapes dans le bon ordre, avec un exemple complet",
    excerpt: "Comment créer une boutique Shopify qui vend, étape par étape ? Les 7 étapes dans le bon ordre (client, promesse, objections, offre, fiche produit, design, mesure), un exemple complet, la checklist avant d'ouvrir et les erreurs qui obligent à tout refaire.",
    category: "Guide",
    date: "2026-09-22",
    readingMinutes: 8,
    updated: "2026-12-03",
    links: [
      { href: "/blog/creer-boutique-shopify-sans-coder", label: "Les réglages Shopify, sans coder" },
      { href: "/blog/fiche-produit-qui-convertit", label: "Une fiche produit qui convertit" },
      { href: "/blog/choisir-niche-ecommerce", label: "Choisir sa niche" },
      { href: "/blog/politique-de-retour-boutique-en-ligne", label: "Écrire sa politique de retour" },
      { href: "/quiz", label: "Créer l'aperçu gratuit de ta boutique" },
    ],
    sections: [
      { paragraphs: ["En résumé : pour créer une boutique Shopify qui vend, commence par le client et ce que tu lui promets, liste ses hésitations, construis ton offre, écris la fiche produit, et seulement ensuite choisis le design. Une fois la boutique ouverte, mesure chaque semaine et corrige un seul élément à la fois.", "La plupart des boutiques Shopify sont construites à l'envers : on choisit un thème, on remplit les blocs, puis on se demande à qui on vend. Résultat : des pages jolies qui ne convertissent pas. L'ordre ci-dessous part du client et finit par le design."] },
      { heading: "1. Définir un client précis", paragraphs: ["« Tout le monde » n'est pas un marché. Décris une personne : son âge, ce qu'elle achète déjà, ce qui l'agace avec les produits actuels. Chaque texte de ta boutique s'adresse à elle."] },
      { heading: "2. Écrire une promesse en une phrase", paragraphs: ["Ta promesse dit ce que le client obtient, pas ce que le produit est. « Des lèvres nourries toute la journée avec 6 ingrédients » est une promesse ; « baume à lèvres bio » est une catégorie."] },
      { heading: "3. Lister les objections avant d'écrire", paragraphs: ["Note les 5 raisons pour lesquelles quelqu'un hésiterait : prix, efficacité, délais, retour, confiance. Ta fiche produit et ta FAQ doivent répondre à chacune."], list: ["Est-ce que ça marche pour moi ?", "Pourquoi ce prix ?", "Quand vais-je le recevoir ?", "Et si ça ne me plaît pas ?", "Qui êtes-vous ?"] },
      { heading: "4. Construire l'offre", paragraphs: ["Livraison offerte à partir d'un seuil, lot, garantie : l'offre est souvent ce qui fait basculer la décision, plus que le produit lui-même."] },
      { heading: "5. Écrire la fiche produit", paragraphs: ["Titre court, prix visible sans défiler, 3 bénéfices, une photo qui montre l'usage, la réponse aux objections, puis les détails techniques."] },
      { heading: "6. Seulement maintenant : le design", paragraphs: ["Couleurs et typographies découlent du positionnement. Un produit premium supporte du blanc et peu d'éléments ; un produit impulsif a besoin d'énergie et d'urgence."] },
      { heading: "7. Mesurer et corriger chaque semaine", paragraphs: ["Taux de conversion, ajout au panier, abandon de paiement : regarde ces trois chiffres chaque semaine et corrige un seul élément à la fois."] },
      { heading: "Exemple complet : une boutique de tapis de yoga", paragraphs: ["Voici les 7 étapes appliquées à un seul produit :"], list: ["Client : une personne qui débute le yoga chez elle, dans un petit appartement", "Promesse : un tapis qui ne glisse pas et se range facilement dans un placard", "Objections : sent-il le plastique ? Est-il assez épais pour les genoux ?", "Offre : le tapis avec une sangle de transport, livraison offerte dès deux articles", "Fiche produit : photo dans un salon, épaisseur montrée avec une main, réponses aux objections", "Design : tons calmes, beaucoup de blanc, peu d'éléments", "Mesure : ajouts au panier et ventes de la semaine, puis une seule correction"] },
      { heading: "La checklist avant d'ouvrir ta boutique", paragraphs: ["Coche chaque point avant de retirer le mot de passe :"], list: ["Paiements activés et testés", "Tarifs et délais de livraison renseignés", "Pages retours, conditions de vente, confidentialité et contact en ligne", "Textes et images d'exemple du thème supprimés", "Boutique relue en entier sur téléphone"] },
      { heading: "Les erreurs qui obligent à tout refaire", paragraphs: ["Elles viennent presque toujours d'un ordre inversé :"], list: ["Choisir le thème avant de savoir à qui on vend", "Vouloir parler à tout le monde", "Reprendre la promesse d'un concurrent au lieu de trouver la sienne", "Changer plusieurs éléments à la fois, sans savoir ensuite lequel a compté"] },
      { heading: "Questions fréquentes sur les étapes de création", paragraphs: [
        "Par quelle étape commencer ? Par le client et la promesse : le design vient après, quand tu sais à qui tu parles.",
        "Combien de pages faut-il au minimum ? Une page d'accueil, une fiche produit, et les pages livraison, retours, contact, conditions de vente et confidentialité.",
        "Faut-il tout refaire si ça ne vend pas ? Non : mesure chaque semaine et change une seule chose à la fois (photo, titre, offre) pour savoir ce qui marche.",
        "Combien de temps faut-il pour créer une boutique Shopify ? La partie technique peut aller vite ; c'est la réflexion sur le client, la promesse et l'offre qui prend du temps. Vigenia prépare la boutique en quelques minutes, il te reste à la relire.",
        "Faut-il un logo avant de créer sa boutique ? Non : le nom écrit dans une belle police suffit pour commencer. Tu pourras créer un vrai logo quand la boutique aura trouvé son public.",
      ] },
    ],
  },
  {
    slug: "fiche-produit-qui-convertit",
    title: "Fiche produit qui convertit : l'anatomie bloc par bloc, avec exemple et checklist",
    excerpt: "Comment faire une fiche produit qui convertit ? Le premier écran sur téléphone, la réassurance, les bénéfices avant les caractéristiques, le titre et la description, la FAQ produit, les lots, un exemple avant/après, les erreurs qui font fuir et une checklist.",
    category: "Conversion",
    date: "2026-09-08",
    readingMinutes: 8,
    updated: "2026-12-03",
    links: [
      { href: "/blog/photos-produit-telephone-boutique", label: "Faire de belles photos produit au téléphone" },
      { href: "/outils-gratuits/generateur-description-produit", label: "Générateur de description produit gratuit" },
      { href: "/outils-gratuits/generateur-faq-produit", label: "Générateur de FAQ produit gratuit" },
      { href: "/blog/ameliorer-taux-de-conversion-shopify", label: "Améliorer son taux de conversion" },
      { href: "/lexique/fiche-produit", label: "Fiche produit : la définition" },
    ],
    sections: [
      { paragraphs: ["En résumé : une fiche produit qui convertit montre dès le premier écran une photo en situation, un titre clair, le prix, le bénéfice principal et le bouton d'achat. Juste dessous, elle rassure (livraison, retours, paiement), puis elle explique, prouve et répond aux hésitations avant qu'elles fassent partir le client.", "Sur mobile, ton client décide en quelques secondes s'il continue à défiler. Tout ce qui compte doit donc tenir dans le premier écran."] },
      { heading: "Le premier écran", paragraphs: ["Une photo qui montre le produit en situation, le titre, le prix, un bénéfice principal et le bouton d'achat. Si le bouton n'est pas visible sans défiler, c'est la première chose à corriger."] },
      { heading: "La réassurance juste sous le bouton", paragraphs: ["Délais de livraison, retours, paiement sécurisé : trois lignes courtes, pas un bloc de texte."] },
      { heading: "Les bénéfices avant les caractéristiques", paragraphs: ["« Tient 8 heures » avant « cire d'abeille 12 % ». Les caractéristiques prouvent les bénéfices, elles viennent après."] },
      { heading: "Les objections traitées dans la page", paragraphs: ["Une FAQ produit de 4 à 6 questions, écrites avec les mots de tes clients, évite qu'ils partent chercher la réponse ailleurs."] },
      { heading: "L'offre qui fait monter le panier", paragraphs: ["Un lot ou un produit complémentaire proposé juste sous le prix augmente le panier moyen sans ajouter d'étape."], list: ["Lot de 3 avec remise", "Produit complémentaire en un clic", "Seuil de livraison offerte affiché"] },
      { heading: "Exemple de fiche produit avant / après", paragraphs: [
        "Avant : « Lampe LED moderne, haute qualité, design élégant, plusieurs modes. » Après : « La lampe de chevet qui s'allume d'un toucher : lumière chaude pour lire, plus douce pour s'endormir. Rechargeable, sans câble sur la table de nuit. » La deuxième version dit à qui elle sert, ce qu'elle change et répond déjà à une question (le câble).",
      ] },
      { heading: "Écrire le titre et la description", paragraphs: ["Quelques règles simples :"], list: ["Le titre : le nom du produit et son bénéfice, pas une liste de mots-clés", "La première phrase : ce que le produit change pour le client", "Les points forts : en puces courtes, lisibles d'un coup d'œil", "Les caractéristiques (taille, matière, entretien) en fin de description", "Les mots que tes clients emploient dans leurs commentaires et leurs avis"] },
      { heading: "Les erreurs qui font fuir les visiteurs", paragraphs: ["À corriger en priorité si ta page ne vend pas :"], list: ["Des frais de livraison découverts seulement au moment de payer", "Des photos de fournisseur avec un logo ou du texte dans une autre langue", "Une description traduite mot à mot", "De faux avis, un faux stock limité ou un faux compte à rebours", "Une page lente à cause de trop d'applications"] },
      { heading: "La checklist pour vérifier ta fiche produit", paragraphs: ["Ouvre ta page sur téléphone et réponds honnêtement :"], list: ["Le bouton d'achat est-il visible sans défiler ?", "Quelqu'un qui ne connaît pas le produit le comprend-il en quelques secondes ?", "Les délais et les retours sont-ils écrits près du bouton ?", "Chaque hésitation fréquente a-t-elle sa réponse dans la page ?", "Une offre (lot ou produit complémentaire) est-elle proposée ?", "Les avis affichés sont-ils tous de vrais avis ?"] },
      { heading: "Mesurer si ta fiche produit convertit", paragraphs: ["Dans Shopify, suis le taux d'ajout au panier et le taux de conversion de la page. Change un seul élément à la fois (photo principale, titre, offre) et compare sur une période semblable, avec assez de visites pour que l'écart veuille dire quelque chose."] },
      { heading: "Questions fréquentes sur la fiche produit", paragraphs: [
        "Quelle longueur pour une description produit ? Assez pour répondre aux vraies questions du client, avec des phrases courtes et des listes : sur téléphone, les gros blocs de texte sont peu lus.",
        "Combien de photos mettre ? Plusieurs : le produit seul, en situation, un détail et une échelle de taille. Une courte vidéo d'utilisation aide aussi beaucoup.",
        "Peut-on reprendre la description du fournisseur ? Mieux vaut l'éviter : elle est souvent traduite approximativement et identique chez d'autres vendeurs. Réécris-la pour ton client.",
        "Faut-il des avis sur la fiche produit dès le lancement ? Uniquement de vrais avis. Au début, rassure autrement : photos réelles, retours faciles, contact visible ; ajoute les avis au fil des commandes.",
        "Où placer le prix sur une fiche produit ? Près du titre, visible sans défiler. N'affiche un prix barré que s'il correspond à un vrai prix pratiqué avant.",
      ] },
    ],
  },
  {
    slug: "boutique-de-marque-vs-generaliste",
    title: "Boutique de marque ou boutique généraliste : laquelle lancer quand on débute ?",
    excerpt: "Boutique de marque, de niche ou généraliste : laquelle choisir pour débuter ? Les différences, un comparatif clair, un exemple, les avantages et limites de chaque modèle, comment passer d'une boutique généraliste à une marque et les erreurs à éviter.",
    category: "Marque",
    date: "2026-08-25",
    readingMinutes: 8,
    updated: "2026-12-03",
    links: [
      { href: "/blog/choisir-niche-ecommerce", label: "Choisir sa niche en e-commerce" },
      { href: "/blog/trouver-nom-boutique-en-ligne", label: "Trouver un nom de boutique" },
      { href: "/questions/comment-trouver-sa-niche", label: "Comment trouver sa niche ?" },
      { href: "/blog/page-a-propos-boutique-en-ligne", label: "Écrire sa page À propos" },
      { href: "/quiz", label: "Le quiz Vigenia pour trouver ta niche" },
    ],
    sections: [
      { paragraphs: ["En résumé : pour débuter, une boutique centrée sur un produit phare et un public précis est en général plus simple à présenter et à faire connaître qu'une boutique généraliste. La boutique généraliste sert surtout à tester des produits ; dès que l'un d'eux plaît, construis une marque autour de lui.", "Une boutique généraliste vend beaucoup de produits sans identité forte. Une boutique de marque vend peu de produits à une audience précise, avec un ton et une promesse reconnaissables."] },
      { heading: "Pourquoi la marque gagne sur la durée", paragraphs: ["Les clients reviennent, recommandent et acceptent un prix plus élevé. La publicité devient plus efficace parce que le message est clair."] },
      { heading: "Comment démarrer", paragraphs: ["Un produit héros, une promesse, une identité cohérente sur toutes les pages. Les produits complémentaires viennent ensuite, quand le premier se vend."] },
      { heading: "Boutique généraliste : avantages et limites", paragraphs: [
        "Une boutique généraliste permet de tester beaucoup de produits vite et de suivre les tendances. Mais chaque produit a besoin de sa propre publicité, les clients reviennent rarement et la confiance est plus difficile à créer, parce que la boutique ne raconte rien de précis.",
      ] },
      { heading: "Boutique de niche ou de marque : avantages et limites", paragraphs: [
        "Une boutique centrée sur un public (les cyclistes urbains, les jeunes parents, les amateurs de thé) parle à des gens qui se reconnaissent. Les vidéos, les textes et les produits se renforcent entre eux. En contrepartie, il faut bien choisir sa niche au départ et accepter de construire dans la durée.",
      ] },
      { heading: "Comment choisir pour toi", paragraphs: [
        "Si tu veux surtout tester des produits, commence petit avec un produit phare plutôt qu'un catalogue géant. Dès qu'un produit marche, construis une marque autour de lui : un nom, une promesse, quelques produits complémentaires. Le quiz de Vigenia peut t'aider à trouver une niche qui te correspond, avec un aperçu gratuit de la boutique.",
      ] },
      { heading: "Le comparatif en un coup d'œil", paragraphs: ["Ce qui change vraiment entre les deux modèles :"], list: ["Produits : un produit phare et quelques compléments pour la marque, beaucoup de produits variés pour la généraliste", "Public : précis d'un côté, très large de l'autre", "Message : une promesse claire pour la marque, rien de précis pour la généraliste", "Vidéos et publicités : elles se renforcent entre elles pour la marque, chaque produit repart de zéro pour la généraliste", "Clients fidèles : plus naturels quand la boutique parle à un public précis", "Tests de produits : plus rapides dans une boutique généraliste"] },
      { heading: "Exemple : une même idée, deux boutiques", paragraphs: ["Une boutique généraliste propose une lampe, une gourde, un étui de téléphone et un jouet pour chien. Une boutique de marque choisit les personnes qui télétravaillent : une lampe de bureau en produit phare, puis un support d'ordinateur et un repose-poignet. Dans la seconde, chaque vidéo, chaque texte et chaque nouveau produit parlent aux mêmes personnes, et le visiteur comprend tout de suite qu'il est au bon endroit."] },
      { heading: "Passer d'une boutique généraliste à une marque, étape par étape", paragraphs: ["Si tu as déjà une boutique généraliste :"], list: ["Repère les produits qui se vendent, et à qui", "Choisis le public qui achète le plus souvent", "Retire les produits qui ne lui parlent pas", "Trouve un nom et une promesse pour ce public", "Réécris la page d'accueil et les fiches avec le même ton", "Ajoute ensuite des produits complémentaires, un par un"] },
      { heading: "Les erreurs à éviter", paragraphs: ["Quel que soit ton choix :"], list: ["Un nom de marque trop lié à un seul produit, qui bloque les ajouts futurs", "Une niche si étroite que personne ne la cherche", "Plusieurs univers mélangés dans la même boutique", "Une identité copiée sur une marque existante"] },
      { heading: "Questions fréquentes", paragraphs: [
        "Peut-on transformer une boutique généraliste en boutique de marque ? Oui : garde les produits qui se vendent, retire les autres et réécris la boutique autour du public qui achète.",
        "Faut-il déposer sa marque tout de suite ? Pas obligatoirement pour tester, mais vérifie que le nom est libre ; les démarches de dépôt sont sur le site de l'INPI.",
        "Une boutique de marque coûte-t-elle plus cher à lancer ? Pas forcément : la différence vient surtout du temps passé sur l'identité et le message.",
        "Qu'est-ce qu'une boutique mono-produit ? Une boutique construite autour d'un seul produit phare, parfois avec quelques variantes ou accessoires. Simple à créer et à présenter, c'est un bon format pour un premier test.",
        "Une boutique généraliste peut-elle marcher ? Oui, certaines fonctionnent, mais elles demandent souvent une publicité dédiée à chaque produit et inspirent moins confiance qu'une boutique à l'identité claire.",
      ] },
    ],
  },
  {
    slug: "ameliorer-taux-de-conversion-shopify",
    title: "Améliorer son taux de conversion Shopify : 10 corrections rapides et comment les mesurer",
    excerpt: "Comment améliorer le taux de conversion de ta boutique Shopify ? Comment le calculer, 10 corrections rapides classées par difficulté, le diagnostic du parcours d'achat étape par étape, les erreurs qui font fuir, les paniers abandonnés et comment mesurer chaque changement.",
    category: "Shopify",
    date: "2026-08-11",
    readingMinutes: 8,
    updated: "2026-12-03",
    links: [
      { href: "/blog/fiche-produit-qui-convertit", label: "Une fiche produit qui convertit" },
      { href: "/blog/relancer-paniers-abandonnes", label: "Relancer les paniers abandonnés" },
      { href: "/blog/premiere-vente-shopify", label: "Faire sa première vente" },
      { href: "/lexique/taux-de-conversion", label: "Taux de conversion : la définition" },
      { href: "/blog/obtenir-avis-clients-boutique-en-ligne", label: "Obtenir de vrais avis clients" },
    ],
    sections: [
      { paragraphs: ["En résumé : pour améliorer ton taux de conversion Shopify (les commandes divisées par les visites), corrige d'abord ce que voit un visiteur sur téléphone : bouton d'achat visible, prix et livraison clairs, photos réelles, réassurance sous le bouton. Fais une seule correction à la fois et compare avant et après.", "Avant de refaire ta boutique, commence par ces corrections. Fais-en une par semaine et mesure l'effet sur ton taux de conversion."] },
      { heading: "Les corrections", paragraphs: ["Classées de la plus simple à la plus longue :"], list: [
        "Rendre le bouton d'achat visible sans défiler sur mobile",
        "Afficher le seuil de livraison offerte dans la barre d'annonce",
        "Raccourcir les titres produits à une ligne",
        "Ajouter les délais de livraison sous le bouton",
        "Compresser les images (moins de 200 Ko chacune)",
        "Remplacer les caractéristiques par des bénéfices en haut de fiche",
        "Ajouter une FAQ produit de 5 questions",
        "Proposer un lot sous le prix",
        "Activer le paiement express (Shop Pay, Apple Pay)",
        "Supprimer les applications inutilisées qui ralentissent la boutique",
      ] },
      { heading: "Comment mesurer l'effet de chaque correction", paragraphs: [
        "Note ton taux de conversion de la semaine (commandes ÷ visites) avant chaque changement, fais une seule correction, puis compare la semaine suivante avec un nombre de visites comparable. Avec peu de visites, regarde aussi les ajouts au panier : ils réagissent plus vite que les ventes.",
      ] },
      { heading: "Par où commencer si tu as peu de temps", paragraphs: [
        "Commence par ce que voit un visiteur sur téléphone dans les premières secondes : le bouton d'achat visible, le prix et la livraison clairs, une photo qui montre le produit en vrai. Ce sont les corrections qui comptent le plus pour la plupart des petites boutiques.",
      ] },
      { heading: "Comment calculer ton taux de conversion", paragraphs: ["Prends le nombre de commandes d'une période, divise-le par le nombre de visites (sessions) de la même période, puis multiplie par cent. Shopify l'affiche aussi dans ses statistiques.", "Regarde-le toujours sur une période assez longue : avec peu de visites, un seul achat de plus ou de moins fait varier le chiffre très fortement."] },
      { heading: "Diagnostiquer le parcours d'achat, étape par étape", paragraphs: ["Shopify montre dans ses statistiques combien de visiteurs ajoutent au panier, arrivent au paiement et commandent. Pose-toi une question à chaque étape :"], list: ["Arrivée : le visiteur reste-t-il, ou repart-il aussitôt ?", "Fiche produit : ajoute-t-il au panier ?", "Panier : passe-t-il au paiement ?", "Paiement : va-t-il jusqu'au bout ?", "L'étape où le plus de visiteurs s'arrêtent est celle à corriger en premier"] },
      { heading: "Les erreurs qui font chuter la conversion", paragraphs: ["Elles annulent souvent l'effet de toutes les autres corrections :"], list: ["Une vidéo ou une publicité qui promet autre chose que la page", "Des visiteurs qui ne correspondent pas au produit", "Une fenêtre surgissante qui cache la page dès l'arrivée sur téléphone", "Des frais ou des délais découverts seulement au paiement", "De faux avis ou un faux compte à rebours, que les clients repèrent"] },
      { heading: "Récupérer une partie des paniers abandonnés", paragraphs: ["Certains visiteurs ajoutent au panier puis partent sans payer. Quand ils ont laissé leur adresse e-mail au paiement, Shopify peut leur envoyer automatiquement un rappel. Garde-le simple : le produit, les conditions de livraison et de retour, un lien pour reprendre la commande, sans pression."] },
      { heading: "Questions fréquentes sur le taux de conversion", paragraphs: [
        "Quel est un bon taux de conversion ? Il varie beaucoup selon le produit, le prix et la source des visiteurs : compare-toi surtout à toi-même, semaine après semaine.",
        "Pourquoi des visites sans ventes ? Souvent un manque de confiance, des frais de livraison découverts trop tard, ou des visiteurs qui ne correspondent pas au produit.",
        "Faut-il refaire tout le design ? Rarement : les petites corrections ciblées font souvent plus d'effet qu'un nouveau thème.",
        "La vitesse de la boutique joue-t-elle sur la conversion ? Oui : une page lente sur téléphone fait partir des visiteurs avant même qu'ils voient le produit. Compresse les images et limite les applications.",
        "Les avis clients augmentent-ils la conversion ? De vrais avis rassurent les nouveaux visiteurs. Demande-les après la livraison et affiche-les près du bouton, sans jamais en inventer.",
      ] },
    ],
  },
];
