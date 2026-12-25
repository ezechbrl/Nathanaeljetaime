# Vigenia sur l'App Store Shopify : ton guide complet (samedi 19 décembre 2026)

Ce guide contient tout ce qu'il te reste à faire, dans l'ordre. Chaque texte en anglais est prêt : tu le copies et tu le
colles. Ne t'inquiète pas si un écran de Shopify ne ressemble pas exactement à ce qui est écrit : envoie-moi une capture
d'écran (Win + Maj + S sur ton PC) et je te dis où cliquer.

> 🔒 Règle de sécurité pour toute la journée : tu te connectes toujours toi-même à Shopify. Ne m'envoie jamais un mot de
> passe, un code reçu par SMS ou par e-mail, ni le « Secret client » de l'app.

---

## 0. Où on en est

**Déjà fait (par toi ou par moi) :**
- L'app Vigenia existe chez Shopify (version vitrio-10). Le 12 déc., tu as testé l'app dans l'admin, l'éditeur,
  « Publier », les sections du thème et un paiement de test : tout marchait. L'icône est en place.
- 18 déc. : j'ai trouvé pourquoi le Dev Dashboard affichait 42 % d'erreurs GraphQL. Chaque nuit, Vigenia demandait à
  Shopify le nombre de visites de la boutique, mais l'app n'a pas le droit de lire ça, donc Shopify refusait. J'ai retiré
  cet appel et le droit `read_reports`, qui ne servait qu'à ça. Les erreurs vont redescendre dans les jours qui viennent.
- 18-19 déc. : la page de l'app dans l'admin n'affiche plus de prix à l'année (comme sur le site).
- Nouvelles images pour la fiche, aux couleurs de Vigenia (les anciennes portaient encore le nom « Vitrio ») : voir partie E.
- Ton compte de test est prêt pour la vidéo (il pourra refaire un aperçu gratuit).

**Ce qu'il reste (c'est le programme de samedi) :**
- ~~A. Envoyer la nouvelle configuration à Shopify~~ ✅ fait le 19 déc. à 10h46 (version vitrio-11, sans `read_reports`)
- B. Remplir le formulaire « données clients protégées » (20 min)
- C. Désinstaller l'app de ta boutique de test (5 min)
- D. Filmer la vidéo de démonstration (1 h)
- E. Prendre 3 captures dans l'admin Shopify (20 min)
- F. Remplir la fiche App Store (45 min)
- G. Me montrer la fiche, puis soumettre (15 min)

---

## 1. Ton planning de samedi

| Heure | Ce que tu fais | Durée |
|---|---|---|
| 10h00 | Tu allumes ton PC, tu ouvres Chrome et tu te connectes à partners.shopify.com (et au Dev Dashboard). | 10 min |
| 10h10 | **A.** Tu m'écris « go deploy ». Je lance l'envoi, tu ouvres le lien que je te donne et tu te connectes toi-même. | 10 min |
| 10h20 | **B.** Formulaire « Protected customer data » (réponses en anglais, partie B). | 20 min |
| 10h40 | **C.** Tu désinstalles Vigenia de vitrio-test, puis tu me préviens. | 5 min |
| 10h45 | **D.** Une répétition sans filmer, puis le vrai enregistrement de la vidéo. | 1 h |
| 11h45 | Pause déjeuner 🍽️ | |
| 13h30 | **D (suite).** Tu coupes les attentes dans Clipchamp, tu mets la vidéo sur YouTube en « Non répertoriée », tu ajoutes les sous-titres. | 45 min |
| 14h15 | **E.** 3 captures dans l'admin Shopify, tu me les envoies ici. Je les mets au bon format. | 20 min |
| 14h35 | **F.** Tu remplis la fiche (tous les textes sont dans la partie F). | 45 min |
| 15h20 | **G.** Tu m'envoies des captures de la fiche remplie, je relis, puis tu cliques sur « Soumettre ». | 15 min |
| 15h35 | Pause ☕ | |
| 16h00 | Le reste (partie H) : décisions en attente, Bing, un annuaire, une vidéo TikTok. | 1 h |

Si une étape bloque, ne reste pas coincé : envoie-moi une capture et passe à l'étape suivante si possible.

---

## A. Envoyer la nouvelle configuration à Shopify (avec moi, 10 min)

**Pourquoi :** Shopify garde encore l'ancienne liste de droits de l'app (avec `read_reports`). Il faut lui envoyer la
nouvelle version, sinon les vérificateurs verront un droit qui ne sert à rien.

**Comment :**
1. Tu m'écris « go deploy ».
2. Je lance la commande d'envoi depuis mon ordinateur. Elle affiche un lien d'activation et un code de quelques lettres.
   Je te donne le lien et le code.
3. Tu ouvres le lien, tu te connectes **toi-même** à ton compte Shopify, et tu vérifies que le code affiché chez Shopify
   est le même que celui que je t'ai donné. Puis tu valides.
4. Je te confirme quand la nouvelle version est publiée chez Shopify.

Tu n'as rien à installer. Tu ne m'envoies aucun code : c'est toi qui le compares à l'écran.

---

## B. Données clients protégées (20 min)

**Pourquoi :** Vigenia lit les commandes de la boutique (seulement la date et le montant) pour afficher au marchand le
nombre de commandes et le chiffre d'affaires par jour. Les commandes sont des « données clients protégées » de niveau 1.
Pour une app publique, Shopify vérifie cette demande pendant la revue. Si on ne la remplit pas, l'app peut être refusée.

**Où :** Dev Dashboard (dev.shopify.com) → ton app **Vigenia** → **Settings** (Paramètres) → **Access requests**
(Demandes d'accès) → **Protected customer data** (Données clients protégées) → **Manage** (Gérer).

**Quoi choisir :**
- Coche **Customer data** (le niveau 1).
- **Ne coche aucun champ** de niveau 2 : ni Name, ni Email, ni Phone, ni Address. Vigenia n'en a pas besoin.

**Raison à coller (si on te demande pourquoi) :**

```
Vigenia reads only the creation date and the total price of orders. It does not read customer names, emails, phone numbers or addresses. We use this to show the merchant a daily count of orders and daily revenue in their Vigenia dashboard.
```

Si on te demande de choisir une catégorie de raison, prends **Analytics** (et **App functionality** si elle existe).

**Questions sur la protection des données :** Shopify pose une liste de questions (données minimales, information des
marchands, durée de conservation, chiffrement…). Pour Vigenia, la réponse vraie est **Yes** à chacune. Si une question ne
s'applique pas à nous (par exemple la vente de données ou des décisions automatiques), choisis **Not applicable** si ce
choix existe, sinon **Yes**. Si on te demande des détails, voici les réponses, toutes vraies :

```
Data minimization: we only read the order creation date and total price. No customer personal data is read or stored.
Transparency: merchants are informed in our privacy policy: https://vigenia.com/legal/confidentialite
Purpose limitation: the data is only used to show daily orders and revenue to the merchant. We never sell or share it.
Retention: daily totals are kept while the store is connected and deleted after uninstall (shop/redact webhook).
Security: data is encrypted in transit (HTTPS) and at rest (Supabase). Shopify access tokens are encrypted.
```

Puis enregistre. Si tu ne trouves pas cette page, envoie-moi une capture de ce que tu vois dans Settings.

---

## C. Désinstaller l'app de ta boutique de test (5 min, avant la vidéo)

**Pourquoi :** ton compte de test a un abonnement Pro de test. Si tu le gardes, la vidéo ne peut pas montrer
l'installation ni le paiement. En désinstallant, l'abonnement de test s'arrête tout seul et le compte redevient gratuit.

1. Ouvre l'admin de **vitrio-test.myshopify.com** → **Applications** (Apps).
2. Sur la ligne **Vigenia** : les trois petits points → **Désinstaller**.
3. Écris-moi « désinstallé » : je vérifie que le compte est bien revenu sans abonnement.

Tes boutiques déjà publiées restent dans ton compte. Elles réapparaîtront quand tu réinstalleras l'app.

---

## D. La vidéo de démonstration (≈ 2 min 30)

Shopify demande une vidéo qui montre l'installation et les fonctions principales, **en anglais ou avec des sous-titres
en anglais**. Tu n'as pas besoin de parler : une vidéo sans voix avec les sous-titres que j'ai écrits suffit.

**Outil :** Clipchamp (déjà dans Windows 11, cherche « Clipchamp » dans le menu Démarrer) → « Enregistrer » → « Écran ».
Autre possibilité : la Xbox Game Bar (Win + Alt + R pour démarrer et arrêter).

**Avant de filmer :**
- Ferme les onglets et notifications inutiles (Discord, mails…). Rien de personnel ne doit apparaître à l'écran.
- Mets Chrome en plein écran, zoom à 100 %.
- **Thème de vitrio-test : publie un thème Shopify gratuit (Horizon)** avant de filmer. Admin → Boutique en ligne → Thèmes → Ajouter un thème → Horizon → Publier. Sinon les boutons Étape 1-2-3 ouvrent l'ancien thème « vitrio-de-lie » (la boutique CarPlay) et « Enregistrer » reste grisé à l'étape 1.
- Prépare la description du produit dans le bloc-notes, pour la coller vite. Par exemple :
  « Gourde isotherme en inox qui garde l'eau froide 24 h, pour le sport et le bureau ».

**Plan par plan** (les temps sont ceux du fichier de sous-titres, voir plus bas) :

| Temps | Ce que tu montres à l'écran |
|---|---|
| 0:00 | Le Dev Dashboard ou l'admin de vitrio-test, juste avant l'installation. |
| 0:06 | Tu installes Vigenia sur vitrio-test (Dev Dashboard → ton app → tester sur une boutique de développement), puis l'écran d'autorisation → **Installer**. |
| 0:14 | La page Vigenia s'ouvre **dans** l'admin Shopify. |
| 0:22 | Tu cliques sur **Créer une boutique** : l'éditeur Vigenia s'ouvre dans un nouvel onglet. |
| 0:32 | Tu colles la description, tu cliques sur **Générer**. |
| 0:42 | L'aperçu gratuit se crée (tu couperas l'attente au montage) et s'affiche. |
| 0:54 | Retour dans l'admin Shopify, page Vigenia (actualise-la) : sur la boutique, **Débloquer · 39 €**. |
| 1:04 | La page de paiement Shopify (c'est un paiement de test, rien n'est débité) → **Approuver**. |
| 1:12 | La boutique complète se crée (coupe l'attente), tu montres le résultat dans l'éditeur. |
| 1:24 | Dans l'éditeur, tu demandes un changement à l'IA (ex. « Rends le titre plus court ») et tu montres le résultat. |
| 1:34 | Dans l'admin : **Publier dans ma boutique**, puis le produit qui apparaît dans Produits. |
| 1:44 | **Étape 1 Couleurs Vigenia** → l'éditeur de thème s'ouvre → **Enregistrer**. |
| 1:56 | **Étape 2 Page d'accueil** et **Étape 3 Fiche produit** → **Enregistrer** à chaque fois. |
| 2:06 | Tu ouvres la boutique en ligne (bouton « œil » de l'éditeur de thème) et tu montres l'accueil et la fiche produit. |
| 2:16 | Fin. |

**Ce qu'il ne faut pas montrer :** de faux chiffres de ventes, un mot de passe, ton adresse e-mail en gros plan.

**Après l'enregistrement :**
1. Dans Clipchamp, coupe les moments d'attente (génération) pour que la vidéo dure environ 2 min 30.
2. Exporte en 1080p.
3. YouTube → **Créer** → **Importer une vidéo**. Titre : `Vigenia – app review screencast`. Visibilité :
   **Non répertoriée** (seules les personnes qui ont le lien la voient ; pas « Privée », sinon Shopify ne pourra pas la voir).
4. YouTube Studio → **Sous-titres** → **Ajouter une langue : Anglais** → **Ajouter** → **Importer un fichier** →
   **Avec minutage** → choisis `video-app-shopify.srt` (tu le télécharges ici :
   https://vigenia.com/brand/listing/video-app-shopify.srt). Si un sous-titre arrive trop tôt ou trop tard, tu peux le
   faire glisser dans YouTube Studio, ou me donner les bons temps et je corrige le fichier.
5. Copie le lien de la vidéo : tu en auras besoin dans la fiche (partie F).

---

## E. Les images de la fiche

Shopify veut : 1600 × 900 pixels, 3 à 6 captures, au moins une qui montre l'app elle-même. Pas de prix, pas d'avis,
pas de promesse de résultat, pas de logo Shopify, pas de fenêtre de navigateur, et chaque image doit être différente.

**Déjà prêtes (à télécharger puis à envoyer dans le formulaire) :**
- Image principale : https://vigenia.com/brand/listing/vigenia-image-principale.png
  (texte alternatif : `Vigenia: describe your product and get a complete store with AI product photos.`)
- Capture 1 : https://vigenia.com/brand/listing/vigenia-capture-1-brief.png
  (texte alternatif : `Vigenia home screen: paste a supplier link or describe your product, then click Generate.`)
- Capture 2 : https://vigenia.com/brand/listing/vigenia-capture-2-boutique-creee.png
  (texte alternatif : `Home page of a store generated by Vigenia, with AI product photo and sales copy.`)
- Capture 3 : https://vigenia.com/brand/listing/vigenia-capture-3-app-shopify.png
  (texte alternatif : `Vigenia inside the Shopify admin: create a store with AI and find all your stores.`)
- Capture 4 : https://vigenia.com/brand/listing/vigenia-capture-4-sections-theme.png
  (texte alternatif : `Three steps to add the Vigenia sections to your Shopify theme.`)

⚠️ N'utilise pas les anciens fichiers `image-principale.png` et `capture-…` : ils portent encore l'ancien nom « Vitrio ».

**À prendre toi-même (après la vidéo, sur vitrio-test) :** appuie sur **Win + Maj + S**, mode « Rectangle »,
et sélectionne seulement la zone de la page (sans la barre d'adresse de Chrome ni la barre des tâches de Windows).
1. La page Vigenia dans l'admin Shopify (avec la liste « Mes boutiques »).
2. La carte « Ajouter les sections Vigenia à ton thème » (les Étapes 1-2-3).
3. L'éditeur de thème Shopify avec la section « Accueil Vigenia » ou « Fiche produit Vigenia » ajoutée.

Envoie-les-moi ici (tu peux joindre les images au message). Je les mets en 1600 × 900, je cache les prix s'il y en a, et
je te donne les liens à télécharger, avec leurs textes alternatifs.

---

## F. La fiche App Store (tout est prêt à copier)

**Où :** Dev Dashboard (ou Partners) → Vigenia → **Distribution** → **Shopify App Store** → **Fiche** (App listing).
Langue de la fiche : **English** (la fiche principale doit être en anglais).

**App name (nom de l'app)**
```
Vigenia
```

**App icon (icône) :** déjà en place. Si on te la redemande : https://vigenia.com/brand/vigenia-app-icon-1200.png

**App card subtitle / App introduction (accroche, 100 caractères max)**
```
Turn a product description or supplier link into a ready-to-edit store, with AI copy and photos.
```

**App details (description, 500 caractères max)**
```
Vigenia builds a complete one-product store from a short description or a supplier link. The AI creates the brand, the home page, the product page, the FAQ and the About page, writes the sales copy and generates product photos. Review everything in the Vigenia editor and change any part by chatting with the AI. Publish the product and its pages to your store in one click, then add Vigenia sections to your current theme from the theme editor. Start with a free preview, then choose a plan.
```

**Features (points forts, 80 caractères max chacun ; mets-en 3 à 5)**
```
Complete store from a product description or a supplier link
```
```
AI-written product page, home page, FAQ and About page
```
```
AI product photos in your brand style
```
```
Edit any part of your store by chatting with the AI
```
```
One-click publish, plus Vigenia sections for your current theme
```

**Feature media (média principal) :** l'image principale (partie E). Si on te propose aussi une vidéo promotionnelle,
laisse vide : la vidéo de la partie D sert pour les vérificateurs (champ « screencast », plus bas).

**Screenshots (captures) :** les 2 captures prêtes + tes 3 captures, avec leurs textes alternatifs.

**Languages (langues de l'app) :** **French** seulement (l'interface de l'app est en français ; c'est une règle
de Shopify de ne cocher que les langues de l'interface).

**Category (catégorie) :** choisis **Store design**, puis la sous-catégorie qui parle de création de pages ou de boutique
(par exemple « Page builder »). Si tu hésites, envoie-moi une capture de la liste.

**Sales channel requirements :** coche **Merchant must have online store** (les sections Vigenia s'ajoutent au thème de
la boutique en ligne).

**Pricing (prix)**
- Si le formulaire te fait choisir entre « Shopify App Pricing » (ou « Managed pricing ») et « Manual pricing », choisis
  **Manual pricing** : Vigenia crée elle-même ses paiements avec l'API de facturation de Shopify.
- Méthode : **Recurring charge** (abonnement), avec un plan gratuit. Shopify affiche alors « Free plan available ».
- Si le formulaire demande des **euros**, mets les prix en euros. S'il demande des **dollars**, mets les prix en dollars :
  ce sont les montants que l'app facture vraiment aux boutiques qui ne paient pas Shopify en euros.

| Plan | Euros | Dollars | Ce qui est inclus (à copier en anglais) |
|---|---|---|---|
| Free preview | 0 | 0 | `Free preview of your AI-generated store` |
| Starter | 29 € / mois | 32 $ / mois | `1 connected store, unlimited store creations` · `100 AI photos per month` · `150 AI editor messages per month` |
| Pro | 59 € / mois | 65 $ / mois | `3 connected stores` · `300 AI photos per month` · `400 AI editor messages per month` · `Priority support` |

Les paiements uniques vont dans **Additional charges** (frais supplémentaires). Texte à coller (version euros) :
```
One-time options, billed by Shopify: "Ma boutique" unlocks one complete store with 7 days of edits (39 €, optional 5 ad visuals for 9 €, 7 more days of edits for 15 €). "Lifetime" is a single payment of 150 €: all Starter features for 3 months, then 1 store, 30 photos and 50 AI messages per month.
```
Version dollars (seulement si le formulaire est en dollars) :
```
One-time options, billed by Shopify: "Ma boutique" unlocks one complete store with 7 days of edits ($43, optional 5 ad visuals for $10, 7 more days of edits for $17). "Lifetime" is a single payment of $165: all Starter features for 3 months, then 1 store, 30 photos and 50 AI messages per month.
```
Pas d'essai gratuit à ajouter (l'aperçu gratuit le remplace). Pas de prix à l'année.

**Support**
- E-mail de support : `contact@vigenia.com`
- Page de contact : `https://vigenia.com/contact`
- Politique de confidentialité : `https://vigenia.com/legal/confidentialite`
- Site : `https://vigenia.com`
- Page des prix : `https://vigenia.com/tarifs`

**Screencast / Demo video (pour les vérificateurs) :** le lien YouTube non répertorié de la partie D.

**Testing instructions (instructions de test pour Shopify)**
```
No login needed: installing the app creates the Vigenia account automatically, without 2FA.
The app interface is in French. Button names are given below in French, with their English meaning.

1. Install the app. The Vigenia page opens inside the Shopify admin.
2. Click "Créer une boutique" (Create a store). The Vigenia editor opens in a new tab, already signed in.
3. Type a short product description, for example "Gourde isotherme en inox pour le sport" (insulated steel water bottle), then click "Générer" (Generate). The free preview takes a couple of minutes.
4. Go back to the Vigenia page in the Shopify admin and reload it. On the store, click "Débloquer" (Unlock) and approve the test charge (Shopify Billing API). You can also subscribe from the "Formules" (Plans) card with "Choisir" (Choose).
5. When the full store is ready, click "Publier dans ma boutique" (Publish to my store). The product and its pages are created in the store.
6. In "Ajouter les sections Vigenia à ton thème" (Add Vigenia sections to your theme), click "Étape 1 Couleurs Vigenia" (brand colors), then "Étape 2 Page d'accueil" (home page) and "Étape 3 Fiche produit" (product page). Each opens the theme editor with the block added. Click Save.
7. "Modifier" (Edit) opens the store in the Vigenia editor, where you can ask the AI for changes.

Uninstalling the app cancels the subscription.
```

---

## G. Me montrer, puis soumettre (15 min)

1. Avant de soumettre, envoie-moi des captures de la fiche remplie (toutes les parties). Je relis tout : fautes, prix,
   règles de Shopify.
2. Puis : **Distribution** → **Soumettre pour vérification** (Submit for review).
3. S'il y a un champ « Notes for the reviewer » (message pour l'équipe), colle :

```
Thank you for reviewing Vigenia again. Since the last review:
- Merchants who install from the App Store no longer download a theme (requirement 1.1.3). They add Vigenia theme app extension blocks from the theme editor instead.
- We removed the unused read_reports scope and the related API calls.
- We requested level 1 protected customer data access: the app only reads the order date and total price, to show daily orders and revenue to the merchant.
- The app is embedded with App Bridge and uses session tokens. All charges go through the Shopify Billing API.
- The screencast has English subtitles. The app interface is in French; the testing instructions translate every button.
```

**Après la soumission :** Shopify répond en général en quelques jours à quelques semaines, par e-mail. S'ils demandent
des corrections, ne t'inquiète pas, c'est normal : transfère-moi le contenu (copie le texte ici) et je corrige le code.

---

## H. L'après-midi : le reste de ce que tu peux faire

1. **Les décisions que tu me dois** (réponds juste oui ou non à chacune) :
   - Relancer par e-mail les 110 personnes qui ont fait un aperçu sans payer (je prépare le brouillon, tu le relis).
   - Mettre un peu plus de budget sur l'aperçu gratuit (photos de meilleure qualité, environ 15 centimes par aperçu).
   - N'afficher que les avis de 4 étoiles et plus sur les boutiques créées.
   - Traduire les sections du thème en polonais, suédois, danois, tchèque et roumain (aujourd'hui elles s'affichent en anglais).
2. **Bing Webmaster Tools** (10 min) : bing.com/webmasters → connexion → **Importer depuis Google Search Console**.
   Ça aide vigenia.com à apparaître dans Bing et dans les assistants IA qui s'appuient sur Bing.
3. **Un ou deux annuaires** (20 min) : suis l'ordre et les textes de `docs/backlinks.md`.
4. **Une vidéo TikTok** (20 min) : filme l'écran pendant qu'une boutique se crée (comme dans la vidéo de la partie D, en
   plus court et en français). Pas de promesse de revenus.

---

## Ce que tu ne dois jamais faire

- M'envoyer un mot de passe, un code de connexion, une clé, le « Secret client » de l'app ou tes papiers.
- Mettre de faux avis, de faux chiffres ou de fausses notifications dans la fiche, la vidéo ou les captures.
- Soumettre sans m'avoir montré la fiche.
