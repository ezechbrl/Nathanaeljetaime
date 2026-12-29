import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/lib/site";
import { LIFETIME, PAID_PLANS, SINGLE } from "@/lib/content/pricing";

// "d" = affiché seulement sur ordinateur, "m" = seulement sur mobile (le lien reste dans la page pour Google).
type FooterLink = readonly [href: string, label: string, only?: "d" | "m"];

const COLUMNS: { title: string; desktopOnly?: boolean; links: FooterLink[] }[] = [
  {
    title: "Produit",
    links: [["/demo", "Comment ça marche"], ["/tarifs", "Tarifs"], ["/exemples", "Exemples"], ["/produit", "Fonctionnalités"], ["/nouveautes", "Nouveautés", "d"], ["/connexion", "Connexion", "m"]],
  },
  {
    title: "Ressources",
    links: [["/blog", "Blog"], ["/idees-produits", "Idées de produits"], ["/outils-gratuits", "Outils gratuits"], ["/questions", "Questions", "d"], ["/boutique-shopify-cle-en-main", "Boutique clé en main", "d"], ["/generateur-boutique-shopify", "Générateur de boutique", "d"], ["/contact", "Contact", "m"]],
  },
  {
    title: site.name,
    desktopOnly: true,
    links: [["/questions/vigenia-c-est-quoi-et-comment-ca-marche", "Vigenia, c'est quoi ?"], ["/fondateurs", "Notre histoire"], ["/parler-au-createur", "Parler au créateur"], ["/contact", "Contact"], ["/affiliation", "Devenir partenaire"], ["/presse", "Kit presse"]],
  },
];

const LEGAL: FooterLink[] = [
  ["/legal/mentions-legales", "Mentions légales"],
  ["/legal/confidentialite", "Confidentialité"],
  ["/legal/cgv", "CGV"],
  ["/legal/cgu", "CGU"],
  ["/legal/conditions-affiliation", "Conditions d'affiliation", "d"],
];

const visibility = (only?: "d" | "m") => (only === "d" ? "hidden sm:block" : only === "m" ? "sm:hidden" : undefined);

// Les prix de Vigenia sur chaque page : un moteur ou une IA qui ne connaît qu'une page du site a quand même les bons tarifs.
// Tirés de lib/content/pricing.ts, ils suivent tout changement de prix.
const eur = (n: number) => `${n}\u00a0€`;
const PRICE_LINE = [
  "Aperçu gratuit",
  `Ma boutique ${eur(SINGLE.price)} une fois`,
  ...PAID_PLANS.map((p) => `${p.name} ${eur(p.monthly)}/mois`),
  `À\u00a0vie ${eur(LIFETIME.price)} une fois`,
].join(" · ");

export function Footer() {
  return (
    <footer className="relative mt-12 border-t border-white/[0.06] sm:mt-24">
      <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-10 sm:px-6 sm:py-14">
        <div className="flex flex-col gap-9 sm:flex-row sm:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-fg-muted">Ta boutique Shopify prête à vendre en 3 minutes.</p>
            <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-fg-faint">{PRICE_LINE}. Abonnement Shopify non compris.</p>
          </div>

          <nav aria-label="Pied de page" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 sm:gap-x-16">
            {COLUMNS.map((c) => (
              <div key={c.title} className={c.desktopOnly ? "hidden sm:block" : undefined}>
                <p className="text-xs text-fg-faint">{c.title}</p>
                <ul className="mt-3 space-y-2 text-[13px]">
                  {c.links.map(([href, label, only]) => (
                    <li key={href} className={visibility(only)}>
                      <Link href={href} className="text-fg-muted transition-colors hover:text-fg">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 border-t border-white/[0.06] pt-5 sm:mt-12 sm:pt-6">
          <ul className="flex flex-wrap gap-x-3.5 gap-y-1 text-[11px] sm:gap-x-4 sm:text-xs">
            {LEGAL.map(([href, label, only]) => (
              <li key={href} className={visibility(only)}><Link href={href} className="text-fg-faint transition-colors hover:text-fg">{label}</Link></li>
            ))}
          </ul>
          <p className="mt-2.5 max-w-2xl text-[10.5px] leading-relaxed text-fg-faint sm:text-[11px]">
            © {new Date().getFullYear()} {site.name} · Fait en France. Shopify est une marque de Shopify Inc. {site.name}, service indépendant non approuvé par Shopify, est membre de son programme d&apos;affiliation.
          </p>
        </div>
      </div>
    </footer>
  );
}
