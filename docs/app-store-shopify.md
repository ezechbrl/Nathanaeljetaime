# Vigenia sur l'App Store Shopify : ce qu'il te reste à faire

## Où on en est (18 déc. 2026)

Fait : app envoyée chez Shopify (version vitrio-10), page de l'app dans l'admin, éditeur, « Publier », sections du thème
et paiement de test vérifiés le 12 déc., icône de l'app ajoutée.

Les 42 % d'erreurs GraphQL du Dev Dashboard venaient de Vigenia : chaque nuit, le calcul des statistiques demandait
les visites à Shopify (ShopifyQL), ce que l'app n'a pas le droit de lire. Corrigé le 18 déc. : l'appel est retiré, ainsi que
le droit `read_reports` qui ne servait qu'à ça. Le taux d'erreurs va redescendre dans les jours qui viennent.

Il reste, dans l'ordre :
1. Renvoyer la configuration à Shopify (étape 1 ci-dessous) pour retirer `read_reports`.
2. Données clients protégées : l'app lit les commandes (`read_orders`) pour les statistiques. Dans les réglages de l'app
   (Dev Dashboard), remplis la partie « Données clients protégées » (Protected customer data) pour les commandes, niveau 1,
   sans nom ni adresse. Sans ça, les statistiques de commandes ne marcheront pas chez les vrais marchands.
3. La vidéo en anglais (étape 4). Préviens Claude avant de filmer : il remet ton compte de test sans abonnement.
4. La fiche (étape 5) avec 3 captures de l'app.
5. La soumission (étape 6), après avoir montré la vidéo et la fiche à Claude.

Le code est prêt et en ligne. Ces étapes ne peuvent être faites que par toi (connexion à ton compte Shopify Partner).

## 1. Envoyer la nouvelle version de l'app à Shopify (10 min, sur ordinateur)

1. Ouvre un terminal dans le dossier du projet (après `git pull`).
2. Tape : `npx @shopify/cli app deploy`
3. Connecte-toi quand c'est demandé, choisis l'app **Vigenia**, puis confirme (« Yes, release this new version »).
   Cela envoie : l'app intégrée à l'admin (vigenia.com/shopify), les sections Vigenia (blocs de thème) et les webhooks.

## 2. Tester sur ta boutique de développement (15 min)

1. Dans le tableau de bord Shopify Partner → Apps → Vigenia → « Tester sur une boutique de développement ».
2. Installe l'app : la page Vigenia doit s'ouvrir **dans** l'admin Shopify.
3. Vérifie : « Ouvrir l'éditeur Vigenia » ouvre ton espace connecté ; « Publier dans ma boutique » marche ;
   « Activer les couleurs Vigenia » puis « Page d'accueil » ajoutent bien les sections dans l'éditeur de thème.
4. Teste un paiement : sur une boutique de développement, Shopify fait un **paiement de test** (rien n'est débité).

Si quelque chose ne marche pas : dis-moi ce que tu vois (capture d'écran), je corrige.

## 3. Compte de test pour l'équipe Shopify (règle 4.5.5)

Shopify veut pouvoir tester sans code de vérification (pas de 2FA). Les installations depuis l'App Store créent
le compte Vigenia toutes seules, donc normalement **aucun identifiant n'est nécessaire**. Dans le formulaire, écris :
« No login needed: the app creates the Vigenia account automatically on install. »

## 4. Vidéo de démonstration (règle 4.5.3) : en anglais ou sous-titrée en anglais, 2-3 min

Script (à lire ou en sous-titres) :
1. "I install Vigenia from the Shopify App Store. The app opens inside the Shopify admin."
2. "I click 'Create a store', describe my product or paste a supplier link."
3. "Vigenia writes the product page, the texts and creates the photos. I review them in the editor."
4. "I click 'Publish to my store': the product and pages are created in Shopify."
5. "I click 'Enable Vigenia colors', then 'Home page' and 'Product page': the Vigenia sections are added to my theme. I save."
6. "To unlock or subscribe, I pay through Shopify billing."
Pas de faux chiffres de ventes dans la vidéo.

## 5. Fiche App Store (à copier dans le tableau de bord → Distribution → Fiche)

**Nom :** Vigenia (le même nom que dans l'app)

**Accroche (EN, ≤ 100 caractères) :** Create a complete product store with AI: product page, texts, photos and theme sections.

**Accroche (FR) :** Crée ta boutique produit avec l'IA : fiche produit, textes, photos et sections de thème.

**Description (EN) :**
Vigenia builds a one-product store for you. Describe your product or paste a supplier link: the AI writes the
product page, the home page, the FAQ and the About page, and creates product photos. Publish to your store in one
click, then add the Vigenia sections (home, product highlights, customer reviews, announcement bar) to your
current theme from the theme editor. Free preview before you pay.

**Points clés (EN) :**
- AI product page, texts and photos from a description or a supplier link
- One-click publish to your Shopify store
- Vigenia sections for your theme: home, product page, reviews, announcement bar

**Mots-clés à viser :** AI store builder, product page generator, dropshipping store, one product store, AI product description.

**Prix (à recopier dans la fiche, ce sont les prix de l'app) :** aperçu gratuit ; Ma boutique 39 € une fois ;
Starter 29 €/mois ; Pro 59 €/mois ; À vie 150 € une fois.

## 6. Renvoyer l'app en vérification

Tableau de bord Partner → Apps → Vigenia → Distribution → « Soumettre ». Dans le message pour l'équipe :
"We removed the theme download for merchants who install from the App Store (rule 1.1.3): they now get theme app
extension blocks instead. We also removed the unused read_reports scope. The app is now embedded with App Bridge and uses session tokens. Billing goes through
the Shopify Billing API. The screencast is in English."

⚠️ Ne soumets pas avant d'avoir fait l'étape 2 et de m'avoir montré le résultat.
