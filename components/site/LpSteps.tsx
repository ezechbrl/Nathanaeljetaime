import { Check, MessageSquare } from "lucide-react";
import { ShopifyBag } from "./ShopifyBag";
import { LogoMark } from "@/components/ui/Logo";
import { Sequence } from "./Sequence";

// Accueil : comment ça marche, en 3 blocs (un visuel, l'étape, le titre, une phrase). Visuels faits avec de vraies boutiques Vigenia.
const card = "overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgb(20_60_46/0.55),rgb(8_22_17/0.8))] p-5 sm:p-8";
const pill = "inline-flex rounded-[12px] border border-[#3dff9a]/35 bg-[#3dff9a]/10 px-3.5 py-1.5 text-[14px] font-semibold text-[#3dff9a]";

function Step({ n, title, text, children }: { n: number; title: string; text: string; children: React.ReactNode }) {
  return (
    <article className={card}>
      <div className="rounded-[20px] border border-white/[0.07] bg-black/25 p-4 sm:p-6">{children}</div>
      <div className="mt-7 px-1 sm:px-2">
        <span className={pill}>Étape {n}</span>
        <h3 className="mt-4 text-[clamp(1.6rem,1.2rem+1.2vw,2.2rem)] font-semibold leading-tight tracking-[-0.03em]">{title}</h3>
        <p className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-fg-muted sm:text-[17px]">{text}</p>
      </div>
    </article>
  );
}

export function LpSteps() {
  return (
    <section className="px-4 py-20 sm:px-6 sm:py-28">
      <h2 className="mx-auto max-w-3xl text-center text-[clamp(2.2rem,1.4rem+3vw,3.6rem)] font-semibold leading-[1.05] tracking-[-0.04em]">Ta boutique Shopify <span className="serif-accent accent-line">en 3 étapes</span></h2>
      <div className="mx-auto mt-12 grid max-w-[1000px] gap-6">
        <Step n={1} title="Décris ton produit ou colle un lien" text="Une phrase suffit, ou le lien de ton produit chez ton fournisseur (AliExpress, CJ…). Pas d'idée ? Choisis dans nos idées de produits.">
          <Sequence every={1100} className="grid gap-3">
            <div className="ml-auto max-w-[88%] rounded-[16px] rounded-br-[4px] border border-white/10 bg-[#0f2a20] px-4 py-3">
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#3dff9a]">Ton idée</p>
              <p className="mt-1 text-[15px] text-white/90">Un blender nomade pour faire ses smoothies partout.</p>
            </div>
            <div className="flex items-center gap-2 text-[13px] text-fg-muted"><span className="h-2 w-2 animate-pulse rounded-full bg-[#3dff9a]" />Vigenia analyse ton marché, ta cible et tes concurrents…</div>
            <div className="flex max-w-[88%] items-center gap-3 rounded-[16px] rounded-bl-[4px] border border-[#3dff9a]/25 bg-black/40 p-2.5 pr-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/videos/lp-phone.jpg" alt="" width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 rounded-[10px] object-cover object-top" />
              <p className="text-[14px] text-white/90"><b>Pulpe</b> est prête : nom, couleurs, textes et photos ✓</p>
            </div>
          </Sequence>
        </Step>
        <Step n={2} title="L'IA crée toute ta boutique" text="Nom, couleurs, textes qui donnent envie d'acheter, photos pro, vrais avis clients et offres par lot. Tu regardes tout avant de payer : l'aperçu est gratuit.">
          <Sequence every={700} className="grid grid-cols-[1.45fr_1fr] items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/showcase/norde-store.jpg" alt="Accueil de la boutique Nordé, créée avec Vigenia" loading="lazy" className="w-full rounded-[12px] border border-white/10" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/showcase/pulpe-product.png" alt="Fiche produit de la boutique Pulpe, créée avec Vigenia" loading="lazy" className="aspect-[9/14] w-full rounded-[12px] border border-white/10 object-cover object-top" />
          </Sequence>
        </Step>
        <Step n={3} title="Publie sur Shopify, puis améliore en parlant à l'IA" text="Ta boutique s'installe sur ton propre compte Shopify, guidé pas à pas. Ensuite, tu changes ce que tu veux en une phrase : un texte, une photo, une section.">
          {/* Comme un vrai branchement : Shopify en haut à gauche, Vigenia en bas à droite, reliés par un chemin pointillé qui avance. */}
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/45">Connexion boutique</p>
          <div className="relative mt-4 h-[190px] sm:h-[210px]">
            <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 400 200" preserveAspectRatio="none">
              <path d="M70 40 H200 V160 H330" fill="none" stroke="#3dff9a" strokeWidth="3" strokeDasharray="12 9" vectorEffect="non-scaling-stroke" className="[animation:dash-path_1.2s_linear_infinite]" />
            </svg>
            <span className="absolute left-0 top-0 grid justify-items-center gap-2 text-[13px] text-fg-muted"><span className="grid h-[76px] w-[76px] place-items-center rounded-[20px] bg-white shadow-lg"><ShopifyBag className="h-11 w-11" /></span>Shopify</span>
            <span className="absolute bottom-0 right-0 grid justify-items-center gap-2 text-[13px] text-fg-muted"><span className="grid h-[76px] w-[76px] place-items-center rounded-[20px] border border-[#3dff9a]/30 bg-[#0f2a20] shadow-[0_0_30px_-8px_rgb(61_255_154/0.6)]"><LogoMark className="h-11 w-11" /></span>Vigenia</span>
          </div>
          <Sequence every={1000} className="mt-5 grid gap-2">
            <p className="flex items-center gap-2 text-[14px] text-fg-muted"><span className="h-2.5 w-2.5 rounded-full bg-[#3dff9a] shadow-[0_0_8px_#3dff9a]" />Boutique Shopify connectée</p>
            <p className="ml-auto flex w-fit max-w-full items-center gap-2 rounded-[12px] border border-white/10 bg-black/30 px-3.5 py-2.5 text-[14px]"><MessageSquare className="h-4 w-4 shrink-0 text-fg-muted" />Ajoute une section avis clients sur l'accueil</p>
            <p className="flex w-fit items-center gap-2 rounded-full border border-[#3dff9a]/30 bg-[#3dff9a]/10 px-3.5 py-2 text-[14px] text-white">Section ajoutée <Check className="h-4 w-4 text-[#3dff9a]" /></p>
          </Sequence>
        </Step>
      </div>
    </section>
  );
}
