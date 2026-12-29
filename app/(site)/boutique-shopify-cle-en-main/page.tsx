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

export const metadata: Metadata = {
  title: { absolute: "Boutique Shopify clé en main : prix et que choisir · Vigenia" },
  alternates: { canonical: "/boutique-shopify-cle-en-main" },
  description: "Boutique Shopify clé en main, prête à vendre : ce qu'elle contient, son prix (agence, freelance ou IA), la checklist pour bien choisir et les pièges.",
};

const INCLUDED = [
  "Étude de marché et persona", "Promesse et positionnement", "Nom, slogan, ton de marque", "Palette et typographies",
  "Page d'accueil complète", "Fiches produits rédigées", "Prix conseillé et prix barré", "SEO de chaque page",
  "FAQ produit et générale", "Pages À propos, Livraison, Contact", "Menus principal et pied de page", "Visuels produit et bannières",
];

const FAQ = [
  { q: "Quelle différence avec une agence ?", a: "Une agence ou un freelance fait un travail sur mesure, avec un devis et un délai qui dépendent du projet : demande toujours plusieurs devis pour comparer. Ici, l'aperçu est prêt en quelques minutes et gratuit, et tu peux le modifier avant de payer." },
  { q: "Combien coûte une boutique Shopify clé en main ?", a: "Il y a deux coûts séparés : la création de la boutique (chez Vigenia : aperçu gratuit, puis 39 € une fois ou un abonnement dès 29 € par mois) et l'abonnement Shopify, payé directement à Shopify, dont les tarifs à jour sont sur son site officiel." },
  { q: "La boutique est-elle vraiment à moi ?", a: "Oui. Elle est installée sur ton propre compte Shopify : tu en gardes le contrôle, les clients et les ventes." },
  { q: "Combien de temps pour avoir une boutique Shopify clé en main ?", a: "Avec Vigenia, l'aperçu complet est prêt en quelques minutes. Il te reste ensuite à relire, à relier ta boutique à Shopify et à régler paiements et livraison : compte une à deux heures si tu fais tout d'un coup." },
  { q: "Peut-on avoir une boutique clé en main pour du dropshipping AliExpress ?", a: "Oui. Colle le lien du produit AliExpress : Vigenia crée la boutique autour de ce produit, avec tes propres textes et photos. Commande quand même un échantillon pour vérifier la qualité et le délai réel." },
  { q: "Une boutique clé en main garantit-elle des ventes ?", a: "Non, aucune boutique ne garantit des ventes. Elle te fait gagner le temps de la construction : c'est ensuite à toi de vérifier ton produit et de faire connaître ta boutique." },
  { q: "Dois-je déjà avoir une boutique Shopify ?", a: "Non. Tu peux en ouvrir une au moment de l'installation (Shopify propose une période d'essai), puis y installer ta boutique en 2 étapes guidées : l'import des produits, puis celui du thème." },
  { q: "Est-ce que je peux vendre tout de suite ?", a: "Une fois la boutique publiée et le paiement configuré dans Shopify, oui. On te guide pour les réglages restants (paiement, livraison, domaine)." },
  { q: "Les textes sont-ils uniques ?", a: "Oui. Ils sont écrits pour ta marque à partir de ta stratégie, pas copiés d'un modèle." },
  { q: "C'est quoi exactement une boutique clé en main ?", a: "C'est une boutique en ligne livrée prête à vendre : pages, fiches produits, textes, visuels et réglages de base sont déjà faits. Il te reste à la relire, à brancher le paiement et la livraison, puis à la faire connaître." },
  { q: "Boutique clé en main ou créer sa boutique soi-même ?", a: "Seul, tu ne paies que ton temps, mais il faut écrire les textes, faire les photos et tout régler. Clé en main, tu gagnes ce temps de construction. Si tu débutes, l'aperçu gratuit de Vigenia te permet de comparer avant de décider." },
  { q: "Peut-on modifier une boutique clé en main après ?", a: "Oui. Sur ton compte Shopify, tout reste modifiable : textes, couleurs, photos, prix. Avec Vigenia, tu peux aussi demander les changements à l'IA en une phrase." },
  { q: "Ma boutique disparaît-elle si j'arrête Vigenia ?", a: "Non. Comme elle est installée sur ton compte Shopify, elle continue d'exister sans Vigenia : produits, pages, commandes et clients sont conservés. Pour qu'elle reste en ligne, seul ton abonnement Shopify doit rester actif." },
  { q: "Une boutique Shopify clé en main est-elle adaptée à la vente en France ?", a: "Les textes de Vigenia sont écrits en français pour ta clientèle. Il te reste à régler dans Shopify la devise, les zones et les frais de livraison, et à compléter les informations obligatoires de ta boutique avec tes propres coordonnées, en t'appuyant sur service-public.fr." },
  { q: "Une boutique Shopify prête à vendre peut-elle recevoir des commandes dès le premier jour ?", a: "Oui, dès que la boutique est publiée sur ton compte Shopify, qu'un moyen de paiement est activé et que la livraison est réglée. Passe d'abord une commande de test pour vérifier tout le parcours, puis retire le mot de passe de la boutique." },
  { q: "Peut-on avoir plusieurs boutiques Shopify clé en main ?", a: "Oui. Avec l'offre Pro de Vigenia, tu peux créer jusqu'à 3 boutiques. Chacune s'installe sur son propre compte Shopify, avec son propre abonnement Shopify, dont le prix est indiqué sur le site officiel." },
  { q: "Une boutique Shopify prête à vendre contient-elle du stock ?", a: "Non. Tu reçois la boutique (pages, textes, visuels, fiche produit), pas la marchandise. Les produits viennent de ton fournisseur : commande un échantillon pour vérifier la qualité avant d'ouvrir, puis chaque commande client est passée chez lui." },
  { q: "Faut-il donner son mot de passe Shopify ?", a: "Non, jamais. Avec Vigenia, c'est toi qui importes les fichiers de ta boutique dans ton administration Shopify. Méfie-toi de tout prestataire qui te demande ton mot de passe : sur Shopify, un collaborateur s'ajoute avec son propre accès, sans partager le tien." },
  { q: "Une boutique Shopify prête à vendre peut-elle vendre à l'étranger ?", a: "Oui, en réglant les pays et les tarifs de livraison dans Shopify. Les textes livrés par Vigenia sont en français : pour des clients d'autres langues, il faudra les traduire." },
  { q: "Que faut-il vérifier avant d'acheter une boutique clé en main ?", a: "Qu'elle est installée sur ton propre compte Shopify, que les textes sont uniques, qu'aucun avis ou chiffre de vente n'est inventé, que les produits ne sont pas des contrefaçons, et ce qui est inclus exactement (pages légales, réglages, retouches)." },
  { q: "Une boutique Shopify clé en main inclut-elle un nom de domaine ?", a: "En général non : le nom de domaine est un achat séparé, fait directement dans Shopify ou auprès d'un registraire, que tu connectes ensuite à ta boutique dans les réglages des domaines. Avec Vigenia, tu le choisis et l'achètes toi-même, ce qui garantit qu'il est bien à ton nom." },
  { q: "Peut-on faire retoucher sa boutique clé en main par un freelance ensuite ?", a: "Oui : c'est ta boutique Shopify, à ton nom. Un freelance peut y travailler avec un accès collaborateur, sans que tu lui donnes ton mot de passe, et tu retires cet accès quand il a terminé." },
  { q: "Comment reconnaître une offre de boutique clé en main sérieuse ?", a: "Elle détaille le prix total, ce qui est livré et ce qui reste à ta charge, installe la boutique sur ton propre compte et ne promet aucun chiffre de vente. Méfie-toi des comptes à rebours et des captures de revenus." },
  { q: "Que faire en premier quand on reçoit sa boutique Shopify prête à vendre ?", a: "Vérifie que tu en es propriétaire, retire les accès inutiles, relis textes, prix et délais, règle paiements et livraison, puis passe une commande test avant d'en parler autour de toi." },
  { q: "Peut-on obtenir une boutique clé en main sans lien produit ?", a: "Oui. Une phrase de description, une photo ou des captures d'écran de la page du produit suffisent à Vigenia pour préparer toute la boutique." },
  { q: "Dans quelles langues peut-on recevoir sa boutique clé en main ?", a: "Douze langues sont proposées, dont le français, l'anglais, l'espagnol, l'allemand et l'italien ; les textes sont rédigés directement dans la langue choisie." },
  { q: "Combien de temps peut-on retoucher une boutique clé en main avec Vigenia ?", a: "Avec Ma boutique, tu as 7 jours pour tout retoucher avec l'IA ; avec un abonnement, les retouches continuent chaque mois dans la limite de ton offre." },
  { q: "Une boutique clé en main contient-elle des avis clients ?", a: "Avec Vigenia, seulement de vrais avis : ceux que des acheteurs ont laissés sur la page du fournisseur sont importés et traduits quand il y en a. Aucun avis n'est inventé, et une boutique qui démarre sans avis en recevra ensuite de tes propres clients." },
  { q: "Le prix de vente est-il déjà fixé dans une boutique clé en main ?", a: "Vigenia suggère un prix et jusqu'à trois lots à prix réduit, que tu changes librement dans Shopify. Avant de publier, vérifie ta marge en partant du coût du produit, puis en retirant expédition, frais bancaires et publicité." },
];

// Checklist pour choisir une boutique Shopify clé en main (vraies vérifications, sans promesse).
const CHECKLIST = [
  { t: "Sur ton propre compte Shopify", d: "La boutique doit être créée ou installée sur ton compte, pas sur celui du vendeur : sinon, tu ne contrôles ni tes clients ni tes ventes." },
  { t: "Des textes écrits pour ta marque", d: "Copie un passage de la fiche produit dans Google : s'il apparaît sur d'autres boutiques, les textes sont recyclés." },
  { t: "Aucune preuve inventée", d: "Pas de faux avis, de faux compteurs de ventes ni de compte à rebours qui se relance : c'est interdit et ça détruit la confiance." },
  { t: "Un produit vérifiable", d: "Pas de marque connue ni de produit sous licence sans autorisation. Commande un échantillon avant de lancer." },
  { t: "Les pages qui rassurent", d: "Livraison, retours, contact, à propos, conditions de vente, mentions légales : elles doivent exister, même simples." },
  { t: "Ce qui est inclus, par écrit", d: "Photos, textes, nombre de pages, réglages, retouches après livraison : demande la liste précise avant de payer." },
];

const COMPARE = [
  { t: "Une agence", d: "Une équipe crée ta boutique sur mesure, avec un accompagnement. C'est l'option la plus personnalisée, et en général la plus chère et la plus longue.", w: "le devis détaillé, le délai, ce qui est inclus (textes, photos, réglages) et qui garde l'accès à la boutique." },
  { t: "Un freelance", d: "Une personne seule crée ta boutique, souvent plus vite et moins cher qu'une agence, avec un résultat qui dépend beaucoup de son expérience.", w: "ses boutiques déjà réalisées, ses avis vérifiables et un devis écrit." },
  { t: "Une boutique toute faite", d: "Une boutique déjà construite autour d'un produit, vendue telle quelle. Rapide, mais souvent identique à beaucoup d'autres.", w: "que les textes sont uniques, que les produits ne sont pas des contrefaçons et qu'aucun chiffre de vente n'est promis." },
  { t: "Un outil d'IA comme Vigenia", d: "L'IA crée l'aperçu de ta boutique à partir de ton idée ou d'un lien produit, en quelques minutes. Tu le vois gratuitement avant de payer, et tu peux le retoucher.", w: "relis les textes, commande un échantillon et règle paiements et livraison dans Shopify avant de lancer." },
];

// Comparatif en tableau : lisible sur téléphone et repris tel quel par Google et les assistants IA.
const COMPARE_TABLE = {"caption": "Avec Vigenia : ce qui est inclus, ce qui reste à ta charge", "head": ["Élément", "Avec Vigenia"], "rows": [["Nom, design, textes et photos", "Inclus"], ["Fiche produit, offres par lot, FAQ", "Inclus"], ["Pages livraison, retours, contact", "Incluses, à adapter à ta situation"], ["Avis laissés chez le fournisseur", "Importés et traduits, avec leur source"], ["Abonnement Shopify", "À ta charge, payé à Shopify"], ["Produit et commandes fournisseur", "À ta charge"], ["Nom de domaine", "À ta charge, si tu en veux un"], ["Publicité et visiteurs", "À ta charge"], ["Statut et démarches", "À ta charge (règles sur service-public.fr)"]]};

export default function TurnkeyPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Boutique Shopify clé en main", "/boutique-shopify-cle-en-main"]])) }} />
      <PageHero eyebrow="Boutique prête à vendre" title={<>Boutique Shopify clé en main, <span className="serif-accent">prête à vendre</span> en 3 minutes</>} subtitle="Stratégie, textes, visuels, pages et SEO : ce qui prend trois semaines à la main est prêt en quelques minutes, à importer dans ta boutique Shopify.">
        <PromptBox />
      </PageHero>

      {/* La réponse directe à la recherche, dès le haut de la page. */}
      <section className="pt-16">
        <Container className="max-w-[760px]">
          <div className="rounded-[20px] border border-accent/25 bg-accent/[0.06] p-6 text-[17px] leading-[1.7] text-fg-muted">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent">En bref</p>
            <p className="mt-2"><strong className="text-fg">Une boutique Shopify clé en main est une boutique livrée prête à vendre</strong> : nom, design, page d&apos;accueil, fiches produits, textes, visuels et pages de confiance sont déjà faits. Tu peux la faire créer par une agence, un freelance, l&apos;acheter toute faite, ou la générer avec l&apos;IA. Avec Vigenia, l&apos;aperçu est gratuit et prêt en quelques minutes ; tu ne paies que pour la débloquer.</p>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading title="Ce qui est inclus" subtitle="Tout est créé dans ta boutique Shopify, prêt à relire." />
          <div className="mx-auto mt-12 grid max-w-4xl gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map((x, i) => (
              <Reveal key={x} delay={(i % 3) * 50} className="flex gap-3 border-b border-white/[0.06] py-3 text-[15px]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {x}
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading title="Comment ça se passe" />
          <div className="mt-12">
            <NumberedList items={[
              { title: "Tu décris ton produit", text: "Deux lignes, ou le lien d'une page produit." },
              { title: "L'IA pose la stratégie", text: "Marché, promesse, offres, objections." },
              { title: "Elle construit la boutique", text: "Identité, pages, fiches produits, visuels." },
              { title: "Tu relis et tu publies", text: "Modifie en discutant, puis publie sur Shopify." },
            ]} />
          </div>
          <Reveal className="mt-12 text-center"><ButtonLink href="/quiz" size="lg">Créer ma boutique clé en main</ButtonLink></Reveal>
        </Container>
      </section>


      <section className="py-20">
        <Container className="max-w-[860px]">
          <SectionHeading title="Agence, freelance, boutique toute faite ou IA : que choisir ?" subtitle="Quatre façons d'avoir une boutique Shopify clé en main, et ce qu'il faut regarder pour chacune." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {COMPARE.map((c) => (
              <div key={c.t} className="rounded-[18px] border border-white/10 bg-white/[0.03] p-5">
                <p className="text-lg font-semibold">{c.t}</p>
                <p className="mt-2 text-[15px] text-fg-muted">{c.d}</p>
                <p className="mt-3 text-sm"><span className="text-fg">À vérifier : </span><span className="text-fg-muted">{c.w}</span></p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container className="max-w-[860px]">
          <SectionHeading title="Bien choisir sa boutique Shopify clé en main : la checklist" subtitle="Six vérifications à faire avant de payer qui que ce soit, agence, freelance ou outil d'IA." />
          <ol className="mt-10 grid gap-3 sm:grid-cols-2">
            {CHECKLIST.map((c, i) => (
              <li key={c.t} className="flex gap-3 rounded-[16px] border border-white/10 bg-white/[0.03] p-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-[#062b22]">{i + 1}</span>
                <span><span className="block font-semibold text-fg">{c.t}</span><span className="mt-1 block text-[15px] text-fg-muted">{c.d}</span></span>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-20">
        <Container className="max-w-[760px] space-y-6 text-[17px] leading-[1.75] text-fg-muted">
          <h2 className="text-2xl tracking-tight text-fg">Combien coûte une boutique Shopify clé en main ?</h2>
          <p>Il faut séparer deux coûts. Le premier, c&apos;est la création de la boutique : il dépend de qui la fait (agence, freelance, boutique toute faite ou outil d&apos;IA). Le second, c&apos;est Shopify lui-même : l&apos;abonnement à la plateforme, les frais sur les paiements et les éventuelles applications payantes. Ces tarifs changent : vérifie-les toujours sur le site officiel de Shopify (on détaille tous les frais dans notre guide <Link href="/blog/combien-coute-boutique-shopify" className="text-accent hover:underline">Prix Shopify : combien ça coûte ?</Link>).</p>
          <p>Chez Vigenia, tu vois l&apos;aperçu de ta boutique gratuitement, sans carte bancaire. Pour la débloquer, tu paies 39 € une fois (« Ma boutique »), ou tu prends un abonnement si tu veux créer et retoucher plusieurs boutiques : Starter à 29 € par mois, Pro à 59 € par mois. Détails sur la page <Link href="/tarifs" className="text-accent hover:underline">Tarifs</Link>.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique Shopify prête à vendre : ce que ça veut dire vraiment</h2>
          <p>« Prête à vendre » ne veut pas dire que les commandes arrivent seules : ça veut dire que plus rien ne bloque un achat. Avant d&apos;envoyer tes premiers visiteurs, une boutique Shopify prête à vendre coche toutes ces cases :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Les paiements sont activés et une commande test est passée de bout en bout</li>
            <li>Les zones et les frais de livraison sont réglés, avec des délais conformes à ceux de ton fournisseur</li>
            <li>Les pages conditions de vente, retours, mentions légales et contact sont remplies avec tes vraies informations</li>
            <li>La boutique est publiée (le mot de passe de la vitrine est retiré) et ton nom de domaine est relié</li>
            <li>Tout s&apos;affiche correctement sur téléphone, du premier écran jusqu&apos;au paiement</li>
          </ul>
          <p>Avec Vigenia, le contenu arrive prêt : design, textes, photos et pages. Les réglages qui t&apos;engagent (paiement, livraison, informations légales) se font dans ton administration Shopify, et on te guide pour chacun d&apos;eux.</p>
          <p>Un test simple pour savoir si ta boutique est prête à vendre : tends ton téléphone à un proche, ouvre la boutique et demande-lui de trouver en moins d&apos;une minute le prix, le délai de livraison et la façon de te renvoyer le produit. S&apos;il hésite sur l&apos;un des trois, c&apos;est la page à clarifier avant d&apos;envoyer tes premiers visiteurs.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Les pièges à éviter</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Une boutique « déjà rentable » ou des promesses de gains, sans preuve vérifiable</li>
            <li>Des avis, des chiffres de vente ou des comptes à rebours inventés sur la boutique</li>
            <li>Des produits de marque ou sous licence : ce sont souvent des contrefaçons</li>
            <li>Une boutique copiée à des centaines d&apos;exemplaires, avec les mêmes textes</li>
            <li>Une boutique qui n&apos;est pas sur ton propre compte Shopify</li>
          </ul>
          <p>Tu hésites à racheter une boutique déjà construite ? Lis d&apos;abord <Link href="/questions/faut-il-acheter-une-boutique-shopify-toute-faite" className="text-accent hover:underline">faut-il acheter une boutique Shopify toute faite ?</Link> Et pour un projet de dropshipping, nos conseils sont dans <Link href="/questions/une-boutique-dropshipping-cle-en-main-est-ce-une-bonne-idee" className="text-accent hover:underline">une boutique dropshipping clé en main, est-ce une bonne idée ?</Link></p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Une fois ta boutique livrée : les 5 étapes pour la lancer</h2>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Relis chaque page à voix haute et corrige ce qui ne te ressemble pas.</li>
            <li>Règle le paiement et la livraison dans Shopify, puis passe une commande test.</li>
            <li>Connecte ton nom de domaine (<Link href="/questions/comment-connecter-un-nom-de-domaine-a-shopify" className="text-accent hover:underline">voir comment</Link>).</li>
            <li>Vérifie la boutique sur téléphone : c&apos;est là que la plupart de tes clients achèteront.</li>
            <li>Publie tes premières vidéos du produit avec le lien de ta boutique (<Link href="/blog/trouver-premiers-clients-boutique-en-ligne" className="text-accent hover:underline">trouver ses premiers clients</Link>).</li>
          </ol>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique Shopify clé en main : les comptes à préparer avant de l&apos;installer</h2>
          <p>Ta boutique arrive prête, mais certains comptes sont à ton nom et toi seul peux les ouvrir. Les préparer à l&apos;avance t&apos;évite de bloquer le jour où tu veux publier :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Ton compte Shopify, créé avec une adresse e-mail que tu consultes vraiment</li>
            <li>Le moyen de paiement de la boutique, dont la vérification peut demander quelques documents et un peu de délai</li>
            <li>Une adresse e-mail de contact pour tes clients, distincte de ta boîte personnelle</li>
            <li>Ton compte chez le fournisseur, avec un échantillon déjà commandé</li>
            <li>Un nom de domaine si tu en veux un, à relier ensuite à ta boutique</li>
          </ul>
          <p>Si tu es mineur, ces comptes s&apos;ouvrent avec un parent : regardez ensemble les conditions de chaque service avant de commencer.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique mono-produit ou multi-produits : laquelle demander ?</h2>
          <p>Une boutique mono-produit est construite autour d&apos;un seul produit phare : la page d&apos;accueil, les arguments et les visuels parlent tous de lui. C&apos;est le format le plus simple pour tester une idée, car ton message est clair et tes vidéos renvoient toutes vers la même page. Une boutique multi-produits présente une petite gamme dans un même univers, par exemple tout pour les chats : elle rassure les visiteurs qui reviennent, mais demande plus de photos, plus de fiches et un choix de produits cohérent.</p>
          <p>Pour un premier lancement, pars plutôt d&apos;un produit phare et de deux ou trois compléments du même univers. Tu élargiras quand tu sauras ce que tes clients achètent vraiment. Avec Vigenia, colle le lien de ton produit phare : la boutique est construite autour de lui. Pas encore d&apos;idée ? Parcours nos <Link href="/idees-produits" className="text-accent hover:underline">72 idées de produits à vendre</Link>.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Exemple : de l&apos;idée à la boutique prête à vendre</h2>
          <p>Prenons un cas fictif. Une lycéenne veut vendre une gourde isotherme aux sportifs. Elle colle le lien de la page produit de son fournisseur : quelques minutes plus tard, l&apos;aperçu affiche un nom de marque, des couleurs fraîches, une page d&apos;accueil qui parle d&apos;entraînement, une fiche produit avec les contenances et une FAQ sur le lavage et l&apos;étanchéité. Elle demande un ton plus dynamique, corrige la contenance exacte d&apos;après son échantillon, puis installe la boutique sur le compte Shopify ouvert avec ses parents. Restent le paiement, la livraison et ses premières vidéos.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Comment la boutique arrive sur ton compte Shopify</h2>
          <p>L&apos;installation se fait en 2 étapes guidées. Tu importes d&apos;abord le fichier de tes produits, puis le thème de ta boutique, dans la section Thèmes de Shopify (« Ajouter un thème », puis « Importer un fichier zip »). Tu le publies quand tout te convient. À aucun moment tu ne donnes ton mot de passe : la boutique reste entièrement à toi. Le pas-à-pas complet est dans <Link href="/questions/comment-relier-sa-boutique-vigenia-a-shopify" className="text-accent hover:underline">relier sa boutique Vigenia à Shopify</Link>.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique Shopify prête à vendre pendant les fêtes</h2>
          <p>Si ta boutique ouvre juste avant une période de cadeaux, le délai de livraison compte autant que la boutique elle-même. Demande à ton fournisseur jusqu&apos;à quelle date une commande arrive à temps, puis affiche clairement cette date limite sur la page produit et dans le bandeau du haut. Après cette date, change le message plutôt que de laisser croire qu&apos;un colis arrivera avant la fête.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Ce qu&apos;une boutique clé en main ne comprend jamais</h2>
          <p>Même la boutique la plus complète laisse des frais et des tâches de ton côté. Mieux vaut les connaître avant de commander, quel que soit le prestataire :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>L&apos;abonnement Shopify, payé directement à Shopify : vérifie le prix à jour sur leur site officiel.</li>
            <li>Le produit lui-même : l&apos;échantillon, puis le coût de chaque commande chez ton fournisseur.</li>
            <li>Le nom de domaine, s&apos;il n&apos;est pas prévu dans l&apos;offre que tu choisis.</li>
            <li>La publicité, si tu décides d&apos;en faire.</li>
            <li>Les démarches pour vendre en règle (statut, déclaration des ventes) : le site service-public.fr donne les règles officielles.</li>
            <li>Le temps pour faire connaître ta boutique : vidéos, réseaux sociaux, réponses aux clients.</li>
          </ul>
          <DataTable table={COMPARE_TABLE} titleAs="h3" />
          <p>Pour les démarches, commence par notre réponse : <Link href="/questions/faut-il-un-statut-pour-faire-du-dropshipping" className="text-accent hover:underline">faut-il un statut pour vendre en ligne ?</Link> Et pour le budget complet, lis <Link href="/blog/combien-coute-boutique-shopify" className="text-accent hover:underline">combien coûte vraiment une boutique Shopify</Link>.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique Shopify clé en main : 4 questions à te poser avant</h2>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>As-tu choisi ton produit, et as-tu pu le voir ou le commander en échantillon ?</li>
            <li>Connais-tu le délai de livraison réel de ton fournisseur ?</li>
            <li>Combien de temps par semaine peux-tu consacrer aux vidéos, aux messages et aux commandes ?</li>
            <li>Quel budget acceptes-tu de dépenser pour faire venir tes premiers visiteurs, sans mettre en danger ton argent ?</li>
          </ul>
          <p>Si tu hésites encore sur le produit, commence par là : une boutique clé en main met en valeur un produit, elle ne le choisit pas à ta place.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique Shopify clé en main : relire les textes avant de publier</h2>
          <p>Une boutique livrée prête à vendre reste une boutique à ton nom : chaque phrase t&apos;engage auprès de tes clients. Avant de la publier, relis-la en cherchant ces points précis :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li>Le délai de livraison annoncé correspond à celui que ton fournisseur t&apos;a confirmé.</li>
            <li>La matière, les dimensions et le contenu du colis sont exacts.</li>
            <li>Aucune promesse que tu ne peux pas tenir : résultat garanti, livraison express, retour sans condition.</li>
            <li>Les pages Livraison, Retours et Contact reprennent tes vraies règles et ton adresse de contact.</li>
          </ul>
          <p>Pour les informations obligatoires d&apos;une boutique en ligne, appuie-toi sur <a href="https://www.service-public.fr/professionnels-entreprises" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">service-public.fr</a>, et pour comparer avec d&apos;autres façons de faire, lis <Link href="/questions/boutique-cle-en-main-ou-creer-soi-meme-que-choisir" className="text-accent hover:underline">boutique clé en main ou créer soi-même</Link>.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique Shopify prête à vendre : qui contacter en cas de souci ?</h2>
          <p>Une fois la boutique installée, deux interlocuteurs se partagent les questions :</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li><strong className="text-fg">Vigenia</strong> : le contenu de la boutique créée pour toi (textes, photos, design, fiche produit) et son installation. Écris-nous depuis la page <Link href="/contact" className="text-accent hover:underline">Contact</Link>.</li>
            <li><strong className="text-fg">Shopify</strong> : ton compte et ton abonnement, l&apos;activation des paiements, ton nom de domaine. Passe par l&apos;aide de Shopify, depuis ton administration.</li>
          </ul>
          <p>Décris toujours le problème avec une capture d&apos;écran et l&apos;adresse de la page concernée : la réponse arrive plus vite.</p>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique Shopify clé en main : la faire vivre après le lancement</h2>
          <p>Une boutique livrée prête à vendre ne reste pas figée : ce sont de petites mises à jour régulières qui la gardent crédible.</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li><strong className="text-fg">Chaque semaine :</strong> réponds aux messages, vérifie les commandes en cours et note les questions des clients pour enrichir ta fiche produit.</li>
            <li><strong className="text-fg">Chaque mois :</strong> contrôle le prix et le délai chez ton fournisseur, adapte la bannière à la saison et ajoute les photos envoyées par des clients, avec leur accord.</li>
            <li><strong className="text-fg">À chaque modification de prix, d&apos;application ou de thème :</strong> refais un achat d&apos;essai de bout en bout.</li>
          </ul>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Boutique Shopify prête à vendre : la tester sur téléphone jusqu&apos;au paiement</h2>
          <p>Beaucoup de visiteurs découvriront ta boutique sur leur téléphone : c&apos;est là qu&apos;il faut la tester en premier, du début à la fin.</p>
          <ul className="space-y-2 border-l border-accent/30 pl-5">
            <li><strong className="text-fg">Le parcours :</strong> ouvre la boutique depuis un lien, comme un client, ajoute le produit au panier et va jusqu&apos;à la page de paiement.</li>
            <li><strong className="text-fg">Les paiements rapides :</strong> si tu utilises Shopify Payments, active les paiements express comme Apple Pay ou Google Pay, et vérifie qu&apos;ils s&apos;affichent.</li>
            <li><strong className="text-fg">La commande test :</strong> le mode test de Shopify Payments permet de simuler un achat sans être débité ; vérifie ensuite l&apos;e-mail de confirmation reçu.</li>
          </ul>

          <h2 className="pt-6 text-2xl tracking-tight text-fg">Voir des exemples avant de te décider</h2>
          <p>Le plus simple pour juger une boutique clé en main, c&apos;est d&apos;en voir. Parcours nos <Link href="/exemples" className="text-accent hover:underline">exemples de boutiques créées avec Vigenia</Link>, puis <Link href="/quiz" className="text-accent hover:underline">génère gratuitement l&apos;aperçu de la tienne</Link> pour comparer avec ton idée avant de payer quoi que ce soit.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Clé en main ou créer sa boutique soi-même ?</h2>
          <p>Créer seul ne coûte que ton temps, mais il faut écrire les textes, faire ou retoucher les photos, choisir le thème et tout régler : pour un débutant, ça peut prendre plusieurs semaines. Une boutique clé en main te fait gagner cette construction, pour passer directement au test du produit. On compare les deux en détail dans <Link href="/questions/boutique-cle-en-main-ou-creer-soi-meme-que-choisir" className="text-accent hover:underline">boutique clé en main ou créer soi-même : que choisir ?</Link>, et les étapes à la main sont dans <Link href="/blog/creer-boutique-shopify-etapes" className="text-accent hover:underline">créer une boutique Shopify en 7 étapes</Link>.</p>
          <p>Tu débutes complètement ? Lis <Link href="/questions/peut-on-creer-une-boutique-shopify-sans-aucune-experience" className="text-accent hover:underline">créer une boutique Shopify sans aucune expérience</Link>, puis <Link href="/questions/quelles-questions-poser-avant-de-payer-un-createur-de-boutique-shopify" className="text-accent hover:underline">les questions à poser avant de payer un créateur de boutique</Link> et <Link href="/questions/quels-outils-d-ia-utiliser-pour-creer-une-boutique-shopify" className="text-accent hover:underline">les outils d&apos;IA pour créer une boutique Shopify</Link>.</p>
          <p>Une boutique clé en main peut aussi viser un univers précis. Selon ton produit, nos guides montrent ce que l&apos;IA prépare et ce qu&apos;il faut vérifier pour <Link href="/questions/peut-on-creer-une-boutique-shopify-de-bijoux-avec-l-ia" className="text-accent hover:underline">les bijoux</Link>, <Link href="/questions/peut-on-creer-une-boutique-shopify-de-vetements-avec-l-ia" className="text-accent hover:underline">la mode</Link>, <Link href="/questions/peut-on-creer-une-boutique-shopify-de-produits-de-beaute-avec-l-ia" className="text-accent hover:underline">la beauté</Link>, <Link href="/questions/peut-on-creer-une-boutique-shopify-de-decoration-avec-l-ia" className="text-accent hover:underline">la décoration</Link>, <Link href="/questions/peut-on-creer-une-boutique-shopify-pour-animaux-avec-l-ia" className="text-accent hover:underline">les animaux</Link>, <Link href="/questions/peut-on-creer-une-boutique-shopify-de-gadgets-high-tech-avec-l-ia" className="text-accent hover:underline">le high-tech</Link>, <Link href="/questions/peut-on-creer-une-boutique-shopify-de-sport-avec-l-ia" className="text-accent hover:underline">le sport</Link> ou <Link href="/questions/peut-on-creer-une-boutique-shopify-pour-bebe-avec-l-ia" className="text-accent hover:underline">les produits pour bébé</Link>.</p>
          <h2 className="pt-6 text-2xl tracking-tight text-fg">Clé en main ne veut pas dire « rien à faire »</h2>
          <p>Même avec une boutique complète, c&apos;est toi qui la fais vivre : commander un échantillon pour vérifier ton produit, relire les textes, régler les paiements et la livraison dans Shopify, puis faire connaître ta boutique, par exemple avec des vidéos courtes. La boutique clé en main te fait gagner le temps de la construction, pour que tu en passes plus à trouver tes clients. Pour démarrer, lis aussi <Link href="/blog/creer-boutique-en-ligne-debutant" className="text-accent hover:underline">créer sa boutique en ligne quand on débute</Link> et <Link href="/idees-produits" className="text-accent hover:underline">nos idées de produits</Link>.</p>
        </Container>
      </section>

      <FaqSection title="Questions fréquentes" items={FAQ} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      <Container className="max-w-[860px]"><KeyGuides exclude="/boutique-shopify-cle-en-main" /></Container>
      <FinalCta />
    </>
  );
}
