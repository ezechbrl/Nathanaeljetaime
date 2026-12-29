import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { FaqSection } from "@/components/site/Faq";
import { FinalCta } from "@/components/site/FinalCta";
import { NumberedList } from "@/components/site/NumberedList";
import { PageHero } from "@/components/site/PageHero";
import { PromptBox } from "@/components/site/PromptBox";
import { KeyGuides } from "@/components/site/KeyGuides";
import { crumbLd } from "@/lib/seo/crumbs";
import { DataTable } from "@/components/site/DataTable";

// Page outil pour les recherches « photos produit IA » et « shooting produit IA ».
// La méthode générale (tous outils, version gratuite) reste sur /questions/comment-faire-des-photos-produit-avec-l-ia.
export const metadata: Metadata = {
  title: { absolute: "Photos produit IA : ton shooting produit créé par l'IA · Vigenia" },
  alternates: { canonical: "/creer-photos-produit-ia" },
  description: "Photos produit IA : à partir de la photo de ton fournisseur, l'IA crée packshot, fonds blancs, gros plan et mises en situation pour ta boutique Shopify.",
};

const SHOTS = [
  "Packshot sur fond neutre, à partir de la vraie photo", "Vue de face sur fond blanc", "Vue de dos sur fond blanc",
  "Profil posé dans un vrai décor", "Gros plan sur les matières", "Vue de dessus avec objets de son univers",
  "Plongée sur une surface colorée", "Grande scène large pour l'accueil", "Bannière pour le haut de la boutique",
  "Scènes de vie avec des personnes de ta cible",
];

const FAQ = [
  { q: "C'est quoi, un shooting produit IA ?", a: "C'est une série de photos de ton produit créée par l'IA au lieu d'un photographe : plusieurs angles, plusieurs fonds et plusieurs décors, au même style. Bien fait, il part d'une vraie photo du produit pour que l'objet montré reste le même." },
  { q: "Les photos montrent-elles vraiment mon produit ?", a: "C'est l'objectif : chaque image part de la photo du fournisseur avec la consigne de garder la même forme, les mêmes couleurs et les mêmes détails. L'IA peut quand même se tromper sur un détail ; compare les images à ton échantillon et écarte celles qui ne correspondent pas." },
  { q: "Combien de photos sont créées ?", a: "Plus d'une dizaine par boutique : packshot, fonds blancs, gros plan, mises en situation, bannière et scènes de vie. Tu peux ensuite en créer d'autres en les décrivant dans le studio photo." },
  { q: "Puis-je ajouter mes propres photos ?", a: "Oui. Dans le studio photo, tu importes tes photos (JPG, PNG ou WebP) à côté de celles de l'IA. Une vraie photo de ton échantillon rassure toujours les clients." },
  { q: "Les photos sont-elles prêtes pour Shopify ?", a: "Elles sont créées aux formats utilisés par la boutique (carré pour la galerie, vertical pour les scènes de vie, large pour les bannières) et partent sur Shopify avec ton thème quand tu publies." },
  { q: "Faut-il quand même commander un échantillon ?", a: "Oui. Il sert à vérifier la qualité, à prendre au moins une vraie photo et à comparer les images de l'IA au produit que ton client recevra." },
  { q: "Puis-je utiliser les photos du shooting IA sur mes réseaux sociaux ?", a: "Oui, pour présenter le produit que tu vends. Garde-les fidèles au produit réel et respecte les règles de chaque réseau sur les images créées avec l'IA." },
  { q: "Le shooting produit IA marche-t-il pour un bijou ou un objet en verre ?", a: "Oui, mais ce sont des produits délicats : les reflets et les petits détails peuvent être mal reproduits. Compare chaque image à ton produit et ne garde que celles qui le montrent exactement." },
  { q: "Quelle photo du shooting produit IA mettre en premier ?", a: "En général, celle du produit seul sur un fond neutre, bien centré. C'est elle qui apparaît dans tes collections et qui permet de reconnaître le produit d'un coup d'œil ; les mises en situation viennent juste après." },
  { q: "Quelle différence entre un packshot et une mise en situation ?", a: "Le packshot montre le produit seul et entier, sur un fond neutre : c'est l'image qui permet de le reconnaître dans une liste. La mise en situation le place dans un décor de vie pour faire comprendre son usage et sa taille. Une bonne galerie a besoin des deux." },
  { q: "Peut-on changer le fond d'une photo produit avec l'IA ?", a: "Oui, c'est l'un des usages les plus simples : l'IA garde le produit et remplace le décor. Vérifie ensuite les bords du produit et l'ombre au sol, qui trahissent souvent un fond mal ajusté." },
  { q: "Le shooting produit IA convient-il aux vêtements ?", a: "Oui pour les photos à plat, sur cintre ou en situation, avec une vigilance particulière sur la coupe, la longueur et la matière, qui doivent rester celles du vrai vêtement. Garde au moins une photo réelle du vêtement porté pour montrer son tombé." },
  { q: "Les personnes des scènes de vie sont-elles de vrais clients ?", a: "Non : ce sont des personnes créées par l'IA pour montrer le produit en situation. Ne les présente jamais comme des clients, ne leur prête aucun témoignage et ne les place pas à côté de tes avis : ce serait tromper tes visiteurs." },
  { q: "Peut-on demander une scène de fêtes pour son shooting produit IA ?", a: "Oui : dans le studio de ta boutique, décris par exemple « le produit sur une table avec quelques décorations de Noël discrètes ». Garde le produit au centre de l'image, et retire ces photos de ta galerie une fois les fêtes passées." },
  { q: "Les photos produit créées par l'IA servent-elles aussi pour les publicités ?", a: "Elles peuvent servir de base, à condition de les recadrer dans les formats des réseaux (carré, vertical, plein écran) et de garder le produit fidèle à la réalité. Pour les Stories et les Reels, laisse de la marge en haut et en bas de l'image." },
  { q: "Les photos du shooting produit IA ont-elles toutes le même style ?", a: "Oui, elles partagent une lumière et une ambiance communes pour que ta boutique paraisse cohérente. Tu peux ensuite ajouter tes propres photos en suivant le même fond et le même format." },
  { q: "Faut-il écrire un prompt pour utiliser le shooting produit IA ?", a: "Non. Le shooting part des photos de ton produit et prépare lui-même les scènes. Tu peux toujours retoucher ou remplacer une image qui ne te convient pas." },
];

// Comparatif en tableau : lisible sur téléphone et repris tel quel par Google et les assistants IA.
const COMPARE_TABLE = {"caption": "Photographe, téléphone ou IA : en bref", "head": ["Critère", "Photographe", "Téléphone", "IA"], "rows": [["Avoir le produit", "Indispensable", "Indispensable", "Pas obligatoire : la photo du fournisseur suffit"], ["Budget", "Sur devis", "Gratuit", "Compris quand tu débloques ta boutique Vigenia"], ["Temps", "Rendez-vous et retouches", "Une séance près d'une fenêtre", "Quelques minutes"], ["Fidélité au produit", "Parfaite", "Vraie, avec une bonne lumière", "À vérifier photo par photo"], ["Point fort", "Des images impeccables", "Gratuit et authentique", "Décors et bannières variés"]]};

export default function ProductPhotosAiPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Photos produit IA", "/creer-photos-produit-ia"]])) }} />
      <PageHero eyebrow="Photos produit IA" title={<>Un shooting produit par l&apos;IA, à partir <span className="serif-accent">de la vraie photo</span></>} subtitle="Colle le lien de ton produit : l'IA nettoie la photo du fournisseur, puis crée les fonds blancs, les détails et les mises en situation de ta boutique.">
        <PromptBox />
      </PageHero>

      {/* Réponse directe à la recherche, dès le haut de la page. */}
      <section className="pt-16">
        <Container className="max-w-[760px]">
          <div className="rounded-[20px] border border-accent/25 bg-accent/[0.06] p-6 text-[17px] leading-[1.7] text-fg-muted">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent">En bref</p>
            <p className="mt-2"><strong className="text-fg">Vigenia crée les photos produit de ta boutique avec l&apos;IA</strong>, comme un shooting : la photo du fournisseur est d&apos;abord nettoyée de ses textes et logos, puis l&apos;IA produit un packshot sur fond neutre, des vues sur fond blanc, un gros plan sur les matières, des mises en scène dans de vrais décors, une bannière et des scènes de vie. Plus d&apos;une dizaine de photos au même style, créées avec ta boutique quand tu la débloques ; l&apos;aperçu de la boutique, lui, est gratuit.</p>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading title="Les photos de ton shooting produit IA" subtitle="Des angles, des fonds et des décors différents, toujours le même produit." />
          <div className="mx-auto mt-12 grid max-w-4xl gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {SHOTS.map((x, i) => (
              <Reveal key={x} delay={(i % 3) * 50} className="flex gap-3 border-b border-white/[0.06] py-3 text-[15px]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {x}
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading title="Ton shooting en 4 étapes" />
          <div className="mt-12">
            <NumberedList items={[
              { title: "Colle le lien du produit", text: "La photo du fournisseur sert de référence." },
              { title: "La photo est nettoyée", text: "Textes, prix, logos et filigranes sont retirés." },
              { title: "L'IA fait le shooting", text: "Angles, fonds et décors changent, pas le produit." },
              { title: "Tu ajustes et tu publies", text: "Refais la série, importe tes photos, puis envoie tout sur Shopify." },
            ]} />
          </div>
          <Reveal className="mt-12 text-center"><ButtonLink href="/quiz" size="lg">Créer l&apos;aperçu gratuit</ButtonLink></Reveal>
        </Container>
      </section>

      <section className="py-20">
        <Container className="max-w-[760px] space-y-6 text-[17px] leading-[1.75] text-fg-muted">
          <h2 className="text-2xl tracking-tight text-fg">Shooting produit IA : comment le produit reste le même</h2>
          <p>Le risque d&apos;une photo produit IA, c&apos;est de montrer un objet un peu différent de celui que ton client recevra. Pour l&apos;éviter, Vigenia part de la vraie photo du fournisseur, et chaque mise en scène reçoit la même consigne : même forme, mêmes proportions, mêmes couleurs, mêmes détails ; seuls l&apos;angle et le décor changent. Les logos et les textes du fournisseur sont retirés, et aucune marque n&apos;est ajoutée.</p>
          <p>L&apos;IA reste une IA : il lui arrive de modifier un détail ou de rater une main. Regarde chaque photo à côté de ton échantillon et refais celles qui ne sont pas fidèles avant de publier.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Photos produit IA, photographe ou téléphone ?</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li><strong className="text-fg">Photographe</strong> : des images parfaitement fidèles, mais il faut avoir le produit, un budget et du temps.</li>
            <li><strong className="text-fg">Téléphone</strong> : gratuit et vrai, à condition d&apos;avoir une bonne lumière et un peu de pratique.</li>
            <li><strong className="text-fg">IA</strong> : rapide et varié, sans matériel ; parfait pour les décors et les bannières, à compléter par au moins une vraie photo.</li>
          </ul>
          <DataTable table={COMPARE_TABLE} titleAs="h3" />
          <p>Pour réussir tes photos toi-même, suis <Link href="/blog/photos-produit-telephone-boutique" className="text-accent hover:underline">faire de belles photos produit au téléphone</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Photo produit IA gratuite : ce qui est possible</h2>
          <p>Avec Vigenia, l&apos;aperçu de ta boutique est gratuit et sans carte bancaire ; la série complète de photos est créée quand tu débloques ta boutique. D&apos;autres outils d&apos;image offrent quelques essais gratuits : lis leurs conditions (filigrane, définition, usage commercial) avant de mettre une image en vente. La méthode, quel que soit l&apos;outil, est détaillée dans <Link href="/questions/comment-faire-des-photos-produit-avec-l-ia" className="text-accent hover:underline">créer des photos produit avec l&apos;IA</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Des photos de boutique aux visuels pub</h2>
          <p>Une photo de fiche produit n&apos;est pas une publicité : sur TikTok ou Instagram, il faut des images verticales avec une accroche. « Ma boutique » propose aussi, en option, 5 visuels pub verticaux de ton produit. Pour en créer toi-même, lis <Link href="/questions/comment-creer-des-visuels-publicitaires-avec-l-ia" className="text-accent hover:underline">comment créer des visuels publicitaires avec l&apos;IA</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Shooting produit IA : les photos utiles selon ton produit</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li><strong className="text-fg">Bijou</strong> : un gros plan net sur le métal et la pierre, puis une vue portée pour juger la taille ; c&apos;est cette vue portée qu&apos;il faut surveiller de plus près.</li>
            <li><strong className="text-fg">Cosmétique</strong> : le flacon sur fond neutre, la texture du produit, puis une scène de salle de bain ; vérifie que le texte de l&apos;étiquette n&apos;est pas déformé.</li>
            <li><strong className="text-fg">Déco et maison</strong> : l&apos;objet seul, puis dans une pièce à côté d&apos;objets familiers (livre, tasse, plante) qui donnent l&apos;échelle.</li>
            <li><strong className="text-fg">Vêtement</strong> : à plat ou sur cintre, puis porté ; la coupe et la couleur réelles comptent plus que le décor.</li>
            <li><strong className="text-fg">High-tech</strong> : les ports, les boutons et les accessoires du colis en gros plan, et une vue en main pour la taille.</li>
          </ul>
          <p>Quel que soit le produit, la première image de la galerie le montre seul et en entier ; les décors viennent ensuite.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Les erreurs à éviter avec des photos produit IA</h2>
          <p>La première : une galerie faite uniquement d&apos;images d&apos;IA, sans aucune photo prise sur le vrai produit. Viennent ensuite les ambiances qui changent d&apos;un produit à l&apos;autre (lumière froide ici, chaude là), une mise en scène placée en tête de galerie à la place du produit seul, et des variantes dont l&apos;image ne correspond pas à la couleur choisie par le client. Enfin, donne un texte alternatif à chaque image : il la décrit aux personnes malvoyantes et aide Google à la comprendre.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Avant de publier ton shooting IA : la vérification photo par photo</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>La forme, la couleur et les boutons du produit sont identiques à ceux de l&apos;échantillon</li>
            <li>Aucun texte, logo ou filigrane ne reste visible</li>
            <li>La taille du produit paraît crédible à côté des objets du décor</li>
            <li>Aucune main, aucun objet n&apos;est déformé dans les mises en situation</li>
          </ul>
          <p>Une image qui ne passe pas l&apos;un de ces points se refait ou se retire : mieux vaut cinq photos justes que dix photos dont une trompe le client.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Shooting produit IA : quand refaire tes photos</h2>
          <p>Un shooting n&apos;est pas figé. Prévois de refaire une partie des images dans ces situations :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Le fournisseur change la couleur, l&apos;emballage ou un détail du produit</li>
            <li>Tu ajoutes une nouvelle variante qui n&apos;a pas encore de photo</li>
            <li>Une saison ou une fête approche et un décor adapté peut aider</li>
            <li>Des clients posent souvent la même question qu&apos;une photo pourrait régler, comme la taille ou l&apos;intérieur</li>
            <li>Tu reçois enfin ton échantillon et peux comparer les images avec l&apos;objet réel</li>
          </ul>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Shooting produit IA : les produits qui demandent plus d&apos;attention</h2>
          <p>Certains objets sont plus difficiles à reproduire fidèlement. Pour eux, regarde chaque image de près avant de la garder :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Le verre et les matières transparentes, dont les reflets peuvent changer la forme apparente</li>
            <li>Les surfaces brillantes ou métalliques, qui renvoient parfois un décor incohérent</li>
            <li>Les petits objets pleins de détails, comme les bijoux, où une maille ou une pierre peut disparaître</li>
            <li>Les produits avec un texte ou des chiffres imprimés, que l&apos;image doit montrer sans les déformer</li>
          </ul>
          <p>Si une image trahit le produit, écarte-la et garde une vraie photo de ton échantillon à la place.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Photos produit IA : les nommer et les décrire</h2>
          <p>Avant d&apos;importer tes photos dans Shopify, renomme chaque fichier avec des mots simples, par exemple « gourde-isotherme-bleue-face » plutôt qu&apos;une suite de chiffres. Une fois l&apos;image ajoutée au produit, remplis son texte alternatif : une courte phrase qui décrit ce qu&apos;on voit. Il aide les personnes malvoyantes et permet à Google de comprendre tes images.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Shooting produit IA : dans quel ordre ranger les photos</h2>
          <p>L&apos;ordre de ta galerie compte autant que les photos elles-mêmes. Un ordre simple fonctionne pour la plupart des produits :</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Le produit seul sur fond neutre : c&apos;est l&apos;image reprise dans tes collections et souvent dans les résultats de recherche.</li>
            <li>Une mise en situation qui montre à quoi il sert.</li>
            <li>Un gros plan sur la matière ou un détail de finition.</li>
            <li>Une photo qui donne une idée de la taille, à côté d&apos;un objet connu ou dans la main.</li>
            <li>Le contenu exact du colis, si plusieurs éléments sont livrés.</li>
          </ol>
          <p>Garde le même cadrage pour la première photo de tous tes produits : ta page de collection paraîtra plus soignée.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Photos produit IA : choisir l&apos;ambiance selon ton produit</h2>
          <p>Une lampe de chevet ne se présente pas comme une gourde de sport. Avant de valider ton shooting, demande-toi dans quel décor ton client imagine le produit, puis garde cette ambiance sur toutes les mises en situation :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Maison et déco : lumière chaude, matières naturelles, un intérieur rangé</li>
            <li>Cuisine : plan de travail clair, ingrédients frais, lumière du jour</li>
            <li>Sport et plein air : extérieur, couleurs franches, le produit prêt à servir</li>
            <li>Tech et gaming : fond sombre, reflets maîtrisés, un bureau réaliste</li>
            <li>Beauté : fond doux et uni, gros plans sur la texture, sans retouche trompeuse</li>
          </ul>
          <p>Le fond neutre reste utile pour la photo principale et les places de marché ; l&apos;ambiance sert aux photos suivantes et à la bannière de ta boutique.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Shooting produit IA : une série par couleur de produit</h2>
          <p>Quand ton produit existe en plusieurs couleurs, pars d&apos;une vraie photo de chaque couleur plutôt que de demander à l&apos;IA de recolorer une seule image : la teinte obtenue ressemble souvent à la bonne sans être exacte, et c&apos;est la première chose que le client remarque en ouvrant son colis.</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Une photo de départ par couleur, prise avec la même lumière</li>
            <li>La même mise en scène pour toutes les couleurs, pour comparer d&apos;un coup d&apos;œil</li>
            <li>Chaque photo reliée à sa variante dans Shopify, pour que l&apos;image change quand le client choisit une couleur</li>
            <li>Une vérification côte à côte avec l&apos;échantillon de chaque couleur</li>
          </ul>
          <p>Si le fournisseur ne montre qu&apos;une couleur en photo, demande-lui les autres, ou photographie tes échantillons avant de lancer le shooting.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Photos produit IA : garder une trace de chaque image</h2>
          <p>Range dans un même dossier la photo d&apos;origine du fournisseur, les images créées par l&apos;IA que tu publies et les photos de ton échantillon, avec un nom de fichier clair pour chacune. Ce petit classement sert plus souvent qu&apos;on ne le croit :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Répondre à <Link href="/questions/que-faire-si-un-client-dit-que-le-produit-ne-ressemble-pas-aux-photos" className="text-accent hover:underline">un client qui trouve que le produit reçu ne ressemble pas aux photos</Link>, preuves à l&apos;appui</li>
            <li>Recréer une image dans le même style quand tu ajoutes une couleur ou un nouveau produit</li>
            <li>Remplacer rapidement une photo si le fournisseur modifie le produit</li>
            <li>Retrouver le fichier en haute définition pour une publicité ou un visuel imprimé</li>
          </ul>
          <p>Pour la photo principale, une vraie prise de vue reste une bonne base : <Link href="/questions/comment-faire-une-photo-de-produit-sur-fond-blanc" className="text-accent hover:underline">faire une photo de produit sur fond blanc</Link> demande peu de matériel.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Shooting produit IA : demander une nouvelle scène dans le studio</h2>
          <p>Après la création, la page « Studio et bibliothèque » de ta boutique te laisse demander d&apos;autres images : tu décris la scène, tu choisis le type (mise en scène, packshot ou bannière) et le format (1:1, 4:5 ou 16:9), puis tu lances la génération. Une demande précise donne une image plus juste :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Le support et la matière : « posé sur une table en bois clair », « sur un drap de lin froissé »</li>
            <li>La lumière et le moment : « lumière douce du matin », « éclairage chaud du soir »</li>
            <li>L&apos;univers de ton client : « bureau rangé d&apos;étudiant », « salle de bain aux tons sable »</li>
            <li>Un seul changement à la fois quand tu corriges une image</li>
          </ul>
          <p>Compare ensuite chaque image au vrai produit avant de l&apos;ajouter à ta galerie. Pour le haut de ta page d&apos;accueil, choisis le type bannière et lis <Link href="/questions/comment-creer-la-banniere-de-sa-page-d-accueil-shopify" className="text-accent hover:underline">comment créer la bannière de sa page d&apos;accueil Shopify</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Combien coûtent les photos produit IA ?</h2>
          <p>Les photos sont comprises dans chaque offre Vigenia : « Ma boutique » à 39 € une seule fois, Starter à 29 € par mois ou Pro à 59 € par mois, sans engagement. L&apos;aperçu reste gratuit. Le détail des offres est sur la page <Link href="/tarifs" className="text-accent hover:underline">Tarifs</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Pour aller plus loin</h2>
          <p>Les photos ne sont qu&apos;une partie de la page : le <Link href="/generateur-fiche-produit" className="text-accent hover:underline">générateur de fiche produit</Link> rédige aussi les textes, les lots et la FAQ, et le <Link href="/generateur-boutique-shopify" className="text-accent hover:underline">générateur de boutique Shopify</Link> construit toute la boutique autour. Avant d&apos;utiliser une image trouvée chez ton fournisseur, lis aussi <Link href="/questions/peut-on-utiliser-les-photos-aliexpress-sur-sa-boutique" className="text-accent hover:underline">peut-on utiliser les photos AliExpress sur sa boutique ?</Link></p>
        </Container>
      </section>

      <FaqSection title="Questions fréquentes sur les photos produit IA" items={FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      <Container className="max-w-[860px]"><KeyGuides /></Container>
      <FinalCta />
    </>
  );
}
