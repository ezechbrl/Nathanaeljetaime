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

// Page outil pour les recherches « générateur de fiche produit » et « générateur fiche produit IA ».
// La méthode pour écrire soi-même reste sur /blog/fiche-produit-qui-convertit et /questions/comment-ecrire-une-fiche-produit-avec-l-ia.
export const metadata: Metadata = {
  title: { absolute: "Générateur de fiche produit IA : ta page produit Shopify · Vigenia" },
  alternates: { canonical: "/generateur-fiche-produit" },
  description: "Générateur de fiche produit IA : colle le lien de ton produit, l'IA rédige titre, description, points forts, lots, FAQ et photos pour Shopify. Aperçu gratuit.",
};

const OUTPUT = [
  "Un titre commercial clair", "Une accroche sous le titre", "Une description courte et ses puces", "3 points forts sous les photos",
  "Des onglets : matières, utilisation, livraison", "Des offres par lot (1, 2 ou 3)", "Une garantie en une phrase, à valider", "Une FAQ sur ton produit",
  "Photos studio et mises en situation", "Avis réels d'acheteurs, si le lien en a", "Le titre et la description pour Google", "Un prix de départ, à vérifier",
];

const FAQ = [
  { q: "C'est quoi, un générateur de fiche produit ?", a: "Un outil qui rédige et assemble la page d'un produit à partir de ses informations : titre, description, points forts, détails, FAQ et parfois les visuels. Tu pars d'une fiche complète au lieu d'une page vide, puis tu la relis." },
  { q: "Le générateur de fiche produit est-il gratuit ?", a: "L'aperçu l'est, sans carte bancaire. L'installation sur Shopify demande une offre Vigenia, à partir de 39 € une seule fois. Pour un simple texte de description, notre outil gratuit suffit." },
  { q: "Peut-on générer une fiche produit sans créer toute une boutique ?", a: "Avec Vigenia, la fiche est créée en même temps que la boutique autour du produit. Si tu as déjà une boutique Shopify et qu'il te manque seulement les textes, utilise nos générateurs gratuits de description et de FAQ, puis colle le résultat dans ton produit." },
  { q: "Quels liens produit fonctionnent ?", a: "Le lien de la page d'un produit sur AliExpress, Amazon ou un autre site marchand. L'IA lit la page pour comprendre le produit ; si le lien ne passe pas, tu peux décrire le produit en quelques lignes." },
  { q: "La fiche générée est-elle pensée pour Google ?", a: "Le générateur écrit un titre et une description pour les résultats de recherche, et des textes propres à ton produit plutôt que la description du fournisseur. Le classement dépend ensuite de nombreux autres facteurs, que personne ne contrôle." },
  { q: "Puis-je modifier la fiche après l'installation ?", a: "Oui, entièrement : elle devient un produit normal de ton administration Shopify. Tu peux aussi demander des retouches en une phrase avant l'installation." },
  { q: "Combien de temps faut-il pour générer une fiche produit ?", a: "La fiche est prête en 1 à 3 minutes, en même temps que le reste de la boutique. Prévois ensuite le temps de la relire : vérifier les chiffres, les délais et chaque caractéristique avant de l'installer sur Shopify." },
  { q: "Le générateur de fiche produit écrit-il en français ?", a: "Oui, la fiche est rédigée en français, avec un ton adapté au produit. Une fois installée, tu peux reformuler une phrase avec l'éditeur IA de Vigenia ou la modifier toi-même dans Shopify." },
  { q: "Que faire si le générateur de fiche produit IA se trompe sur une caractéristique ?", a: "Corrige-la avant de publier, en demandant la modification à l'éditeur IA ou directement dans ton administration Shopify. Compare toujours les mesures, la matière et le contenu du colis avec ton échantillon : c'est lui qui fait foi, pas le texte généré." },
  { q: "Le générateur de fiche produit IA remplace-t-il l'échantillon ?", a: "Non. Il écrit à partir des informations du fournisseur et de ce que tu lui donnes. Seul l'échantillon te permet de confirmer la taille, la matière et la qualité réelles avant de vendre." },
  { q: "Le générateur ajoute-t-il des avis ?", a: "Seulement des avis réels : ceux des acheteurs du produit chez le fournisseur, quand le lien en contient, traduits et présentés comme tels. Aucun avis n'est inventé." },
  { q: "Faut-il un compte Shopify pour essayer le générateur de fiche produit ?", a: "Non : l'aperçu de la fiche et de la boutique est gratuit, sans carte bancaire et sans compte Shopify. Ton compte Shopify ne sert qu'au moment d'installer la boutique." },
  { q: "Peut-on utiliser le générateur de fiche produit IA depuis son téléphone ?", a: "Oui : tu colles le lien de ton produit depuis le navigateur de ton téléphone et tu relis l'aperçu au même endroit. Pour comparer une fiche longue avec la page du fournisseur, un écran plus grand reste plus confortable." },
  { q: "Le générateur de fiche produit IA écrit-il le texte alternatif des photos ?", a: "Oui, une base : chaque photo du produit part sur Shopify avec un texte alternatif qui reprend le nom du produit, en précisant « détail » ou « en situation » selon l'image. Tu peux ensuite le compléter photo par photo depuis ton administration Shopify." },
  { q: "Le générateur de fiche produit ajoute-t-il un code-barres ?", a: "Non : un code-barres officiel ne s'invente pas. Si ton produit en possède un, saisis-le toi-même dans Shopify, sur la bonne variante ; sinon, laisse simplement le champ vide." },
  { q: "Faut-il relire les promesses d'une fiche produit générée ?", a: "Oui : vérifie qu'elle ne promet rien que tu ne puisses prouver, comme un effet sur la santé ou une mention écologique vague. Tu restes responsable de ce qui est publié sur ta boutique." },
  { q: "Le générateur de fiche produit met-il en avant les bénéfices ?", a: "Oui, il part des caractéristiques du produit pour écrire ce qu'elles apportent au client. Relis chaque bénéfice : il doit rester vrai pour ton produit et ton fournisseur." },
  { q: "Le générateur de fiche produit IA convient-il aux vêtements ?", a: "Il prépare la description et la structure, mais ajoute toi-même le tableau des tailles en centimètres, la composition exacte de l'étiquette et la taille portée par le mannequin." },
];

// Comparatif en tableau : lisible sur téléphone et repris tel quel par Google et les assistants IA.
const COMPARE_TABLE = {"caption": "Fiche à la main ou générée : ce qui change", "head": ["Élément", "À la main", "Avec le générateur"], "rows": [["Titre et description", "À écrire", "Rédigés pour ton produit"], ["Points forts et FAQ", "À imaginer", "Proposés, à vérifier"], ["Offres par lot", "À calculer et à présenter", "Préparées"], ["Photos", "À faire ou à retoucher", "Créées à partir de la vraie photo"], ["Vérification des faits", "Toi", "Toi aussi : mesures, matières, délais"]]};

export default function ProductPageGeneratorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Générateur de fiche produit", "/generateur-fiche-produit"]])) }} />
      <PageHero eyebrow="Générateur de fiche produit" title={<>Le générateur de fiche produit IA qui part <span className="serif-accent">de ton lien produit</span></>} subtitle="Colle le lien de ton produit : l'IA rédige la fiche complète, avec photos, lots et FAQ, et l'installe sur Shopify avec ta boutique.">
        <PromptBox />
      </PageHero>

      {/* Réponse directe à la recherche, dès le haut de la page. */}
      <section className="pt-16">
        <Container className="max-w-[760px]">
          <div className="rounded-[20px] border border-accent/25 bg-accent/[0.06] p-6 text-[17px] leading-[1.7] text-fg-muted">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent">En bref</p>
            <p className="mt-2"><strong className="text-fg">Vigenia est un générateur de fiche produit par IA pour Shopify</strong> : à partir du lien de ton produit (AliExpress, Amazon ou un autre site) ou de deux lignes de description, il rédige le titre, la description, les points forts, les onglets de détails, les offres par lot et la FAQ, et prépare les photos. La fiche est générée avec la boutique complète autour du produit : tu la vois gratuitement dans l&apos;aperçu, tu la relis, puis tu l&apos;installes sur ton compte Shopify.</p>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading title="Ce que le générateur écrit sur ta fiche produit" subtitle="Une page produit entière, pas seulement un paragraphe de description." />
          <div className="mx-auto mt-12 grid max-w-4xl gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {OUTPUT.map((x, i) => (
              <Reveal key={x} delay={(i % 3) * 50} className="flex gap-3 border-b border-white/[0.06] py-3 text-[15px]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {x}
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading title="Ta fiche produit en 4 étapes" />
          <div className="mt-12">
            <NumberedList items={[
              { title: "Colle le lien du produit", text: "Ou décris-le en deux lignes si tu n'as pas de lien." },
              { title: "L'IA rédige la fiche", text: "Textes, lots, FAQ et photos, en 1 à 3 minutes, avec la boutique." },
              { title: "Tu relis et corriges", text: "Chiffres, délais, promesses : demande tes retouches en une phrase." },
              { title: "Tu l'installes sur Shopify", text: "La fiche devient un produit modifiable de ton administration." },
            ]} />
          </div>
          <Reveal className="mt-12 text-center"><ButtonLink href="/quiz" size="lg">Générer ma fiche gratuitement</ButtonLink></Reveal>
        </Container>
      </section>

      <section className="py-20">
        <Container className="max-w-[760px] space-y-6 text-[17px] leading-[1.75] text-fg-muted">
          <h2 className="text-2xl tracking-tight text-fg">Générateur de fiche produit IA : plus qu&apos;un texte</h2>
          <p>Un générateur de description écrit un paragraphe. Une fiche produit qui vend contient bien plus : un titre lisible sur téléphone, des bénéfices avant les caractéristiques, des réponses aux doutes, une offre par quantité, des visuels cohérents et les informations de livraison. Le générateur de Vigenia produit tous ces blocs ensemble et les place au bon endroit de la page, dans le thème installé sur ta boutique.</p>
          <p>Tu as déjà une boutique et il te manque seulement le texte ? Nos outils gratuits, sans inscription, suffisent : le <Link href="/outils-gratuits/generateur-description-produit" className="text-accent hover:underline">générateur de description produit</Link> et le <Link href="/outils-gratuits/generateur-faq-produit" className="text-accent hover:underline">générateur de FAQ produit</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Exemple : ce que le générateur prépare pour un produit</h2>
          <p>Exemple simplifié pour une brosse anti-poils réutilisable. Titre : « Brosse anti-poils réutilisable ». Accroche : « Les poils du canapé partent en quelques passages, sans rouleau adhésif à racheter. » Points forts : « Sans recharge », « Se vide d&apos;un geste », « Pour tissus et moquettes ». Onglets : matières et dimensions, utilisation et nettoyage, livraison et retours. Offres : 1 brosse, ou un lot de 2 (une pour la voiture). FAQ : « Marche-t-elle sur les vêtements ? », « Comment la vider ? », « Quand vais-je la recevoir ? ».</p>
          <p>Les vraies valeurs (dimensions, matières, délais) viennent de la page de ton fournisseur et de ton échantillon : c&apos;est à toi de les confirmer avant de publier.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Ce que le générateur s&apos;interdit</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Inventer des avis : seuls ceux des acheteurs du produit chez le fournisseur sont repris, traduits, avec leur origine indiquée</li>
            <li>Ajouter un compte à rebours ou un stock limité qui ne correspondent à rien</li>
            <li>Recopier la description du fournisseur : les textes sont écrits pour ton produit et ton client</li>
            <li>Décider à ta place de tes délais et de ta politique de retour : les onglets sont à compléter avec tes vraies conditions</li>
          </ul>
          <p>L&apos;IA peut quand même se tromper sur une mesure ou une matière. La relecture reste ton travail, et la seule façon d&apos;être sûr de ce que tu vends est d&apos;avoir l&apos;échantillon en main.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Rédiger sa fiche produit soi-même ou la générer ?</h2>
          <p>À la main, une fiche complète demande du temps : recherche, écriture, photos, mise en page. Le générateur te donne un premier jet entier en quelques minutes, que tu améliores. Pour apprendre la méthode et l&apos;écrire toi-même, suis <Link href="/blog/fiche-produit-qui-convertit" className="text-accent hover:underline">rédiger une fiche produit qui convertit</Link> ; pour les réglages de la page dans l&apos;éditeur de thème, lis <Link href="/questions/comment-faire-une-page-produit-shopify-qui-vend" className="text-accent hover:underline">comment faire une page produit Shopify qui vend</Link>.</p>
          <DataTable table={COMPARE_TABLE} titleAs="h3" />

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Les erreurs à éviter avec une fiche produit générée par IA</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Publier sans relire : une mesure, une matière ou une compatibilité fausse finit en retour ou en litige</li>
            <li>Laisser un délai de livraison ou des conditions de retour qui ne correspondent pas à ton fournisseur</li>
            <li>Garder une promesse comme « imperméable » ou « incassable » sans l&apos;avoir vérifiée sur l&apos;échantillon</li>
            <li>Utiliser le même texte pour toutes les variantes alors que la taille ou la couleur changent ce que reçoit le client</li>
            <li>Oublier de vérifier que chaque photo correspond bien à la variante affichée</li>
          </ul>
          <p>Une relecture attentive, l&apos;échantillon en main, évite la plupart de ces erreurs avant qu&apos;un client ne les découvre.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Générateur de fiche produit IA ou IA généraliste ?</h2>
          <p>Une IA généraliste écrit le texte que tu lui demandes : à toi ensuite de le découper, de le mettre en page dans Shopify, de créer les blocs, les lots et la FAQ, puis de trouver les visuels. Un générateur de fiche produit dédié part du lien de ton produit et livre la page entière, déjà assemblée, prête à relire puis à installer.</p>
          <p>Dans les deux cas, la qualité dépend des informations de départ : un lien produit complet et tes propres remarques sur l&apos;échantillon donnent une fiche plus juste qu&apos;une simple phrase.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Générer une fiche produit sans lien : quoi écrire</h2>
          <p>Pour une création faite main ou un produit qui n&apos;a pas de page en ligne, tu décris le produit en deux lignes. Plus ta description est précise, moins tu auras de corrections à faire ensuite. Pense à indiquer :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>La matière et les dimensions réelles</li>
            <li>À qui il s&apos;adresse et dans quelle situation on l&apos;utilise</li>
            <li>Ce qui le distingue d&apos;un produit semblable</li>
            <li>L&apos;entretien et ce qui est livré avec</li>
          </ul>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Générateur de fiche produit IA : ce que tu vérifies toi-même</h2>
          <p>Le générateur part des informations du lien. Avant de publier, contrôle les points qu&apos;aucune IA ne peut garantir à ta place :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Les dimensions et le poids, mesurés sur ton échantillon</li>
            <li>La matière et la composition, telles qu&apos;indiquées par le fournisseur</li>
            <li>Le contenu exact du colis : câble, notice, accessoires</li>
            <li>Le délai de livraison, à aligner sur celui que tu as constaté</li>
            <li>La garantie et les conditions de retour, à adapter à ta propre politique</li>
          </ul>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Fiche produit générée : vérifier les couleurs et les tailles</h2>
          <p>Si ton produit existe en plusieurs versions, la fiche générée présente l&apos;article dans son ensemble. Une fois la boutique installée, contrôle les variantes dans ton administration Shopify :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Chaque couleur affiche sa propre photo quand le client la sélectionne</li>
            <li>Le prix de chaque variante correspond à ce que te coûte cette version chez le fournisseur</li>
            <li>Les tailles proposées sont bien disponibles, et les autres sont retirées</li>
            <li>Un tableau des mesures accompagne les produits à porter, avec les valeurs de ton échantillon</li>
          </ul>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Générateur de fiche produit : réutiliser la fiche dans tes vidéos</h2>
          <p>Une fois ta fiche relue, elle te sert aussi en dehors de la boutique. Les bénéfices listés deviennent des idées d&apos;accroche pour tes vidéos courtes, les réponses de la FAQ des légendes de publication, et la description de l&apos;usage du produit un petit scénario à filmer. Adapte toujours le ton au réseau, et ne reprends que ce que tu as vérifié sur l&apos;échantillon.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Générateur de fiche produit : choisir le bon lien de départ</h2>
          <p>Le même produit est souvent vendu par plusieurs vendeurs, avec des pages plus ou moins complètes. Le générateur écrit à partir de ce qu&apos;il lit : plus la page de départ est précise, plus la fiche sera juste. Avant de coller un lien, compare deux ou trois annonces et garde celle qui contient :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Les dimensions, le poids et la matière écrits en toutes lettres, pas seulement sur une image</li>
            <li>Des photos prises par des acheteurs, qui montrent le produit réel</li>
            <li>Des avis récents et nombreux sur ce modèle précis</li>
            <li>Une seule version du produit, plutôt qu&apos;une annonce qui mélange plusieurs articles dans ses variantes</li>
          </ul>
          <p>Si aucune annonce n&apos;est complète, note les informations qui manquent : tu les ajouteras à la fiche pendant ta relecture, une fois vérifiées sur ton échantillon.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Générateur de fiche produit IA : les informations de sécurité à compléter</h2>
          <p>La fiche générée décrit ton produit et son usage, mais certaines informations ne peuvent venir que du fabricant ou de ton fournisseur. Pour un produit vendu en ligne dans l&apos;Union européenne, la fiche doit permettre d&apos;identifier le produit et la personne responsable de sa sécurité. Ajoute-les toi-même avant de publier, dans un onglet de la fiche :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Le nom et l&apos;adresse du fabricant, ou de la personne responsable dans l&apos;Union européenne</li>
            <li>Le type ou la référence du produit, avec une photo qui permet de le reconnaître</li>
            <li>Les avertissements et consignes de sécurité, dans la langue de tes clients</li>
            <li>L&apos;âge minimum ou les précautions d&apos;usage quand le produit en demande</li>
          </ul>
          <p>Demande ces éléments à ton fournisseur et compare-les à l&apos;emballage de ton échantillon. Le détail se trouve dans <Link href="/questions/quelles-informations-de-securite-afficher-sur-une-fiche-produit" className="text-accent hover:underline">les informations de sécurité à afficher sur une fiche produit</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Combien coûte le générateur de fiche produit ?</h2>
          <p>L&apos;aperçu est gratuit et sans carte bancaire : tu vois la fiche et la boutique générées avant de payer. Pour les installer sur Shopify, tu choisis « Ma boutique » à 39 € une seule fois, ou un abonnement Starter à 29 € par mois ou Pro à 59 € par mois, sans engagement. L&apos;abonnement Shopify se paie à part : vérifie son prix sur le site officiel. Tout est détaillé sur la page <Link href="/tarifs" className="text-accent hover:underline">Tarifs</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Pour aller plus loin</h2>
          <p>Pour écrire avec une IA de ton choix, lis <Link href="/questions/comment-ecrire-une-fiche-produit-avec-l-ia" className="text-accent hover:underline">comment écrire une fiche produit avec l&apos;IA</Link> et <Link href="/questions/l-ia-peut-elle-ecrire-mes-fiches-produit" className="text-accent hover:underline">l&apos;IA peut-elle écrire mes fiches produit ?</Link> Pour comprendre comment les photos sont créées, vois <Link href="/creer-photos-produit-ia" className="text-accent hover:underline">photos produit IA</Link>. Tu veux la boutique entière autour du produit ? C&apos;est le rôle du <Link href="/generateur-boutique-shopify" className="text-accent hover:underline">générateur de boutique Shopify</Link>. Et pour rassurer avec des avis réels dès le lancement, vois <Link href="/questions/comment-importer-des-avis-aliexpress-sur-shopify" className="text-accent hover:underline">comment importer des avis AliExpress sur Shopify</Link>.</p>
        </Container>
      </section>

      <FaqSection title="Questions fréquentes sur le générateur de fiche produit" items={FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      <Container className="max-w-[860px]"><KeyGuides /></Container>
      <FinalCta />
    </>
  );
}
