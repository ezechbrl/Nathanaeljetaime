import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { PageHero } from "@/components/site/PageHero";
import { IDEAS_HUB_TABLE, IDEA_PAGES } from "@/lib/content/product-ideas";
import { DataTable } from "@/components/site/DataTable";
import { NICHES } from "@/lib/niches";
import { productSlug } from "@/lib/content/product-pages";
import { KeyGuides } from "@/components/site/KeyGuides";
import { hubLd } from "@/lib/seo/hub";

export const metadata: Metadata = {
  title: "Idées de produits à vendre en ligne : 72 idées pour débuter",
  description: "Une idée de produit à vendre ? 72 idées en 12 univers (maison, beauté, animaux, sport…) : à qui vendre, à quel prix, comment choisir et tester.",
  alternates: { canonical: "/idees-produits" },
};

const FAQ = [
  { q: "Quel produit vendre en ligne quand on débute ?", a: "Un produit léger, peu fragile, facile à montrer en vidéo et qui règle un problème précis. Commence par un seul produit phare, commande un échantillon et teste-le avec quelques vidéos avant d'investir." },
  { q: "Comment savoir si un produit va se vendre ?", a: "Regarde s'il suscite des commentaires et des questions dans les vidéos, s'il est recherché, et calcule ta marge avec tous les frais. Le vrai test reste de le proposer : quelques vidéos et une fiche produit suffisent pour voir les premières réactions." },
  { q: "Quels produits éviter ?", a: "Les contrefaçons et produits sous licence, les produits fragiles ou très lourds, l'électronique sans marquage CE et les produits très réglementés comme les compléments alimentaires." },
  { q: "Quels produits vendre pour Noël ?", a: "Des idées cadeaux faciles à offrir, légères et livrables à temps : regarde notre tier list des meilleurs produits à vendre pour Noël, et commande tôt pour tenir les délais avant les fêtes." },
  { q: "Faut-il vendre un seul produit ou plusieurs ?", a: "Pour débuter, un produit phare bien présenté suffit souvent. Ajoute ensuite deux ou trois produits complémentaires du même univers, quand le premier commence à se vendre." },
  { q: "Comment créer une boutique autour d'une de ces idées ?", a: "Choisis ton idée, puis réponds au quiz de Vigenia ou colle le lien d'un produit : l'IA crée l'aperçu complet de ta boutique Shopify en quelques minutes, gratuitement." },
  { q: "Ces 72 idées sont-elles des produits gagnants garantis ?", a: "Non. Personne ne peut garantir qu'un produit se vendra. Ces idées sont des points de départ choisis pour leurs qualités (faciles à montrer, légers, sans marque) ; c'est ton test, ton accroche et ta fiche produit qui feront la différence." },
  { q: "Peut-on vendre ces produits sans avoir de stock ?", a: "Oui, la plupart se trouvent chez des fournisseurs qui expédient directement au client (dropshipping). Commande quand même un échantillon pour vérifier la qualité et le délai réel avant de les mettre en vente." },
  { q: "Quels produits se vendent le mieux en ligne ?", a: "Il n'existe pas de liste valable pour tout le monde. Pour une petite boutique, ce sont souvent des produits qui règlent un problème visible, se comprennent en vidéo et ne se trouvent pas au même prix en magasin. Le bon produit dépend aussi du public que tu sais toucher." },
  { q: "Quelle idée de produit à vendre quand on a très peu de budget ?", a: "Choisis un produit que tu peux vendre sans acheter de stock, en passant par un fournisseur qui expédie au client, et garde ton argent pour un échantillon et quelques essais. Les produits numériques ou un service que tu sais rendre sont aussi des pistes qui demandent peu d'argent au départ." },
  { q: "Où trouver d'autres idées de produits à vendre ?", a: "Regarde autour de toi : les objets qui te simplifient la vie, les questions de tes proches, les vidéos très commentées de ton univers et les meilleures ventes des places de marché. Note chaque idée, puis passe-la au crible des six critères de cette page." },
  { q: "Quelle idée de produit à vendre avec très peu d'argent ?", a: "Un produit numérique, de l'impression à la demande ou un produit léger vendu sans stock : tu ne paies que l'échantillon et ton temps. Garde une petite réserve pour la commande test et quelques vidéos." },
  { q: "Comment savoir si une idée de produit est déjà trop vendue ?", a: "Cherche le produit sur les réseaux et chez les grands vendeurs : si tu trouves partout la même photo, la même vidéo et des prix qui baissent, l'idée est très disputée. Elle peut encore marcher avec un public plus précis ou un lot différent, mais pas en copiant l'offre existante." },
  { q: "Peut-on vendre un produit qu'on a inventé soi-même ?", a: "Oui. Il faut alors trouver un fabricant, faire réaliser un prototype et vérifier les règles de sécurité de ce type de produit. Si ton idée est vraiment nouvelle, renseigne-toi sur sa protection auprès de l'INPI avant de la montrer publiquement." },
  { q: "Une idée de produit à vendre doit-elle être unique ?", a: "Non. La plupart des boutiques qui marchent vendent des objets qui existent déjà ailleurs. Ce qui compte, c'est un public bien choisi, une présentation plus claire et un service soigné : délai annoncé honnêtement, réponses rapides, photos réalistes." },
  { q: "Comment savoir si une idée de produit se montrera bien en vidéo ?", a: "Essaie de décrire en une phrase ce qu'on verrait dans les trois premières secondes. Si tu n'y arrives pas, ou si l'effet du produit ne se voit qu'après un long usage, il sera plus difficile à présenter sur les réseaux." },
  { q: "Combien de ces idées mettre dans ma boutique ?", a: "Une seule pour commencer, avec deux ou trois produits complémentaires du même univers au maximum. Mélanger plusieurs univers brouille le message et rend la boutique moins crédible." },
  { q: "Quelle idée de produit à vendre fabriquer soi-même ?", a: "Des objets que tu sais déjà réaliser avec régularité : bijoux, bougies, affiches, accessoires cousus, objets en bois. Choisis un modèle que tu peux reproduire à l'identique en un temps raisonnable, et vérifie les règles propres au produit, plus strictes pour les cosmétiques ou les jouets." },
  { q: "Peut-on vendre une idée de produit sous sa propre marque ?", a: "Oui, de nombreux fournisseurs proposent d'ajouter ton logo sur leurs produits, souvent à partir d'une quantité minimum. Mais en vendant un produit sous ton nom, tu en deviens responsable comme un fabricant : vérifie sa conformité et garde les documents du fournisseur." },
  { q: "Peut-on trouver une idée de produit en regardant les meilleures ventes ?", a: "Oui, à condition de retenir un type de produit et non une marque : les classements montrent une demande existante. Vérifie ensuite la tendance de la recherche, ta marge avec tous les frais et la qualité d'un échantillon avant de te lancer." },
  { q: "Comment choisir entre plusieurs idées de produits ?", a: "Note chaque idée dans un tableau avec la demande observée, la concurrence, ta marge estimée et le délai du fournisseur. Analyse ensuite les boutiques qui la vendent déjà : celle où tu peux faire mieux sur un point précis est souvent la bonne." },
];

// Sélections transversales : les mêmes 72 idées, regroupées selon le profil de la personne qui débute.
const PICKS: { title: string; why: string; items: string[]; more: [string, string] }[] = [
  { title: "Pour démarrer avec un petit budget", why: "Petits, légers et peu fragiles : l'échantillon coûte peu, l'envoi aussi, et une erreur de choix ne te ruine pas.", items: ["Patchs anti-boutons", "Pinces à cheveux", "Bavoirs en silicone", "Organisateur de câbles", "Pochette anti-RFID", "Bagues ajustables"], more: ["/classements/meilleurs-produits-a-vendre-petit-budget", "Le classement des produits pour petit budget"] },
  { title: "Les plus faciles à montrer en vidéo", why: "Le résultat se voit en moins de cinq secondes : idéal pour TikTok, les Reels et les vidéos sans visage.", items: ["Lampe coucher de soleil", "Ruban LED musical", "Robot lave-vitres", "Brosse vapeur anti-poils", "Mini imprimante photo", "Hachoir électrique"], more: ["/classements/produits-faciles-a-vendre-en-video", "Le classement des produits faciles à filmer"] },
  { title: "Les meilleures idées cadeaux", why: "Faciles à offrir, sans question de taille, avec un effet « waouh » à l'ouverture : parfaits pour Noël et les fêtes.", items: ["Veilleuse étoilée", "Mini projecteur", "Montre minimaliste", "Coussin de voyage", "Pistolet de massage", "Diffuseur effet flamme"], more: ["/idees-cadeaux", "Toutes les idées cadeaux, personne par personne"] },
  { title: "Ceux qui règlent un problème précis", why: "Le client sait exactement pourquoi il en a besoin : la fiche produit est plus simple à écrire et l'achat plus rapide.", items: ["Fontaine à eau chat", "Harnais anti-traction", "Rangement sous l'évier", "Organisateur de coffre", "Repose-poignet ergonomique", "Balance à bagages"], more: ["/classements/meilleurs-produits-a-vendre-en-ligne", "Le classement général des produits à vendre"] },
];

const WAYS: { title: string; text: string; href: string; link: string }[] = [
  { title: "Sans stock", text: "Les idées légères de cette page se prêtent au dropshipping : le fournisseur envoie le colis à ton client, tu n'achètes qu'après la vente.", href: "/creer-boutique-dropshipping", link: "Créer une boutique dropshipping" },
  { title: "Un produit tendance", text: "Une idée qui monte sur les réseaux attire vite du monde, mais aussi des concurrents. Vérifie que la hausse dure avant de t'y lancer.", href: "/questions/comment-savoir-si-un-produit-est-tendance", link: "Savoir si un produit est tendance" },
  { title: "Un produit gagnant", text: "Une idée devient « gagnante » quand elle se vend de façon répétée avec une marge. Apprends à la reconnaître et à la tester sans gros budget.", href: "/questions/comment-trouver-un-produit-gagnant", link: "Trouver un produit gagnant" },
  { title: "Fait main ou numérique", text: "Si tu crées toi-même ou si tu veux vendre des fichiers, d'autres pistes existent que les produits de fournisseurs.", href: "/blog/quoi-vendre-en-ligne", link: "Quoi vendre en ligne quand on débute" },
];

const STEPS = [
  "Choisis deux univers que tu comprends : tu sauras mieux parler à leurs clients.",
  "Note trois produits de ces univers sur les six critères ci-dessous, et garde le mieux noté.",
  "Calcule ta marge avec tous les frais (produit, livraison, paiement, publicité) avant de dépenser quoi que ce soit.",
  "Commande un échantillon pour juger la qualité, l'emballage et le vrai délai de livraison.",
  "Publie quelques vidéos et une fiche produit claire, puis observe les réactions pendant deux semaines.",
];

const AVOID = [
  "Les produits de marque, les imitations et les produits sous licence (personnages, logos) : c'est interdit sans autorisation.",
  "L'électronique sans marquage CE ni notice en français.",
  "Les compléments alimentaires, cosmétiques à promesse santé et produits médicaux : très encadrés.",
  "Les objets lourds, encombrants ou fragiles : livraison chère et casse fréquente.",
  "Les vêtements à tailles multiples pour un premier produit : beaucoup de retours pour une question de taille.",
];

// Sommaire des pages « Idées de produits » (une par univers du quiz).
export default function IdeasIndex() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd("Idées de produits", "/idees-produits", metadata, IDEA_PAGES.map((p) => [p.h1, `/idees-produits/${p.slug}`] as [string, string]))) }} />
      <PageHero eyebrow="Quoi vendre en ligne ?" title="Idées de produits à vendre : 72 idées pour se lancer en ligne" subtitle="72 idées de produits, rangées en 12 univers. Pour chacun : à qui vendre, à quel prix, comment trouver tes clients et l'erreur à éviter." />
      <Container className="max-w-[1000px]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {IDEA_PAGES.map((p) => {
            const n = NICHES.find((x) => x.id === p.niche)!;
            const Icon = n.icon;
            return (
              <Link key={p.slug} href={`/idees-produits/${p.slug}`} className="surface group rounded-card p-5 transition-colors hover:border-white/25">
                <Icon className="h-6 w-6 text-accent" />
                <p className="mt-3 text-lg font-semibold group-hover:text-accent">{n.label}</p>
                <p className="mt-1 text-sm text-fg-muted">{n.products.slice(0, 3).map((x) => x[0]).join(", ")}…</p>
              </Link>
            );
          })}
        </div>
        <section className="mt-14">
          <h2 className="text-2xl font-semibold">Les 72 idées de produits à vendre, univers par univers</h2>
          <p className="mt-2 text-[16px] leading-relaxed text-fg-muted">Chaque idée a sa fiche : à quoi sert le produit, à qui le vendre, comment le présenter et les questions à se poser avant de le choisir. Clique sur un produit pour la lire.</p>
          <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {IDEA_PAGES.map((p) => {
              const n = NICHES.find((x) => x.id === p.niche)!;
              return (
                <div key={p.slug}>
                  <h3 className="font-semibold text-fg"><Link href={`/idees-produits/${p.slug}`} className="hover:text-accent">{n.label}</Link></h3>
                  <ul className="mt-2 flex flex-wrap gap-2 text-[14px]">
                    {n.products.map(([name]) => (
                      <li key={name}><Link href={`/vendre/${productSlug(name)}`} className="inline-block rounded-full border border-white/10 px-3 py-1 text-fg-muted hover:border-white/25 hover:text-fg">{name}</Link></li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[13px]"><Link href={`/classements/meilleurs-produits-${p.niche}-a-vendre`} className="text-accent hover:underline">Classement {n.label.toLowerCase()}</Link></p>
                </div>
              );
            })}
          </div>
        </section>
        <section className="mt-14">
          <h2 className="text-2xl font-semibold">Quelle idée choisir selon ta situation ?</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PICKS.map((k) => (
              <div key={k.title} className="surface rounded-card p-5">
                <h3 className="font-semibold">{k.title}</h3>
                <p className="mt-1 text-[15px] text-fg-muted">{k.why}</p>
                <ul className="mt-3 space-y-1 text-[15px]">
                  {k.items.map((name) => <li key={name}><Link href={`/vendre/${productSlug(name)}`} className="text-accent hover:underline">{name}</Link></li>)}
                </ul>
                <p className="mt-3 text-[14px]"><Link href={k.more[0]} className="text-fg-muted underline-offset-2 hover:text-fg hover:underline">{k.more[1]} →</Link></p>
              </div>
            ))}
          </div>
          <div className="max-w-[640px]"><DataTable table={IDEAS_HUB_TABLE} titleAs="h3" /></div>
        </section>
        <section className="mt-14">
          <h2 className="text-2xl font-semibold">Idées de produits à vendre selon ta façon de vendre</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {WAYS.map((w) => (
              <div key={w.title} className="surface rounded-card p-5">
                <h3 className="font-semibold">{w.title}</h3>
                <p className="mt-1 text-[15px] text-fg-muted">{w.text}</p>
                <Link href={w.href} className="mt-3 inline-block text-[15px] text-accent hover:underline">{w.link}</Link>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-14 space-y-4 text-[16px] leading-relaxed text-fg-muted">
          <h2 className="text-2xl font-semibold text-fg">Comment choisir un produit à vendre en ligne ?</h2>
          <p>Un bon produit pour débuter règle un problème concret, se comprend en quelques secondes de vidéo, se livre facilement et laisse une vraie marge après tous les frais. Pars d'un univers que tu connais, choisis un public précis, puis compare deux ou trois produits avec les mêmes critères avant de commander un échantillon.</p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Les 6 critères d&apos;un bon premier produit</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>Il règle un problème concret ou fait plaisir (cadeau, gain de temps, confort).</li>
            <li>On comprend à quoi il sert en quelques secondes de vidéo.</li>
            <li>Il est léger et solide : livraison moins chère, moins de casse.</li>
            <li>On ne le trouve pas au même prix au supermarché du coin.</li>
            <li>Il laisse une vraie marge une fois tous les frais payés.</li>
            <li>Il ne pose pas de problème légal (pas de marque, pas de promesse santé).</li>
          </ul>
          <h3 className="pt-2 text-lg font-semibold text-fg">La méthode en 5 étapes pour choisir parmi ces idées</h3>
          <ol className="list-decimal space-y-1 pl-5">
            {STEPS.map((t) => <li key={t}>{t}</li>)}
          </ol>
          <p>Pour l&apos;étape 3, suis notre méthode pour <Link href="/blog/calculer-prix-de-vente-dropshipping" className="text-accent hover:underline">calculer ton prix de vente</Link>. Et si tu veux vendre sans stock, lis d&apos;abord <Link href="/blog/vendre-en-ligne-sans-stock" className="text-accent hover:underline">les 4 façons de vendre en ligne sans stock</Link>.</p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Les produits à éviter quand on débute</h3>
          <ul className="list-disc space-y-1 pl-5">
            {AVOID.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <p>Le détail des règles sur les marques est dans notre réponse : <Link href="/questions/peut-on-vendre-des-produits-de-marque-en-dropshipping" className="text-accent hover:underline">peut-on vendre des produits de marque en dropshipping ?</Link></p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Trouver ta propre idée de produit à vendre en 20 minutes</h3>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Note dix petits agacements de ta journée : un câble qui traîne, un sac mal rangé, un animal qui renverse sa gamelle.</li>
            <li>Relis tes derniers achats en ligne et ceux que tu as failli faire : qu&apos;est-ce qui t&apos;a décidé ?</li>
            <li>Demande à trois proches quel objet leur simplifie la vie depuis peu.</li>
            <li>Pour chaque piste, cherche si un objet léger et sans marque règle le problème.</li>
            <li>Garde les trois meilleures et passe-les au crible des 6 critères ci-dessus.</li>
          </ol>
          <p>Ces idées te ressemblent et ne viennent pas d&apos;une liste que tout le monde a déjà vue. Pour vérifier qu&apos;elles sont recherchées en ce moment, lis comment <Link href="/questions/comment-savoir-si-un-produit-est-tendance" className="text-accent hover:underline">savoir si un produit est tendance</Link>.</p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Idée de produit à vendre : trois erreurs de raisonnement</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>Choisir un produit parce qu&apos;il te plaît à toi, sans savoir qui d&apos;autre l&apos;achèterait.</li>
            <li>Croire qu&apos;un produit déjà vendu par d&apos;autres est forcément « grillé » : c&apos;est souvent la preuve qu&apos;il a un public.</li>
            <li>Comparer seulement le prix d&apos;achat au prix de vente, en oubliant la livraison, les frais de paiement et la publicité.</li>
          </ul>
          <h3 className="pt-2 text-lg font-semibold text-fg">Idée de produit pour enfants ou bébés : des règles plus strictes</h3>
          <p>Jouets, articles de puériculture et objets destinés aux plus jeunes sont très encadrés : un jouet vendu en Europe doit porter le marquage CE, avec les avertissements d&apos;âge en français. Si tu n&apos;obtiens pas ces documents du fournisseur, choisis plutôt une idée destinée aux adultes. Les obligations sont détaillées sur service-public.fr.</p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Idée de produit à vendre : partir d&apos;un public précis</h3>
          <p>Au lieu de chercher un objet au hasard, choisis d&apos;abord un groupe de personnes et note ce qui les gêne. Trois exemples :</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Les personnes qui travaillent depuis chez elles : câbles en désordre, mal de dos, lumière trop faible sur le bureau.</li>
            <li>Les cyclistes en ville : téléphone difficile à fixer, sacoche qui prend la pluie, éclairage oublié.</li>
            <li>Les amoureux des plantes d&apos;intérieur : arrosage pendant les vacances, pots qui fuient, feuilles poussiéreuses.</li>
          </ul>
          <p>Chaque gêne peut devenir une idée de produit léger et facile à montrer. Garde celles dont le public est facile à trouver sur les réseaux, puis vérifie-les avec les 6 critères plus haut.</p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Idée de produit à vendre : facile à montrer en photo et en vidéo</h3>
          <p>En ligne, ton client ne touche pas le produit : il le découvre en image. Avant de garder une idée, demande-toi si tu peux montrer en quelques secondes ce qu&apos;il fait, à quoi il sert et sa taille réelle. Un objet dont l&apos;effet se voit tout de suite, comme une lampe qui change l&apos;ambiance d&apos;une pièce, se présente bien plus facilement qu&apos;un produit dont l&apos;intérêt ne se voit qu&apos;après des semaines d&apos;usage.</p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Idée de produit à vendre selon la saison</h3>
          <p>Certaines idées se vendent surtout à un moment précis de l&apos;année. Repère ces périodes dans ton univers et prépare-les en avance : il faut le temps de recevoir un échantillon, de faire tes photos et de publier tes vidéos avant que les gens commencent à chercher.</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Fin d&apos;année : cadeaux, décorations et objets à offrir, livrables avant les fêtes.</li>
            <li>Fin du printemps : fête des mères et fête des pères, jardin, balcon.</li>
            <li>Été : voyage, plage, fraîcheur et sorties en plein air.</li>
            <li>Rentrée : bureau, organisation, sacs et reprise du sport.</li>
          </ul>
          <p>Pour ne pas dépendre d&apos;une seule période, associe une idée saisonnière à un produit qui se vend toute l&apos;année. Pour vérifier la courbe d&apos;une idée, lis comment <Link href="/questions/comment-savoir-si-un-produit-est-saisonnier" className="text-accent hover:underline">savoir si un produit est saisonnier</Link>.</p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Idée de produit à vendre : regarder ce qui s&apos;achète déjà</h3>
          <p>Les classements des meilleures ventes des grandes places de marché montrent, catégorie par catégorie, les types de produits que les gens achètent en ce moment. Retiens le besoin plutôt que la marque, lis les avis mitigés pour voir ce qui déçoit les acheteurs, puis vérifie que la recherche ne retombe pas. La méthode complète est dans nos guides <Link href="/questions/comment-trouver-une-idee-de-produit-avec-amazon" className="text-accent hover:underline">trouver une idée de produit avec Amazon</Link> et <Link href="/questions/comment-utiliser-google-trends-pour-trouver-un-produit" className="text-accent hover:underline">utiliser Google Trends pour trouver un produit</Link>.</p>
          <h3 className="pt-2 text-lg font-semibold text-fg">Tester un produit avant d&apos;y passer des semaines</h3>
          <p>Commande un échantillon, crée une fiche produit simple, publie trois ou quatre vidéos courtes du produit en action et regarde les réactions pendant une à deux semaines. Si personne ne réagit, change d&apos;abord d&apos;accroche ou de public avant de changer de produit. Pour les fêtes, vois aussi la <Link href="/classements/meilleurs-produits-a-vendre-noel" className="text-accent hover:underline">tier list des produits à vendre pour Noël</Link> et notre méthode pour <Link href="/blog/trouver-produit-gagnant-dropshipping" className="text-accent hover:underline">trouver un produit gagnant</Link>.</p>
          <p>Pour aller plus loin : les <Link href="/classements" className="text-accent hover:underline">classements de produits par univers</Link>, le guide <Link href="/blog/choisir-niche-ecommerce" className="text-accent hover:underline">choisir sa niche en e-commerce</Link>, ou directement le <Link href="/quiz" className="text-accent hover:underline">quiz qui te propose des produits selon ton profil</Link>.</p>
        </section>
        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Questions fréquentes</h2>
          <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {FAQ.map((f) => (
              <div key={f.q} className="py-4">
                <h3 className="font-semibold">{f.q}</h3>
                <p className="mt-1 text-[15px] text-fg-muted">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
        <KeyGuides exclude="/idees-produits" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      </Container>
    </>
  );
}
