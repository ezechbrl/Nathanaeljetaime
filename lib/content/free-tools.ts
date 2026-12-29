import type { ToolId } from "@/components/site/FreeTools";

// Pages publiques des outils gratuits (référencement Google) : une page par outil, sans inscription.
export type FreeToolPage = {
  slug: string;
  tool: ToolId | "margin"; // "margin" : calculateur de marge, sans IA
  title: string; // titre de la page (Google)
  h1: string;
  description: string; // méta description
  intro: string;
  steps: [string, string, string];
  faq: { q: string; a: string }[];
  guide?: { h: string; p: string }[]; // sections de conseils sous l'outil
  links?: { href: string; label: string }[]; // pages proches
};

export const FREE_TOOL_PAGES: FreeToolPage[] = [
  {
    slug: "generateur-nom-de-boutique", tool: "store-name",
    title: "Générateur de nom de boutique en ligne gratuit (IA)",
    h1: "Générateur de nom de boutique gratuit",
    description: "Générateur de nom de boutique gratuit : l'IA propose 8 noms courts et mémorables pour ta boutique en ligne ou Shopify, en quelques secondes. Sans inscription.",
    intro: "Décris ce que tu vends et l'ambiance que tu veux : l'IA te propose 8 noms courts, faciles à retenir et à prononcer. Garde ceux qui te plaisent et vérifie ensuite que le nom de domaine est libre.",
    steps: ["Écris ce que tu vends, en quelques mots.", "Choisis une ambiance (douce, sportive, haut de gamme…).", "Clique sur « Générer » et copie le nom qui te plaît."],
    faq: [
      { q: "C'est vraiment gratuit ?", a: "Oui, tu peux l'utiliser quelques fois par jour sans compte et sans carte bancaire." },
      { q: "Comment savoir si le nom est libre ?", a: "Vérifie le nom de domaine chez un registraire et cherche le nom sur Google et sur les réseaux sociaux. Pour un projet sérieux, tu peux aussi vérifier qu'il n'est pas déjà déposé comme marque sur le site de l'INPI." },
      { q: "Quelle longueur pour un bon nom ?", a: "Le plus court possible : un ou deux mots, faciles à écrire et à dire à voix haute." },
      { q: "Combien de noms le générateur propose-t-il ?", a: "8 noms à chaque génération. Relance avec une autre ambiance ou une description plus précise pour obtenir d'autres pistes." },
      { q: "Les noms proposés sont-ils déjà déposés ?", a: "Le générateur ne le vérifie pas : il propose des idées. La vérification de marque et de nom de domaine reste à faire, avant de commander un logo ou des emballages." },
      { q: "Le générateur marche-t-il pour une boutique Etsy ou Instagram ?", a: "Oui : un nom de marque sert partout. Vérifie simplement qu'il est libre sur la plateforme où tu vends." },
      { q: "Faut-il choisir le nom qui me plaît le plus ?", a: "Pas forcément. Le bon nom est d'abord facile à dire, à écrire et à retenir, et il doit être libre. Garde trois favoris, puis demande à quelques personnes proches de ta clientèle lequel elles retiennent le lendemain : c'est souvent un meilleur indice que ton coup de cœur." },
      { q: "Comment obtenir des noms d'un autre style ?", a: "Modifie ta description en précisant le style voulu, par exemple court et doux, élégant ou plein d'énergie, puis relance. Ajouter un mot qui évoque ton univers aide aussi l'IA à proposer des pistes différentes." },
      { q: "Pourquoi les noms proposés n'ont-ils pas de tiret ?", a: "Un tiret se perd quand on dit le nom à voix haute et se tape mal dans une adresse web. Le générateur propose donc des noms courts, sans tiret." },
      { q: "Peut-on utiliser le générateur pour renommer une boutique existante ?", a: "Oui. Décris ce que tu vends et ce qui ne te convient plus dans ton nom actuel : trop long, trop proche d'une autre marque, difficile à écrire. Les propositions tiendront compte de ces points." },
      { q: "Le générateur de nom de boutique fonctionne-t-il sur téléphone ?", a: "Oui, il s'utilise directement dans le navigateur de ton téléphone, sans application à installer. Note les noms qui te plaisent au fur et à mesure, pour les comparer ensuite au calme." },
      { q: "Peut-on utiliser le générateur pour trouver le nom d'un produit ?", a: "Tu peux essayer en décrivant le produit dans « Ce que tu vends » : les propositions serviront de pistes pour nommer un produit ou une gamme. Vérifie-les ensuite comme un nom de boutique : prononciation, sens et marques existantes." },
      { q: "Les noms proposés par le générateur sont-ils forcément libres ?", a: "Non : le générateur ne vérifie ni les marques déposées ni les entreprises existantes. Avant de choisir, contrôle chaque nom dans la base de l'INPI, l'annuaire des entreprises et chez un vendeur de noms de domaine." },
      { q: "Peut-on utiliser le même nom pour la boutique et pour son produit phare ?", a: "Oui, c'est fréquent pour une boutique à un seul produit. Si tu prévois d'ajouter d'autres produits, garde un nom de boutique plus large et donne au produit un nom de modèle à part." },
    ],
    guide: [
      { h: "Ce que fait le générateur de nom de boutique", p: "Tu décris ce que tu vends et l'ambiance voulue ; l'IA propose 8 noms courts, faciles à dire et à écrire. Tu peux relancer pour d'autres idées, dans la limite de 5 essais par jour sur l'ensemble des outils gratuits." },
      { h: "Bien décrire ta boutique pour obtenir de meilleurs noms", p: "Plus ta description est précise, plus les noms collent à ton projet : « rangements malins pour petites cuisines, ambiance douce et pratique » donne de meilleures pistes que « cuisine ». Indique aussi ton public et l'ambiance (douce, sportive, haut de gamme)." },
      { h: "Après le générateur : contrôler le nom", p: "Avant de t'attacher à un nom, fais trois contrôles : le nom de domaine en .fr ou .com, les comptes Instagram et TikTok, et la base des marques de l'INPI. Un nom déjà pris par une marque de ton secteur est à écarter, même s'il te plaît." },
      { h: "Générateur de nom ou nom trouvé seul ?", p: "Le générateur sert à débloquer les idées en quelques secondes. Les meilleurs noms naissent souvent d'un mélange entre une proposition et tes propres mots : garde ce qui sonne bien, change une syllabe, raccourcis. Les méthodes complètes sont dans notre guide pour trouver un nom de boutique en ligne." },
      { h: "Exemples de demandes pour le générateur de nom", p: "Le générateur a deux champs : ce que tu vends et l'ambiance. Pour un même produit, l'ambiance change les résultats : « organisateurs de voiture » associé à « pratique, moderne » oriente l'IA vers des noms nets, alors qu'avec « famille, voyage » elle cherche des noms plus chaleureux. Essaie deux ou trois ambiances avant de choisir, et précise ton public dans le premier champ si tu le connais, par exemple « bijoux minimalistes pour adolescentes »." },
      { h: "Trier les 8 noms proposés", p: "Barre d'abord ceux qui rappellent une marque connue, ceux qu'on ne sait pas écrire après les avoir entendus et ceux qui enferment la boutique dans un seul produit. Garde-en deux ou trois, écris chacun en grand comme s'il était déjà ton logo, puis fais les trois contrôles présentés plus haut avant de t'attacher à l'un d'eux." },
      { h: "Retoucher ou combiner les noms proposés", p: "Un nom généré n'a pas besoin d'être pris tel quel. Tu peux garder le début de l'un et la fin d'un autre, changer une lettre pour le rendre plus simple à prononcer, ou le raccourcir. Chaque nom retouché est un nouveau nom : refais pour lui toutes les vérifications, marque, nom de domaine et réseaux sociaux." },
      { h: "Garder une liste des noms écartés", p: "Note dans un coin les noms que tu as presque retenus. Si ton premier choix se révèle déjà pris pour le nom de domaine ou sur les réseaux sociaux, tu auras des solutions de rechange prêtes au lieu de repartir de zéro. Relis cette liste quelques jours plus tard : un nom qui ne t'avait pas convaincu peut te plaire avec un peu de recul." },
      { h: "Générateur de nom de boutique : le test de la dictée", p: "Choisis tes deux noms préférés et dicte-les à voix haute à quelqu'un, sans les lui montrer. Demande-lui de les écrire, puis de les taper dans un moteur de recherche. S'il se trompe d'orthographe ou hésite, tes futurs clients feront pareil après avoir entendu le nom dans une vidéo ou une conversation. Garde celui qui s'écrit du premier coup." },
      { h: "Le nom de ta boutique avec Vigenia", p: "Quand tu crées ta boutique avec Vigenia, le nom fait partie de l'aperçu gratuit : l'IA propose une marque adaptée à ton produit, avec son accroche et ses couleurs, et tu peux la changer en une phrase." },
      { h: "Générateur de nom de boutique : imaginer le nom en situation", p: "Pour départager tes derniers noms, place chacun dans les endroits où tes clients le liront : en haut d'un écran de téléphone, sur l'étiquette d'un colis, dans l'objet d'un e-mail « Ta commande est en route », dans une phrase comme « Je l'ai trouvé sur… ». Le nom qui sonne juste dans toutes ces situations est souvent le bon, même s'il n'était pas ton premier choix." },
      { h: "Générateur de nom de boutique : attention aux accents", p: "Un nom accentué comme « Éclat » ou « Forêt » rend bien sur la boutique, mais se complique dans une adresse web ou un e-mail : beaucoup de gens tapent sans accent, et un domaine accentué s'affiche mal dans certains outils. Si un nom avec accent te plaît, vérifie que sa version sans accent est libre, et utilise-la pour ton domaine, ton adresse e-mail et tes comptes sur les réseaux." },
      { h: "Générateur de nom de boutique : lire le nom tout attaché", p: "Dans une adresse web ou un nom de compte, les mots sont collés et écrits en minuscules : deux mots anodins peuvent alors former un mot gênant, ou se lire de travers. Écris chaque nom retenu comme il apparaîtrait dans ton adresse, puis demande à quelqu'un de le lire à voix haute sans l'avoir vu avant. S'il hésite sur la coupure entre les mots, cherche une autre combinaison." },
    ],
    links: [
      { href: "/blog/trouver-nom-boutique-en-ligne", label: "Trouver un nom de boutique en ligne : 7 méthodes" },
      { href: "/questions/comment-trouver-un-nom-pour-sa-boutique-en-ligne", label: "Comment trouver un nom pour sa boutique ?" },
      { href: "/outils-gratuits/generateur-de-slogan", label: "Générateur de slogan gratuit" },
      { href: "/questions/faut-il-deposer-sa-marque-a-l-inpi", label: "Faut-il déposer sa marque à l'INPI ?" },
      { href: "/lexique/nom-de-domaine", label: "Nom de domaine : définition" },
      { href: "/questions/comment-creer-un-logo-gratuitement", label: "Créer un logo gratuitement" },
      { href: "/questions/comment-ecrire-la-bio-instagram-de-sa-boutique", label: "Écrire la bio Instagram de sa boutique" },
      { href: "/questions/comment-verifier-si-un-nom-de-boutique-est-deja-pris", label: "Vérifier si un nom de boutique est déjà pris" },
    ],
  },
  {
    slug: "generateur-de-slogan", tool: "slogan",
    title: "Générateur de slogan gratuit pour ta boutique (IA)",
    h1: "Générateur de slogan gratuit",
    description: "Trouve un slogan court et percutant pour ta marque ou ta boutique en ligne : l'IA te propose 6 slogans de moins de 8 mots à tester. Gratuit, sans inscription.",
    intro: "Donne le nom de ta marque et ce que tu vends : l'IA écrit 6 slogans de moins de 8 mots, à mettre en haut de ta boutique, sur ta bio Instagram ou sur ton emballage.",
    steps: ["Écris le nom de ta marque.", "Dis en quelques mots ce que tu vends.", "Clique sur « Générer » et copie le slogan qui te ressemble."],
    faq: [
      { q: "À quoi sert un slogan ?", a: "À faire comprendre en une phrase ce que tu vends et pourquoi c'est bien. C'est souvent la première chose qu'un visiteur lit." },
      { q: "Je peux le modifier ?", a: "Bien sûr : sers-toi des propositions comme point de départ et adapte-les à ta façon de parler." },
      { q: "C'est gratuit ?", a: "Oui, quelques générations par jour, sans compte." },
    ],
  },
  {
    slug: "generateur-description-produit", tool: "product-description",
    title: "Générateur de description produit gratuit (Shopify, IA)",
    h1: "Générateur de description produit gratuit",
    description: "Générateur de description produit gratuit : l'IA écrit une accroche et 3 à 5 bénéfices pour ton produit, prêts à coller dans Shopify. Sans inscription.",
    intro: "Colle le nom de ton produit et ses caractéristiques : l'IA écrit une description claire avec une accroche et une liste de bénéfices, prête à coller dans ta fiche produit Shopify.",
    steps: ["Écris le nom de ton produit.", "Ajoute ses caractéristiques (matière, taille, usage…).", "Clique sur « Générer » et copie le texte ou le HTML pour Shopify."],
    faq: [
      { q: "Pourquoi parler de bénéfices plutôt que de caractéristiques ?", a: "Une caractéristique dit ce qu'est le produit, un bénéfice dit ce qu'il change pour l'acheteur. C'est le bénéfice qui donne envie d'acheter." },
      { q: "Je peux copier le résultat dans Shopify ?", a: "Oui : le bouton « Copier le HTML pour Shopify » garde la mise en forme (titres et liste)." },
      { q: "Le texte est-il unique ?", a: "Il est écrit pour ton produit à chaque génération. Relis-le toujours et vérifie que chaque information est exacte avant de publier." },
      { q: "Quelle longueur fait la description générée ?", a: "Elle est courte : une accroche et 3 à 5 bénéfices, ce qui se lit bien sur téléphone. Ajoute ensuite toi-même les dimensions, les matières et l'entretien." },
      { q: "Combien de descriptions puis-je générer ?", a: "Sans compte, 5 essais par jour au total sur l'ensemble des outils gratuits. Relance avec plus de détails si le premier résultat ne te convient pas." },
      { q: "Le texte fonctionne-t-il ailleurs que sur Shopify ?", a: "Oui : le texte simple se colle partout. La version HTML convient aux éditeurs qui l'acceptent, comme celui de Shopify." },
      { q: "La description générée aide-t-elle à être trouvé sur Google ?", a: "Elle reprend les informations que tu donnes. Si tu ajoutes dans les caractéristiques les mots que tes clients tapent pour chercher ce produit, ils se retrouveront naturellement dans le texte. Évite seulement de répéter le même mot à chaque phrase." },
      { q: "Faut-il écrire le nom de la marque dans les caractéristiques ?", a: "Seulement si c'est ta propre marque, ou un produit de marque que tu revends en ayant le droit de le faire. N'utilise jamais le nom d'une marque connue pour décrire un produit qui ne vient pas d'elle." },
      { q: "Puis-je générer toute la fiche produit, pas seulement la description ?", a: "Oui, avec Vigenia : à partir du lien de ton produit, l'IA prépare la fiche entière (titre, points forts, onglets, lots, FAQ, photos) avec la boutique autour. L'aperçu est gratuit." },
      { q: "Peut-on générer une description pour un produit fait main ?", a: "Oui. Indique la matière, les dimensions, la façon dont tu le fabriques et ce qui le rend unique. Le générateur s'en sert pour écrire un texte à ton image ; vérifie ensuite que chaque détail correspond bien à ta pièce." },
      { q: "Le générateur de description produit garde-t-il mes chiffres exacts ?", a: "Il s'appuie sur ce que tu colles, mais relis toujours les valeurs : une IA peut arrondir ou mal recopier un chiffre. Pour les mesures et les capacités, garde une liste séparée que tu remplis toi-même." },
      { q: "Peut-on générer une description à partir d'une photo ou d'un lien ?", a: "Non : ce générateur part uniquement du nom et des caractéristiques que tu écris. Si tu as le lien de la page du produit chez ton fournisseur, c'est le générateur de fiche produit qui saura l'utiliser." },
      { q: "La description générée peut-elle contenir des promesses à retirer ?", a: "C'est possible : relis-la et supprime tout ce que tu ne peux pas prouver, comme un bienfait pour la santé ou un argument écologique vague, avant de la coller dans ta fiche." },
      { q: "Le générateur de description produit convient-il à un produit cadeau ?", a: "Oui : précise dans les caractéristiques pour qui le produit est un bon cadeau et à quelle occasion. Ajoute ensuite toi-même la date limite de commande et l'option d'emballage si tu en proposes." },
    ],
    guide: [
      { h: "Ce que fait le générateur de description produit", p: "Tu donnes le nom de ton produit et ses caractéristiques ; l'IA écrit une accroche d'une ou deux phrases qui dit ce que le produit change, puis 3 à 5 bénéfices en liste. Le bouton « Copier le HTML pour Shopify » garde cette mise en forme : tu la colles dans le champ Description de ton produit, en affichage du code." },
      { h: "Les informations qui donnent une bonne description", p: "Le générateur ne connaît que ce que tu lui écris. Donne-lui des faits : la matière, la taille, l'usage, pour qui c'est fait, ce qui est livré dans le colis. « Coussin de nuque en mousse à mémoire de forme, housse lavable en machine, pour les trajets en train et en avion » donne un bien meilleur texte que « coussin de voyage »." },
      { h: "Exemple de résultat possible", p: "Pour ce coussin de nuque, on peut obtenir une accroche comme « Dors enfin pendant tes trajets : la nuque soutenue, la tête qui ne tombe plus » et des bénéfices comme « Garde sa forme trajet après trajet » ou « Housse qui passe en machine ». C'est un exemple rédigé pour illustrer : chaque génération est différente." },
      { h: "Relire avant de publier", p: "Vérifie que chaque bénéfice correspond à ce que fait vraiment ton produit, retire tout ce que tu ne peux pas prouver, puis ajoute à la fin les caractéristiques précises. Une description vraie évite les retours et les mauvais avis." },
      { h: "Exemples de caractéristiques à coller dans le générateur", p: "Pour un vêtement : « Pull en maille côtelée, 50 % laine et 50 % acrylique, coupe ample, lavage à la main, du S au XL ». Pour la maison : « Étagère murale en bambou, 60 × 15 cm, pour livres et plantes, vis et chevilles fournies ». Pour la voiture : « Support de téléphone à fixer sur la grille d'aération, rotation complète, pour écrans de 4,7 à 6,7 pouces ». Le champ Caractéristiques est lu jusqu'à 600 caractères environ : mets les faits importants en premier." },
      { h: "Les erreurs à éviter avec un générateur de description", p: "Ne remplir que le nom du produit, coller tel quel le titre anglais du fournisseur, donner une liste de mots-clés au lieu de faits, ou réutiliser le même texte pour toutes les couleurs d'un produit. Regarde aussi la fiche dans Shopify après avoir collé le HTML : une liste mal fermée ou un intertitre de trop se repèrent tout de suite sur téléphone." },
      { h: "Après la génération : trois retouches rapides", p: "Le texte généré est une base. Trois retouches suffisent souvent à le rendre vraiment tien : ajoute ce que tu es seul à savoir, comme le délai réel ou ce qui est inclus dans le colis ; remplace le mot le plus vague par un détail précis, une mesure ou une matière ; termine par une information qui rassure, par exemple les conditions de retour." },
      { h: "Un produit en plusieurs couleurs ou tailles", p: "Une seule description suffit pour toutes les variantes d'un même produit. Génère-la à partir des caractéristiques communes, puis ajoute à la main ce qui change d'une variante à l'autre, comme les mesures de chaque taille. Crée une description séparée seulement si les variantes sont vraiment des produits différents, avec un usage distinct." },
      { h: "Description seule ou fiche produit complète ?", p: "Si ta boutique existe déjà, le générateur de description suffit pour remplacer un texte de fournisseur. Si tu pars de zéro, le générateur de fiche produit de Vigenia prépare toute la page autour de ton produit, avec les photos et la boutique." },
      { h: "Générateur de description produit : choisir le ton selon ton client", p: "Un même produit ne se décrit pas de la même façon pour un parent pressé, un sportif ou une personne qui cherche un cadeau. Précise à qui tu vends dans les caractéristiques, puis relis le résultat en te demandant si ce client utiliserait ces mots. Si le texte sonne trop publicitaire pour ton public, demande une version plus simple et plus directe." },
      { h: "Générateur de description produit : comparer deux versions", p: "Génère deux descriptions pour le même produit, en changeant seulement le ton ou le public visé. Lis-les à une personne de ton entourage qui ressemble à ton client et demande-lui laquelle lui donne le plus envie d'acheter, et pourquoi. Garde la gagnante, et reprends la meilleure phrase de l'autre si elle apporte une information utile." },
      { h: "Générateur de description produit : que faire des caractéristiques techniques", p: "Les chiffres (puissance, autonomie, capacité) ne se placent pas dans le texte comme les bénéfices. Colle-les dans le générateur pour qu'il explique ce qu'ils changent pour le client, puis recopie toi-même les valeurs exactes dans une liste à part sur ta fiche, sous les puces ou dans un onglet « caractéristiques ». Ainsi, un chiffre mal repris par l'IA ne se glisse pas dans la description." },
      { h: "Générateur de description produit : par quelles fiches commencer", p: "Si ta boutique compte déjà plusieurs produits, ne réécris pas tout d'un coup. Commence par les fiches les plus visitées, que tu repères dans les statistiques de Shopify, puis par celles qui portent encore le texte du fournisseur. Pour chacune, colle les caractéristiques vérifiées dans le générateur, relis le résultat et note la date du changement : tu pourras comparer les ventes avant et après." },
    ],
    links: [
      { href: "/questions/l-ia-peut-elle-ecrire-mes-fiches-produit", label: "Description produit IA : méthode et limites" },
      { href: "/blog/fiche-produit-qui-convertit", label: "Rédiger une fiche produit qui convertit" },
      { href: "/generateur-fiche-produit", label: "Générateur de fiche produit IA" },
      { href: "/questions/comment-ecrire-une-bonne-description-de-produit", label: "Écrire une bonne description de produit" },
      { href: "/outils-gratuits/generateur-faq-produit", label: "Générateur de FAQ produit gratuit" },
      { href: "/lexique/description-produit", label: "Description produit : définition" },
      { href: "/questions/comment-presenter-les-caracteristiques-techniques-d-un-produit", label: "Présenter les caractéristiques techniques" },
      { href: "/questions/quels-mots-eviter-dans-une-fiche-produit", label: "Mots à éviter dans une fiche produit" },
    ],
  },
  {
    slug: "generateur-faq-produit", tool: "faq",
    title: "Générateur de FAQ produit gratuit (IA)",
    h1: "Générateur de FAQ produit gratuit",
    description: "Génère la FAQ de ta fiche produit : 6 questions que tes clients se posent avant d'acheter, avec des réponses claires à copier. Gratuit, sans inscription.",
    intro: "Une bonne FAQ rassure et évite les questions par message. Décris ton produit : l'IA écrit 6 questions-réponses que tes clients se posent avant d'acheter.",
    steps: ["Écris le nom de ton produit.", "Ajoute ses caractéristiques principales.", "Clique sur « Générer », relis et copie les réponses."],
    faq: [
      { q: "Où mettre la FAQ ?", a: "Sur ta fiche produit, juste sous le bouton d'achat, ou dans une page FAQ de ta boutique." },
      { q: "Les réponses sont-elles fiables ?", a: "L'IA part de ce que tu écris. Vérifie toujours les délais, garanties et caractéristiques avant de publier." },
      { q: "C'est gratuit ?", a: "Oui, quelques générations par jour, sans compte." },
    ],
  },
  {
    slug: "idees-videos-tiktok", tool: "tiktok-ideas",
    title: "Idées de vidéos TikTok pour vendre un produit (gratuit, IA)",
    h1: "Idées de vidéos TikTok pour ton produit",
    description: "5 idées de vidéos TikTok à tourner avec ton téléphone pour faire connaître ton produit : accroche, quoi filmer, légende. Gratuit.",
    intro: "Tu ne sais pas quoi filmer ? Décris ton produit : l'IA te donne 5 idées de vidéos courtes, avec l'accroche des 2 premières secondes, ce qu'il faut filmer et la légende.",
    steps: ["Écris le nom de ton produit.", "Dis pour qui il est et pourquoi il est bien.", "Clique sur « Générer » et tourne les vidéos avec ton téléphone."],
    faq: [
      { q: "Pourquoi l'accroche est si importante ?", a: "Sur TikTok, beaucoup de gens décident en une ou deux secondes s'ils regardent la suite. L'accroche doit donner envie tout de suite." },
      { q: "Il faut du matériel ?", a: "Non : toutes les idées se tournent seul, avec un téléphone." },
      { q: "C'est gratuit ?", a: "Oui, quelques générations par jour, sans compte." },
    ],
  },
  {
    slug: "generateur-legende-instagram", tool: "instagram-caption",
    title: "Générateur de légende Instagram gratuit (IA)",
    h1: "Générateur de légende Instagram gratuit",
    description: "4 légendes Instagram courtes avec emojis et hashtags pour tes posts et stories produit, prêtes à copier-coller. Gratuit, sans inscription.",
    intro: "Décris ton produit et ce que tu veux mettre en avant : l'IA écrit 4 légendes courtes avec quelques emojis et des hashtags, prêtes à copier.",
    steps: ["Écris le nom de ton produit.", "Dis ce que tu veux mettre en avant (nouveauté, offre…).", "Clique sur « Générer » et copie la légende."],
    faq: [
      { q: "Combien de hashtags mettre ?", a: "Quelques hashtags précis valent mieux qu'une longue liste. Les légendes proposées en ont 3 à 5." },
      { q: "Je peux les utiliser sur TikTok ?", a: "Oui, en les raccourcissant un peu si besoin." },
      { q: "C'est gratuit ?", a: "Oui, quelques générations par jour, sans compte." },
    ],
  },
  {
    slug: "calculateur-de-marge", tool: "margin",
    title: "Calculateur de marge e-commerce et dropshipping gratuit",
    h1: "Calculateur de marge e-commerce gratuit",
    description: "Calcule ta marge par vente, ton taux de marque, ton coefficient et ton ROAS minimum : prix de vente, coût du produit, livraison, frais et publicité.",
    intro: "Une fois le fournisseur, l'envoi, les frais de paiement et la publicité payés, on peut vendre à perte sans s'en rendre compte. Entre tes chiffres : le calculateur montre ce qu'il te reste vraiment sur chaque vente.",
    steps: ["Entre ton prix de vente et le coût du produit chez ton fournisseur.", "Ajoute l'envoi, les frais de paiement et la publicité par vente si tu en fais.", "Lis ta marge, ton taux de marque et le ROAS minimum à viser."],
    faq: [{"q": "Comment calculer sa marge en dropshipping ?", "a": "Pars du prix payé par le client (hors TVA si tu la factures), puis retire le coût du produit, les frais d'envoi du fournisseur, les frais de paiement et la publicité par vente. Ce qui reste est ta marge sur cette vente."}, {"q": "Quelle est la différence entre taux de marge et taux de marque ?", "a": "Le taux de marque divise la marge par le prix de vente hors taxes ; le taux de marge la divise par le coût d'achat. Pour une vente rentable, le second est donc toujours plus élevé que le premier."}, {"q": "C'est quoi un bon ROAS ?", "a": "Il n'existe pas de chiffre valable pour tout le monde : un ROAS est bon quand il dépasse ton ROAS minimum, calculé avec ta propre marge. Avec une petite marge, il faut un ROAS élevé pour gagner de l'argent."}, {"q": "Faut-il compter la TVA dans le calcul ?", "a": "Si tu factures la TVA, elle ne t'appartient pas : coche la case et le calculateur la retire du prix de vente. En micro-entreprise sous le seuil de franchise, on ne facture pas de TVA ; vérifie ta situation sur service-public.fr."}, {"q": "Mes chiffres sont-ils enregistrés ?", "a": "Non : le calcul se fait directement dans ton navigateur, rien n'est envoyé ni conservé."}, {"q": "Le calculateur de marge est-il gratuit ?", "a": "Oui, sans inscription et sans limite : tu peux refaire le calcul pour chaque produit que tu envisages de vendre."}],
    guide: [{"h": "Taux de marge ou taux de marque : la différence", "p": "Le taux de marque compare ta marge à ton prix de vente hors taxes ; le taux de marge la compare à ton coût d'achat. Pour un produit acheté 10 € et vendu 25 € hors taxes, la marge est de 15 € : le taux de marque est de 60 % et le taux de marge de 150 %. Les deux chiffres décrivent la même vente, vue de deux côtés."}, {"h": "Le ROAS minimum, ou seuil de rentabilité de ta pub", "p": "Le ROAS est le montant de ventes rapporté par 1 € de publicité. Le ROAS minimum est le point où la pub ne fait ni gagner ni perdre d'argent : en dessous, chaque vente obtenue grâce à la pub coûte plus qu'elle ne rapporte. On le calcule en divisant le prix payé par le client par la marge avant publicité."}, {"h": "Ce que ce calcul ne compte pas", "p": "Le calculateur donne une marge par vente simplifiée. Garde aussi de la place pour les retours et remboursements, les colis perdus, les abonnements de tes outils et tes cotisations sociales, qui dépendent de ton statut : les règles sont expliquées sur service-public.fr."}],
    links: [{"href": "/blog/calculer-prix-de-vente-dropshipping", "label": "Calculer son prix de vente en dropshipping"}, {"href": "/questions/comment-calculer-son-roas", "label": "Comment calculer son ROAS"}, {"href": "/questions/comment-calculer-son-seuil-de-rentabilite", "label": "Comment calculer son seuil de rentabilité"}, {"href": "/lexique/taux-de-marge", "label": "Taux de marge : la définition"}],
  },
];
