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

// Page outil pour « créer une boutique dropshipping » et « créer une boutique dropshipping shopify ».
// Le plan de lancement complet (semaine par semaine) reste sur /blog/lancer-boutique-dropshipping-debutant.
export const metadata: Metadata = {
  title: { absolute: "Créer une boutique dropshipping Shopify avec l'IA · Vigenia" },
  alternates: { canonical: "/creer-boutique-dropshipping" },
  description: "Créer une boutique dropshipping sur Shopify : colle le lien de ton produit fournisseur, l'IA prépare fiche, photos, pages livraison et retours. Aperçu gratuit.",
};

const RECEIVED = [
  "Une fiche produit écrite à partir de la page fournisseur", "Des photos sans logo de marque", "Des offres par lot pour augmenter le panier",
  "Une page livraison à compléter avec tes vrais délais", "Une page retours adaptée à la vente sans stock", "Une FAQ qui répond aux questions de livraison",
  "Les avis du fournisseur, présentés clairement comme tels", "Un nom et un style choisis selon ta niche", "Des titres pensés pour Google",
];

const FAQ = [
  { q: "Faut-il un compte Shopify pour créer une boutique dropshipping ?", a: "Pour vendre, oui : la boutique s'installe sur ton propre compte Shopify, dont l'abonnement se règle directement à Shopify (prix sur son site officiel). Pour voir l'aperçu de ta boutique Vigenia, aucun compte n'est nécessaire." },
  { q: "Quels liens produit puis-je coller ?", a: "Le lien d'une page produit AliExpress, Amazon ou d'un autre site fournisseur. L'IA lit la page pour comprendre le produit, puis écrit ses propres textes et prépare ses propres visuels." },
  { q: "Les commandes partent-elles automatiquement chez le fournisseur ?", a: "Pas avec Vigenia, qui crée la boutique. Pour transmettre les commandes, tu passes les achats toi-même chez le fournisseur ou tu installes une application de dropshipping depuis l'App Store Shopify." },
  { q: "Combien de produits mettre au départ ?", a: "Un produit phare, éventuellement accompagné de deux ou trois compléments du même univers. Une boutique dropshipping trop large ressemble à un magasin d'objets au hasard et inspire moins confiance." },
  { q: "Puis-je créer une boutique dropshipping quand je suis mineur ?", a: "Tu peux préparer la boutique, mais la vente engage : tes parents doivent être impliqués, pour le compte, les paiements et la déclaration de l'activité. Les règles officielles sont sur service-public.fr." },
  { q: "Peut-on créer une boutique dropshipping sans AliExpress ?", a: "Oui. Tu peux coller le lien d'un fournisseur européen, d'un grossiste ou d'un autre site marchand : l'IA construit la boutique autour de ce produit. Avec un fournisseur plus proche, tu pourras afficher des délais plus courts, à vérifier avec ta première commande." },
  { q: "Peut-on vendre les produits de plusieurs fournisseurs dans la même boutique dropshipping ?", a: "Oui. Les colis partiront alors de plusieurs entrepôts, avec des délais différents. Indique le délai sur chaque fiche produit et préviens le client qu'une commande peut arriver en plusieurs fois." },
  { q: "Peut-on changer de fournisseur après avoir créé sa boutique dropshipping ?", a: "Oui. La boutique t'appartient : tu modifies la fiche produit, le délai de livraison et, si besoin, les photos pour qu'ils correspondent au nouveau fournisseur. Commande d'abord un échantillon chez lui pour vérifier que le produit est le même." },
  { q: "Faut-il indiquer d'où partent les colis d'une boutique dropshipping ?", a: "Indique au moins un délai de livraison réaliste et les éventuels frais supplémentaires. Si les colis partent de hors de l'Union européenne, dis-le clairement : ton client comprend mieux le délai et n'est pas surpris par des frais à la livraison." },
  { q: "Faut-il un numéro de suivi pour chaque commande en dropshipping ?", a: "C'est fortement conseillé. Choisis une option de livraison avec suivi chez ton fournisseur : sans numéro, tu ne peux ni rassurer un client qui attend, ni prouver l'envoi en cas de litige." },
  { q: "Faut-il faire payer la livraison dans une boutique dropshipping ?", a: "Tu as le choix : l'inclure dans le prix et annoncer la livraison offerte, ou l'afficher à part. Dans les deux cas, le client doit connaître le montant total avant de payer, et ta marge doit rester positive une fois le transport compté." },
  { q: "Combien coûte la création ?", a: "L'aperçu est gratuit. La boutique se débloque pour 39 € une fois, ou avec un abonnement Starter à 29 € par mois si tu veux tester plusieurs produits. Il faut ajouter l'abonnement Shopify et ton échantillon." },
  { q: "Combien de temps faut-il pour créer une boutique dropshipping ?", a: "L'aperçu se prépare en quelques minutes avec Vigenia. Le plus long, c'est de valider le fournisseur : commander un échantillon, attendre qu'il arrive et mesurer le délai réel. Prévois aussi le temps de relire chaque page avant d'ouvrir." },
  { q: "Faut-il une adresse e-mail professionnelle pour une boutique dropshipping ?", a: "Ce n'est pas obligatoire, mais une adresse au nom de ta boutique rassure les clients qui écrivent au service client. Avec un nom de domaine géré par Shopify, une simple redirection vers ta boîte actuelle suffit pour commencer." },
  { q: "Comment choisir le vendeur AliExpress de sa boutique dropshipping ?", a: "Compare deux ou trois vendeurs du même produit : note de la boutique, avis récents avec photos, rapidité de réponse à une question. Commande ensuite un échantillon chez le plus sérieux avant d'ouvrir ta boutique." },
  { q: "Quelles applications ajouter après avoir créé sa boutique dropshipping Shopify ?", a: "Au départ, surtout celle qui relie ta boutique à ton fournisseur pour importer les produits et transmettre les commandes. Le suivi des colis, les avis et les e-mails peuvent venir ensuite, quand un besoin réel apparaît." },
  { q: "Faut-il de l'argent de côté après avoir créé sa boutique dropshipping ?", a: "Oui : tu paies le fournisseur dès la commande, alors que l'argent du client arrive quelques jours plus tard. Garde de quoi avancer les premières commandes et quelques remboursements." },
  { q: "Peut-on créer une boutique dropshipping à partir d'une capture d'écran ?", a: "Oui. Si la page du fournisseur ne se laisse pas lire, ajoute une à trois captures du produit : Vigenia les lit et prépare la boutique comme avec un lien." },
  { q: "Les avis des acheteurs du fournisseur sont-ils repris dans la boutique dropshipping ?", a: "Oui, les avis réels présents sur la page du fournisseur sont importés et traduits dans la langue de ta boutique. Vigenia n'invente aucun avis." },
  { q: "Dans quelle langue créer sa boutique dropshipping ?", a: "Dans celle de tes clients. Douze langues sont proposées, et les textes sont rédigés directement dans la langue choisie." },
  { q: "Faut-il payer Shopify en plus de Vigenia pour une boutique dropshipping ?", a: "Oui : l'abonnement Shopify se règle à part, directement auprès de Shopify, selon ses tarifs du moment. Vigenia ne facture que la création et les retouches de ta boutique, avec un aperçu gratuit avant tout paiement." },
  { q: "Que faire si le fournisseur arrête le produit de ma boutique dropshipping ?", a: "Ta boutique reste en ligne : remplace le produit par un modèle équivalent chez un autre fournisseur, ou, avec Starter ou Pro, génère une nouvelle boutique autour d'un autre produit." },
];

// Comparatif en tableau : lisible sur téléphone et repris tel quel par Google et les assistants IA.
const COMPARE_TABLE = {"caption": "Seul ou avec Vigenia : qui fait quoi", "head": ["Tâche", "Seul sur Shopify", "Avec Vigenia"], "rows": [["Thème et mise en page", "Toi", "L'IA"], ["Fiche produit, pages livraison et retours", "Toi", "L'IA, puis ta relecture"], ["Visuels", "Toi", "Préparés à partir de la vraie photo"], ["Délais et prix", "Toi", "Toi, à corriger avant l'installation"], ["Produit, échantillon, commandes fournisseur", "Toi", "Toi"], ["Recherche de clients", "Toi", "Toi"]]};

export default function DropshippingStorePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Créer une boutique dropshipping", "/creer-boutique-dropshipping"]])) }} />
      <PageHero eyebrow="Boutique dropshipping" title={<>Créer une boutique dropshipping Shopify <span className="serif-accent">à partir d&apos;un lien produit</span></>} subtitle="Colle le lien de ton produit chez le fournisseur : l'IA prépare une boutique pensée pour la vente sans stock, que tu vois gratuitement.">
        <PromptBox />
      </PageHero>

      {/* Réponse directe, dès le haut de la page. */}
      <section className="pt-16">
        <Container className="max-w-[760px]">
          <div className="rounded-[20px] border border-accent/25 bg-accent/[0.06] p-6 text-[17px] leading-[1.7] text-fg-muted">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent">En bref</p>
            <p className="mt-2"><strong className="text-fg">Pour créer une boutique dropshipping sur Shopify</strong>, il te faut un produit, un fournisseur qui expédie à tes clients et une boutique qui annonce honnêtement les délais. Avec Vigenia, tu colles le lien du produit chez le fournisseur : l&apos;IA construit la boutique autour de lui (fiche produit, photos, pages livraison et retours), tu vérifies l&apos;aperçu gratuit, puis tu l&apos;installes sur ton compte Shopify.</p>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading title="Ce que tu reçois pour ta boutique dropshipping" subtitle="Une boutique centrée sur un produit, avec ce qu'il faut pour rassurer un acheteur qui attend son colis." />
          <div className="mx-auto mt-12 grid max-w-4xl gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {RECEIVED.map((x, i) => (
              <Reveal key={x} delay={(i % 3) * 50} className="flex gap-3 border-b border-white/[0.06] py-3 text-[15px]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {x}
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading title="Créer une boutique dropshipping Shopify en 4 étapes" />
          <div className="mt-12">
            <NumberedList items={[
              { title: "Valide ton produit", text: "Commande un échantillon pour juger la qualité et le vrai délai." },
              { title: "Colle le lien fournisseur", text: "L'IA lit la page et prépare la boutique autour du produit." },
              { title: "Corrige délais et prix", text: "Aligne la page livraison sur ce que ton fournisseur tient vraiment." },
              { title: "Installe et teste", text: "Sur ton compte Shopify, puis une commande test avant d'ouvrir." },
            ]} />
          </div>
          <Reveal className="mt-12 text-center"><ButtonLink href="/quiz" size="lg">Créer l&apos;aperçu de ma boutique dropshipping</ButtonLink></Reveal>
        </Container>
      </section>

      <section className="py-20">
        <Container className="max-w-[760px] space-y-6 text-[17px] leading-[1.75] text-fg-muted">
          <h2 className="text-2xl tracking-tight text-fg">Ce qui change dans une boutique dropshipping</h2>
          <p>Ton client ne sait pas que le colis part de chez un fournisseur : pour lui, c&apos;est toi le vendeur, et c&apos;est vers toi qu&apos;il se tourne en cas de retard. Une boutique dropshipping réussie anticipe donc ses questions plutôt que de les subir.</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Le délai de livraison est écrit sur la fiche produit, pas caché dans une page que personne ne lit</li>
            <li>La page retours dit précisément où renvoyer un article et qui paie le retour</li>
            <li>Le numéro de suivi est transmis au client dès que le fournisseur l&apos;envoie</li>
            <li>Les photos montrent le produit tel qu&apos;il arrive, emballage compris si possible</li>
            <li>Aucune mention de marque connue : un produit sous licence vendu sans autorisation est une contrefaçon</li>
          </ul>
          <p>Pour l&apos;emballage, tu peux demander un envoi sans facture ni publicité du vendeur : voir <Link href="/questions/comment-demander-un-emballage-neutre-a-un-fournisseur-aliexpress" className="text-accent hover:underline">demander un emballage neutre à un fournisseur</Link>. Et pour les colis qui reviennent, suis notre méthode pour <Link href="/questions/comment-gerer-les-retours-en-dropshipping" className="text-accent hover:underline">gérer les retours en dropshipping</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer une boutique dropshipping avec AliExpress</h2>
          <p>AliExpress est le point de départ de beaucoup de débutants, parce qu&apos;on peut commander un seul article à la fois. Copie le lien de la page produit, génère ta boutique, puis compare plusieurs vendeurs du même article avant de choisir celui qui expédiera tes commandes. Tout le fonctionnement (vendeur fiable, délais, TVA) est détaillé dans <Link href="/questions/peut-on-faire-du-dropshipping-avec-aliexpress" className="text-accent hover:underline">le dropshipping AliExpress sur Shopify</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Les erreurs qui coulent une boutique dropshipping dès le départ</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Annoncer une livraison rapide que le fournisseur ne peut pas tenir</li>
            <li>Ouvrir sans avoir tenu le produit en main</li>
            <li>Remplir la boutique de dizaines d&apos;articles sans lien entre eux</li>
            <li>Fixer un prix sans compter les frais de paiement, les retours et la publicité</li>
            <li>Ajouter de faux avis ou un compte à rebours qui se relance : c&apos;est interdit et ça se voit</li>
          </ul>
          <p>Pour fixer ton prix sans te tromper, suis <Link href="/blog/calculer-prix-de-vente-dropshipping" className="text-accent hover:underline">le calcul du prix de vente en dropshipping</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Exemple : une boutique dropshipping créée à partir d&apos;un lien</h2>
          <p>Cas fictif : tu colles le lien d&apos;une brosse qui retire les poils d&apos;animaux des canapés, trouvée chez un fournisseur. L&apos;aperçu propose un nom de marque, une accroche sur un canapé propre sans rouleau adhésif, une fiche produit qui explique comment l&apos;utiliser et la vider, des photos dans un salon avec un chat, une offre à deux brosses et une FAQ sur les tissus compatibles. Ton échantillon met plus longtemps que prévu à arriver : tu corriges le délai sur la fiche et dans la page livraison avant d&apos;installer la boutique.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer sa boutique dropshipping seul ou avec un générateur ?</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li><strong className="text-fg">Seul sur Shopify</strong> : tu choisis un thème, tu écris la fiche produit, les pages livraison et retours, et tu prépares les visuels. Compte plusieurs jours, mais tu apprends chaque réglage.</li>
            <li><strong className="text-fg">Avec Vigenia</strong> : tu colles le lien du produit, tu vois la boutique complète gratuitement en quelques minutes, puis tu corriges les délais et les prix avant de l&apos;installer sur ton compte.</li>
            <li><strong className="text-fg">Dans les deux cas</strong> : le choix du produit, l&apos;échantillon, le passage des commandes chez le fournisseur et la recherche de clients restent à toi.</li>
          </ul>
          <DataTable table={COMPARE_TABLE} titleAs="h3" />
          <p>Pour le fonctionnement complet d&apos;une vente, de la commande au suivi du colis, lis <Link href="/questions/comment-faire-du-dropshipping-depuis-la-france" className="text-accent hover:underline">comment faire du dropshipping depuis la France</Link>.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Combien coûte la création d&apos;une boutique dropshipping ?</h2>
          <p>Côté Vigenia, l&apos;aperçu ne coûte rien. Tu débloques ta boutique pour 39 € une fois (« Ma boutique »), ou tu prends l&apos;abonnement Starter à 29 € par mois, ou Pro à 59 € par mois, si tu comptes tester plusieurs produits. Côté Shopify, l&apos;abonnement et les frais de paiement sont indiqués sur son site officiel. Ajoute l&apos;échantillon de ton produit, et la publicité si tu choisis d&apos;en faire.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer une boutique dropshipping Shopify : les pages à adapter</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>La page livraison, avec le délai que ton fournisseur tient vraiment, pas le plus court qu&apos;il annonce</li>
            <li>Une page de suivi de commande, pour que le client trouve seul où en est son colis</li>
            <li>La politique de retour, qui précise à quelle adresse renvoyer un article</li>
            <li>Une mention sur la fiche produit si une commande de plusieurs articles peut arriver en plusieurs colis</li>
          </ul>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer une boutique dropshipping Shopify : régler la livraison</h2>
          <p>Dans les paramètres d&apos;expédition de Shopify, tu choisis les pays où tu livres et le tarif affiché pour chacun. En dropshipping, ces réglages doivent suivre ce que ton fournisseur facture et sait livrer :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Ne coche que les pays où ton fournisseur livre réellement, avec un suivi qui fonctionne</li>
            <li>Si tu offres la livraison, intègre son coût dans ton prix de vente avant de l&apos;annoncer</li>
            <li>Fixe un éventuel seuil de livraison offerte à partir de ta marge, pas au hasard</li>
            <li>Si les colis viennent de hors de l&apos;Union européenne, préviens que des frais de douane ou de TVA peuvent s&apos;appliquer selon les cas</li>
          </ul>
          <p>Les règles sur l&apos;information des acheteurs sont détaillées sur <a href="https://www.service-public.fr/professionnels-entreprises" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">service-public.fr</a>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer une boutique dropshipping Shopify : tester le fournisseur avant de publier</h2>
          <p>Ta boutique ne vaut que ce que vaut ton fournisseur. Avant de la rendre publique, vérifie-le comme le ferait un client exigeant :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Commande un échantillon et compare-le aux photos et à la description de ta fiche produit</li>
            <li>Note le délai réel entre ta commande et la réception, puis affiche ce délai sur ta boutique</li>
            <li>Envoie-lui une question et regarde combien de temps il met à répondre</li>
            <li>Vérifie que le numéro de suivi fonctionne jusqu&apos;à la livraison</li>
            <li>Repère un deuxième fournisseur pour le même produit, au cas où le premier tomberait en rupture</li>
          </ul>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer une boutique dropshipping : le suivi de commande pour tes clients</h2>
          <p>En dropshipping, la question qu&apos;on te posera le plus est « où est mon colis ? ». Quand ton fournisseur t&apos;envoie le numéro de suivi, ajoute-le à la commande dans Shopify : ton client reçoit alors un e-mail avec le lien de suivi et peut le retrouver sur la page de sa commande. Fais-le le jour même, et préviens le client toi-même si le suivi ne bouge plus pendant plusieurs jours.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer une boutique dropshipping Shopify : l&apos;e-mail de confirmation de commande</h2>
          <p>C&apos;est le premier message que ton client reçoit, et il le relira si le colis tarde. Dans les réglages de Shopify, à la rubrique des notifications, adapte son texte à la réalité du dropshipping :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Le délai de livraison réel, le même que sur ta fiche produit.</li>
            <li>La possibilité que plusieurs articles arrivent dans des colis séparés.</li>
            <li>Le moment où il recevra son numéro de suivi.</li>
            <li>L&apos;adresse à laquelle te contacter en cas de question.</li>
          </ul>
          <p>Passe une commande test pour lire le message tel que ton client le verra.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer une boutique dropshipping Shopify : transmettre chaque commande au fournisseur</h2>
          <p>Avec Vigenia, les commandes ne partent pas toutes seules chez le fournisseur : c&apos;est toi qui les transmets. Le circuit tient en quatre gestes :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li><strong className="text-fg">Vérifier la commande :</strong> paiement accepté, adresse complète et aucune alerte dans l&apos;analyse de fraude de Shopify.</li>
            <li><strong className="text-fg">La passer chez le fournisseur :</strong> avec l&apos;adresse de ton client, en demandant un colis sans facture ni prix à l&apos;intérieur.</li>
            <li><strong className="text-fg">Garder la trace :</strong> note dans la commande Shopify le numéro de commande du fournisseur, pour la retrouver à la moindre question.</li>
            <li><strong className="text-fg">Clore la boucle :</strong> dès que le numéro de suivi arrive, marque la commande comme expédiée, comme expliqué plus haut.</li>
          </ul>
          <p>Le pas-à-pas complet se trouve dans <Link href="/questions/comment-passer-une-commande-aliexpress-pour-un-client-de-sa-boutique" className="text-accent hover:underline">passer une commande AliExpress pour un client</Link> et <Link href="/questions/comment-traiter-une-commande-sur-shopify" className="text-accent hover:underline">traiter une commande sur Shopify</Link>. Pense aussi aux <Link href="/questions/quelles-informations-de-securite-afficher-sur-une-fiche-produit" className="text-accent hover:underline">informations de sécurité à afficher sur chaque fiche</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Créer une boutique dropshipping Shopify : préparer tes réponses aux clients</h2>
          <p>Avant d&apos;ouvrir, écris tes réponses aux questions qui reviendront le plus souvent : tu répondras plus vite, et toujours de la même façon.</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li><strong className="text-fg">« Où est mon colis ? » :</strong> le lien de suivi, le délai annoncé sur la fiche et le jour où tu relanceras le fournisseur.</li>
            <li><strong className="text-fg">« Je veux le renvoyer » :</strong> l&apos;adresse de retour, le délai pour se rétracter et qui paie le renvoi.</li>
            <li><strong className="text-fg">« Il est arrivé abîmé » :</strong> une demande de photo, puis le renvoi d&apos;un produit neuf ou le remboursement.</li>
          </ul>
          <p>Garde ces modèles dans un document et personnalise-les pour chaque client. Pour aller plus loin, lis comment <Link href="/questions/comment-gerer-le-service-client-en-dropshipping" className="text-accent hover:underline">gérer le service client en dropshipping</Link> et comment <Link href="/questions/comment-repondre-a-un-client-mecontent" className="text-accent hover:underline">répondre à un client mécontent</Link>.</p>

          <p>Avant de te lancer, compare les options dans <Link href="/questions/quel-generateur-de-boutique-choisir-pour-le-dropshipping" className="text-accent hover:underline">quel générateur choisir pour le dropshipping</Link>, demande-toi s&apos;il <Link href="/questions/faut-il-creer-une-boutique-shopify-par-produit-pour-tester" className="text-accent hover:underline">faut une boutique par produit pour tester</Link>, et vois comment <Link href="/questions/peut-on-creer-une-boutique-shopify-a-partir-d-un-produit-vu-sur-tiktok" className="text-accent hover:underline">partir d&apos;un produit vu sur TikTok</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Après la création : lancer ta boutique</h2>
          <p>Ta boutique dropshipping peut se concentrer sur une seule famille de produits. Pour savoir ce que l&apos;IA prépare et ce qu&apos;il faut contrôler avant de vendre, lis nos guides consacrés aux <Link href="/questions/peut-on-creer-une-boutique-shopify-de-bijoux-avec-l-ia" className="text-accent hover:underline">bijoux</Link>, aux <Link href="/questions/peut-on-creer-une-boutique-shopify-de-sacs-avec-l-ia" className="text-accent hover:underline">sacs</Link>, aux <Link href="/questions/peut-on-creer-une-boutique-shopify-de-vetements-avec-l-ia" className="text-accent hover:underline">vêtements</Link>, à la <Link href="/questions/peut-on-creer-une-boutique-shopify-de-decoration-avec-l-ia" className="text-accent hover:underline">décoration</Link>, aux <Link href="/questions/peut-on-creer-une-boutique-shopify-pour-animaux-avec-l-ia" className="text-accent hover:underline">animaux</Link>, au <Link href="/questions/peut-on-creer-une-boutique-shopify-de-gadgets-high-tech-avec-l-ia" className="text-accent hover:underline">high-tech</Link> et au <Link href="/questions/peut-on-creer-une-boutique-shopify-de-sport-avec-l-ia" className="text-accent hover:underline">sport</Link>. Et avant de payer quoi que ce soit, lis <Link href="/questions/faut-il-payer-shopify-en-plus-d-un-generateur-de-boutique-ia" className="text-accent hover:underline">pourquoi Shopify se paie à part</Link>.</p>
          <p>Une fois la boutique en place, le vrai travail commence : trouver tes premiers visiteurs et apprendre de leurs réactions. Notre <Link href="/blog/lancer-boutique-dropshipping-debutant" className="text-accent hover:underline">plan pour lancer une boutique dropshipping semaine par semaine</Link> t&apos;accompagne jusqu&apos;aux premières ventes. Si tu découvres le sujet, commence par <Link href="/blog/dropshipping-c-est-quoi" className="text-accent hover:underline">le dropshipping, c&apos;est quoi ?</Link>, et pour gagner du temps sur les textes et les vidéos, lis <Link href="/questions/peut-on-faire-du-dropshipping-avec-l-ia" className="text-accent hover:underline">ce que l&apos;IA fait vraiment en dropshipping</Link>.</p>
        </Container>
      </section>

      <FaqSection title="Questions fréquentes sur la boutique dropshipping" items={FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      <Container className="max-w-[860px]"><KeyGuides /></Container>
      <FinalCta />
    </>
  );
}
