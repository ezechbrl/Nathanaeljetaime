import { SHOWCASE } from "./showcase";

// Textes propres à chaque boutique d'exemple (page /exemples/[slug]), gardés hors de showcase.ts :
// ce fichier-là est aussi chargé par des composants côté navigateur, celui-ci seulement par le serveur.
export type ShowcaseExtra = {
  story: string; // comment la boutique a été pensée
  faq: { q: string; a: string }[]; // questions propres à ce type de produit (FAQ visible et données structurées)
  related: { href: string; label: string }[]; // pages du site sur le même produit ou le même univers (liens dans les deux sens)
  twin?: string; // autre exemple du même univers, au style différent
};

export const SHOWCASE_EXTRA: Record<string, ShowcaseExtra> = {
  "delie": {
    story: "Délié part d'un geste que tous les conducteurs avec un iPhone connaissent : rebrancher le câble à chaque départ. Le titre annonce la fin de ce geste, le sous-titre explique qu'on branche l'adaptateur une seule fois, et le bleu franc sur fond clair donne un air net, proche des écrans de voiture. Les lots ×2 et ×3 parlent aux foyers qui ont plusieurs véhicules.",
    faq: [
      { q: "Un adaptateur CarPlay sans fil marche-t-il dans toutes les voitures ?", a: "Non. Il faut que la voiture propose déjà CarPlay avec un câble, d'origine : l'adaptateur supprime seulement ce câble. Écris cette condition en haut de la fiche produit, avant le bouton d'achat, pour éviter les commandes qui finissent en retour." },
      { q: "Comment montrer qu'un accessoire de voiture s'installe facilement ?", a: "Filme l'installation en une seule prise, du branchement au premier démarrage, et affiche la durée réelle à l'écran. Ajoute une photo du port USB concerné : l'acheteur vérifie tout de suite que sa voiture en a un." },
      { q: "Délié et Klinn sont deux boutiques auto : qu'est-ce qui change ?", a: "Délié vend une solution tech qu'il faut expliquer, donc la page insiste sur la compatibilité. Klinn vend un objet de nettoyage que tout le monde comprend : la page mise sur l'usage et l'avant / après. Un même univers peut donner deux boutiques très différentes." },
    ],
    related: [{ href: "/vendre/chargeur-sans-fil-voiture", label: "Chargeur sans fil voiture : le vendre en ligne" }, { href: "/idees-produits/auto", label: "Quels accessoires auto vendre en ligne ?" }, { href: "/questions/peut-on-creer-une-boutique-shopify-d-accessoires-auto-avec-l-ia", label: "Peut-on créer une boutique Shopify d'accessoires auto avec l'IA ?" }, { href: "/classements/meilleurs-produits-auto-a-vendre", label: "Les meilleurs produits auto à vendre (tier list)" }],
    twin: "klinn",
  },
  "macho": {
    story: "Mâchô joue le plaisir et l'humour : un nom qui se prononce en mâchant, un rose vif et une typographie à empattements qui rappelle les confiseries d'autrefois. Le coffret découverte sert de premier achat à petit prix, les lots de 3 et de 6 boîtes donnent une raison de revenir, et un seuil de livraison offerte incite à prendre une boîte de plus.",
    faq: [
      { q: "Quelles règles pour vendre des chewing-gums en ligne ?", a: "Ce sont des denrées alimentaires : étiquetage en français, allergènes, conservation et traçabilité doivent être respectés, et une déclaration d'activité peut être demandée. Tu trouveras les démarches officielles sur service-public.fr ; réclame aussi les fiches techniques à ton fournisseur." },
      { q: "Comment donner envie de goûter sans faire goûter ?", a: "Décris chaque saveur avec des mots précis, montre les boîtes ouvertes et propose un coffret de plusieurs parfums à petit prix. Le premier achat fait office de dégustation ; les lots servent ensuite à reprendre les saveurs qui ont plu." },
      { q: "Mâchô ou Maison Brume : quel style choisir pour des confiseries ?", a: "Mâchô mise sur la couleur et l'humour, pour un achat plaisir à petit prix. Maison Brume adopte un ton chic et un étui soigné, pour un prix plus élevé. Choisis selon ton client : celui qui veut s'amuser ou celui qui cherche quelque chose à offrir." },
    ],
    related: [{ href: "/questions/comment-vendre-des-produits-alimentaires-en-ligne", label: "Comment vendre des produits alimentaires en ligne ?" }, { href: "/questions/peut-on-creer-une-boutique-shopify-d-epicerie-fine-avec-l-ia", label: "Peut-on créer une boutique Shopify d'épicerie fine avec l'IA ?" }, { href: "/classements/meilleurs-produits-a-vendre-petit-budget", label: "Les meilleurs produits à vendre quand on a un petit budget" }, { href: "/idees-cadeaux/cadeau-pas-cher-moins-de-20-euros", label: "Idée cadeau pour un petit budget (moins de 20 €)" }],
    twin: "maison-brume",
  },
  "kordo": {
    story: "Kordo met en avant un objet qu'on remarque seulement quand il manque. Le packshot studio sur fond clair et l'accent orange font ressortir un petit produit, et le comparatif avec un câble classique montre d'un coup d'œil ce qu'on y gagne. Le lot de 2 à prix réduit vise ceux qui en veulent un pour les clés et un autre pour le sac.",
    faq: [
      { q: "Comment garder une marge sur un accessoire à petit prix ?", a: "Sous 15 €, la livraison et les frais de paiement pèsent lourd : calcule ta marge après ces coûts, pas avant. Les lots à prix dégressif et un envoi léger, au format lettre quand c'est possible, changent souvent le calcul." },
      { q: "Faut-il indiquer la puissance de charge d'un câble ?", a: "Oui, mais uniquement une valeur mesurée : elle varie selon le chargeur et l'appareil branché. Précise dans quelles conditions tu l'as obtenue plutôt que de recopier le maximum annoncé par le fournisseur." },
      { q: "Quelle vidéo tourner pour un câble porte-clés ?", a: "Une scène de dix secondes suffit : le trousseau sort de la poche, le câble se détache, le téléphone se recharge. Filmé au téléphone, ce plan sert à la fois sur la page produit et dans les publicités courtes." },
    ],
    related: [{ href: "/vendre/cable-3-en-1", label: "Câble 3 en 1 : le vendre en ligne" }, { href: "/idees-produits/tech-accessoires", label: "Quels accessoires tech vendre en ligne ?" }, { href: "/questions/comment-vendre-des-accessoires-de-telephone-en-ligne", label: "Comment vendre des accessoires de téléphone en ligne ?" }, { href: "/classements/produits-faciles-a-vendre-en-video", label: "Les produits les plus faciles à vendre en vidéo (TikTok, Reels, Shorts)" }],
    twin: "nido",
  },
  "pas-sur": {
    story: "Pas Sûr prend le contre-pied des pages chargées : mise en page centrée, typographie à empattements et photos portées qui laissent parler la matière. À 89 € (prix fictif de l'exemple), l'acheteur réfléchit plus longtemps, alors la garantie et l'échange sous 30 jours apparaissent dès le haut de page, et la description tient en quelques lignes claires.",
    faq: [
      { q: "Comment justifier un prix plus élevé pour un sac ?", a: "Montre ce qui coûte cher à fabriquer : coutures, doublure, fermoirs et épaisseur de la matière, en gros plan. Donne les dimensions exactes et le poids, puis rassure avec un échange simple si la taille ou la couleur ne convient pas." },
      { q: "Peut-on écrire « cuir véritable » sur sa fiche produit ?", a: "Seulement si ton fournisseur le prouve, fiche technique à l'appui. Sinon, décris la matière telle qu'elle est (synthétique, enduite, recyclée…). Pour les règles d'étiquetage, renseigne-toi sur service-public.fr." },
      { q: "Pas Sûr et Maison Ouate vendent des sacs : quelle différence ?", a: "Pas Sûr mise sur la matière et un prix plus haut, avec des garanties bien visibles. Maison Ouate vend la praticité au quotidien, avec des textes courts et chaleureux. Deux façons de vendre un sac, selon ce que ton produit a de plus fort." },
    ],
    related: [{ href: "/questions/comment-vendre-des-sacs-en-ligne", label: "Comment vendre des sacs en ligne ?" }, { href: "/questions/peut-on-creer-une-boutique-shopify-de-sacs-avec-l-ia", label: "Peut-on créer une boutique Shopify de sacs avec l'IA ?" }, { href: "/classements/meilleurs-produits-mode-a-vendre", label: "Les meilleurs produits mode et bijoux à vendre (tier list)" }],
    twin: "maison-ouate",
  },
  "silencio": {
    story: "Silencio parle aux joueurs qui jouent en équipe : la promesse tient en deux phrases, le calme pour soi et une voix nette pour les autres. Le violet profond reste dans les codes du jeu vidéo sans tomber dans le néon, et le tableau des compatibilités par plateforme répond à la première question qu'on se pose avant d'acheter un casque.",
    faq: [
      { q: "Que regarde un joueur avant d'acheter un casque ?", a: "D'abord la compatibilité : PC, consoles, téléphone, et avec quel branchement. Ensuite le confort sur plusieurs heures, le poids et la qualité du micro. Un tableau simple répond plus vite qu'un long texte." },
      { q: "Peut-on écrire « micro antibruit » sans l'avoir testé ?", a: "Mieux vaut pas. Enregistre ta voix avec et sans bruit de fond, puis décris ce que tu entends vraiment, ou publie l'enregistrement. Une promesse vérifiable rassure plus qu'un terme technique recopié." },
      { q: "Silencio ou Vortex Audio : comment se démarquer avec un produit proche ?", a: "Silencio met en avant le jeu en équipe et le micro ; Vortex Audio insiste sur la précision du son et un prix juste. Quand les produits se ressemblent, c'est l'angle choisi qui distingue une page d'une autre." },
    ],
    related: [{ href: "/vendre/casque-gaming", label: "Casque gaming : le vendre en ligne" }, { href: "/vendre/casque-a-reduction-de-bruit", label: "Casque à réduction de bruit : le vendre en ligne" }, { href: "/questions/peut-on-creer-une-boutique-shopify-d-accessoires-gaming-avec-l-ia", label: "Peut-on créer une boutique Shopify d'accessoires gaming avec l'IA ?" }, { href: "/idees-produits/gaming-setup", label: "Quels produits gaming vendre en ligne ?" }],
    twin: "vortex",
  },
  "pincee": {
    story: "Pincée s'adresse à ceux qui cuisinent au gramme près : pain maison, café de spécialité, pâtisserie. La mise en page en grille présente un usage par case, le jaune ambré évoque la farine et le miel, et le lot cadeau de 2 transforme un ustensile pratique en idée à offrir.",
    faq: [
      { q: "Une cuillère balance est-elle assez précise pour la pâtisserie ?", a: "Elle sert surtout aux petites quantités : levure, sel, épices, café. Indique la précision et la charge maximale données par le fabricant, et vérifie-les avec un poids connu avant de les afficher sur ta page." },
      { q: "Comment présenter un ustensile de cuisine en photo ?", a: "En situation : la cuillère au-dessus d'un bol de farine, l'écran lisible, une main qui dose. Ajoute un gros plan de l'écran et une photo à côté d'un objet courant pour donner l'échelle." },
      { q: "Est-ce un bon produit pour les fêtes ?", a: "Un petit ustensile malin s'offre facilement, surtout en lot. Prévois une version « à offrir » sur ta page et vérifie tes délais de livraison bien avant les dates clés." },
    ],
    related: [{ href: "/vendre/balance-cuillere", label: "Balance cuillère : le vendre en ligne" }, { href: "/idees-produits/cuisine", label: "Quels ustensiles de cuisine vendre en ligne ?" }, { href: "/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-cuisine-avec-l-ia", label: "Peut-on créer une boutique Shopify d'accessoires de cuisine avec l'IA ?" }, { href: "/classements/meilleurs-produits-cuisine-a-vendre", label: "Les meilleurs produits cuisine à vendre (tier list)" }],
  },
  "nido": {
    story: "Nido a choisi un style chaleureux plutôt que l'esthétique high-tech habituelle : tons bois et terre cuite, typographie à empattements, pour une station qui se pose dans une chambre ou un salon plutôt que sur un bureau. Le nom évoque le nid où l'on dépose tous ses appareils le soir, et les bandeaux défilants rappellent ce qui se recharge en même temps.",
    faq: [
      { q: "Une station de recharge 3 en 1 convient-elle à tous les téléphones ?", a: "Pas forcément : la recharge sans fil dépend du téléphone, et l'emplacement de la montre est souvent prévu pour une marque précise. Liste les modèles testés et précise quel adaptateur secteur il faut pour obtenir la charge annoncée." },
      { q: "Faut-il un style high-tech pour vendre un chargeur ?", a: "Non. Un appareil qui reste posé dans la maison peut se vendre comme un objet de déco : couleurs chaudes, matières, mise en scène douce. C'est ce qui distingue Nido des boutiques de câbles et de gadgets." },
      { q: "Quelles normes vérifier avant de vendre un chargeur ?", a: "Un appareil électrique vendu en Europe doit porter les marquages obligatoires, comme le marquage CE, et respecter les règles de sécurité. Réclame les certificats de conformité au fournisseur et consulte service-public.fr avant de te lancer." },
    ],
    related: [{ href: "/vendre/chargeur-3-en-1", label: "Chargeur 3 en 1 : le vendre en ligne" }, { href: "/vendre/station-de-charge", label: "Station de charge : le vendre en ligne" }, { href: "/questions/peut-on-creer-une-boutique-shopify-d-objets-connectes-avec-l-ia", label: "Peut-on créer une boutique Shopify d'objets connectés avec l'IA ?" }, { href: "/classements/meilleurs-produits-tech-a-vendre", label: "Les meilleurs produits tech et accessoires à vendre (tier list)" }],
    twin: "kordo",
  },
  "maison-ouate": {
    story: "Maison Ouate vend la douceur et la praticité : des couleurs poudrées assorties au produit, une mise en page centrée et des textes courts, presque parlés. Le texte cite trois moments de la semaine, le travail, les courses et le week-end, pour que chacun s'imagine avec le sac à l'épaule.",
    faq: [
      { q: "Comment vendre un sac du quotidien face aux grandes enseignes ?", a: "En étant plus précis qu'elles sur l'usage : ce qui rentre dedans (ordinateur, gourde, courses), le poids à vide, le nombre de poches. Une photo du sac rempli en dit plus qu'une liste de qualités." },
      { q: "Quel ton adopter pour une boutique de sacs ?", a: "Un ton proche et simple, comme si tu conseillais une amie ou un ami : des phrases courtes, du concret, aucun superlatif. C'est ce qui donne à Maison Ouate son côté chaleureux." },
      { q: "Comment choisir les couleurs d'une boutique de sacs ?", a: "Pars des teintes du produit : Vigenia tire la palette de la photo, ce qui donne ici des tons crème et terre cuite. La page et le sac se répondent, et l'ensemble paraît plus soigné." },
    ],
    related: [{ href: "/questions/peut-on-creer-une-boutique-shopify-de-sacs-avec-l-ia", label: "Peut-on créer une boutique Shopify de sacs avec l'IA ?" }, { href: "/questions/comment-vendre-des-sacs-en-ligne", label: "Comment vendre des sacs en ligne ?" }, { href: "/idees-produits/mode-bijoux", label: "Quels bijoux et accessoires de mode vendre en ligne ?" }],
    twin: "pas-sur",
  },
  "velaro": {
    story: "Vélaro montre qu'une boutique créée par l'IA peut aussi présenter un produit cher. Fond sombre, accent jaune et photos studio donnent un ton sport et technique, et la page répond d'abord aux deux craintes d'un achat à 2 490 € (prix fictif de l'exemple) : se tromper de taille et devoir monter le vélo soi-même.",
    faq: [
      { q: "Peut-on vendre un produit à plus de 2 000 € sur une boutique Shopify ?", a: "Oui, mais le client demande plus de preuves : fiche technique complète, conseils de taille, garantie, délais réels et un contact facile à joindre. Prévois aussi de répondre vite aux questions posées avant l'achat." },
      { q: "Comment aider à choisir la taille d'un vélo en ligne ?", a: "Demande la taille et l'entrejambe du client, puis donne une correspondance claire avec les tailles de cadre du fabricant. Propose de répondre par message en cas de doute : une erreur coûte cher en retour." },
      { q: "Quelles précautions pour expédier un vélo ?", a: "Un colis volumineux coûte cher et s'abîme plus facilement : choisis un transporteur habitué aux vélos, assure l'envoi et explique ce qu'il reste à monter ou à régler en recevant le vélo. Affiche ces conditions avant le paiement." },
    ],
    related: [{ href: "/questions/peut-on-creer-une-boutique-shopify-d-accessoires-de-velo-avec-l-ia", label: "Peut-on créer une boutique Shopify d'accessoires de vélo avec l'IA ?" }, { href: "/questions/comment-vendre-des-accessoires-de-sport-en-ligne", label: "Comment vendre des accessoires de sport en ligne ?" }, { href: "/idees-produits/sport-bien-etre", label: "Quels produits sport et bien-être vendre en ligne ?" }, { href: "/classements/meilleurs-produits-sport-a-vendre", label: "Les meilleurs produits sport et bien-être à vendre (tier list)" }],
  },
  "klinn": {
    story: "Klinn a été créée à partir d'un simple lien produit. Le ton est direct et tourné vers l'usage : un habitacle propre en un geste, un aspirateur qui reste à portée de main. Fond clair, accent orange et packshot studio gardent la page lisible, même sur un petit écran.",
    faq: [
      { q: "Quelle puissance annoncer pour un aspirateur de voiture ?", a: "Évite les chiffres que tu n'as pas vérifiés. Montre plutôt une démonstration : sable, miettes et poils sur un tapis, avant et après. Donne aussi l'autonomie mesurée et le temps de recharge." },
      { q: "Faut-il proposer des accessoires avec l'aspirateur ?", a: "Des embouts pour les recoins, un filtre de rechange ou une pochette de rangement peuvent augmenter le panier sans compliquer la page. Présente-les comme une option, juste sous le bouton d'achat." },
      { q: "Peut-on créer une boutique à partir d'un simple lien produit ?", a: "Oui, c'est ainsi qu'a été créée Klinn : Vigenia lit le lien, étudie le produit, rédige les textes, puis crée les photos et le design. Tu relis l'aperçu gratuit et tu modifies ce que tu veux avant de l'installer sur Shopify." },
    ],
    related: [{ href: "/vendre/aspirateur-de-voiture", label: "Aspirateur de voiture : le vendre en ligne" }, { href: "/vendre/kit-de-nettoyage-auto", label: "Kit de nettoyage auto : le vendre en ligne" }, { href: "/questions/comment-vendre-des-accessoires-de-voiture-en-ligne", label: "Comment vendre des accessoires de voiture en ligne ?" }, { href: "/idees-produits/auto", label: "Quels accessoires auto vendre en ligne ?" }],
    twin: "delie",
  },
  "maison-brume": {
    story: "Maison Brume traite le chewing-gum comme un produit de créateur : fond chaud, typographie élégante et coffret mis en valeur comme un bijou. Le vocabulaire choisit la finesse plutôt que l'intensité, pour assumer un prix plus haut qu'en supermarché et en faire un petit cadeau.",
    faq: [
      { q: "Comment vendre un produit du quotidien en version haut de gamme ?", a: "Tout doit suivre : le nom, l'emballage, les photos et le vocabulaire. Décris les saveurs comme on parle d'un thé ou d'un chocolat, et soigne le déballage, car c'est lui qui fait dire « ça valait le prix »." },
      { q: "Un coffret de chewing-gums peut-il faire un cadeau ?", a: "Oui, à condition de le présenter comme tel : une photo du coffret fermé, une idée de message et, si possible, une option emballage cadeau. Les petites attentions pour un ou une collègue en sont un bon exemple." },
      { q: "Quels textes éviter sur une boutique de confiseries ?", a: "Les allégations de santé (« bon pour les dents », « brûle les calories »…) sont très encadrées : n'en utilise aucune sans vérifier qu'elle est autorisée. Reste sur le goût, la texture et l'emballage." },
    ],
    related: [{ href: "/questions/comment-vendre-des-produits-alimentaires-en-ligne", label: "Comment vendre des produits alimentaires en ligne ?" }, { href: "/questions/peut-on-creer-une-boutique-shopify-d-epicerie-fine-avec-l-ia", label: "Peut-on créer une boutique Shopify d'épicerie fine avec l'IA ?" }, { href: "/idees-cadeaux/cadeau-pour-collegue", label: "Idée cadeau pour un ou une collègue" }],
    twin: "macho",
  },
  "vortex": {
    story: "Vortex Audio vise ceux qui débutent ou changent de casque sans vouloir dépenser beaucoup. Fond sombre et accent orange vif reprennent les codes du matériel de jeu, et la promesse reste concrète : entendre les pas des adversaires avant qu'ils arrivent, avec un micro clair pour l'équipe.",
    faq: [
      { q: "Comment fixer le prix d'un casque gaming d'entrée de gamme ?", a: "Regarde les prix des casques comparables, ajoute tes coûts (produit, livraison, frais de paiement, publicité) et vérifie qu'il te reste une marge. La boutique exemple affiche 49,90 € (prix fictif), un prix qui reste abordable pour un premier casque." },
      { q: "Faut-il parler des effets lumineux d'un casque gaming ?", a: "Seulement s'ils existent et plaisent à ta cible. Pour un premier casque, le confort, le son et le micro comptent davantage : mets-les en haut de la page et garde les lumières pour la galerie." },
      { q: "Comment prouver la qualité du son en ligne ?", a: "Tu ne peux pas faire écouter, mais tu peux montrer : un extrait du micro enregistré, la liste des plateformes testées, le poids et la taille des coussinets. De vrais avis d'acheteurs complètent ces preuves." },
    ],
    related: [{ href: "/vendre/casque-gaming", label: "Casque gaming : le vendre en ligne" }, { href: "/vendre/support-casque", label: "Support casque : le vendre en ligne" }, { href: "/classements/meilleurs-produits-gaming-a-vendre", label: "Les meilleurs produits gaming et setup à vendre (tier list)" }, { href: "/idees-produits/gaming-setup", label: "Quels produits gaming vendre en ligne ?" }],
    twin: "silencio",
  },
};

// Exemples liés à une page du site (guide, idées de produits, classement, question) : lien retour vers /exemples.
export const examplesFor = (path: string) => SHOWCASE.filter((s) => SHOWCASE_EXTRA[s.slug]?.related.some((r) => r.href === path));
