import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { isWaitlist } from "@/lib/launch";
import { db } from "@/lib/server/supabase";
import { PromptBox } from "./PromptBox";
import { LpDemo } from "./LpDemo";

// Nombre réel de boutiques créées (hors comptes de test du fondateur), relu avec la page (toutes les 10 min).
async function storesCount() {
  try {
    const { count } = await db().from("stores").select("id, users!inner(email)", { count: "exact", head: true }).neq("status", "failed")
      .not("users.email", "ilike", "ezechiel.barrellon%").not("users.email", "ilike", "zouzou.barrellon%");
    return count ?? 0;
  } catch { return 0; }
}

// Accueil, version courte (30 nov.) : pastille vraie, titre, une phrase, la zone pour créer, puis la démo.
export async function Hero() {
  const n = await storesCount();
  return (
    <section className="relative overflow-hidden pb-10 pt-20 sm:pt-32">
      {/* Fond vert profond avec une grande lueur douce en haut. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgb(20_110_80/0.45),transparent_70%)]" />
      <div className="relative mx-auto max-w-[900px] px-4 text-center sm:px-6">
        {n >= 10 && (
          <Reveal>
            <span className="mx-auto inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-black/30 py-1.5 pl-1.5 pr-4 text-[14px] text-white/85 backdrop-blur">
              <span className="flex -space-x-2">
                {["norde", "brume", "velaro"].map((s) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={s} src={`/showcase/${s}.jpg`} alt="" className="h-7 w-7 rounded-full border-2 border-[#0b1a15] object-cover" />
                ))}
              </span>
              {n} boutiques déjà créées avec Vigenia
            </span>
          </Reveal>
        )}
        <Reveal delay={80} as="h1" className="mx-auto mt-4 sm:mt-6 text-[clamp(2.5rem,1.4rem+3.8vw,4.6rem)] leading-[1.04] tracking-[-0.045em]">
          Ta boutique Shopify <span className="serif-accent accent-line pr-1">qui vend</span>, en 3 minutes
        </Reveal>
        <Reveal delay={160} as="p" className="mx-auto mt-5 max-w-[34rem] text-[16px] leading-relaxed text-fg-muted sm:text-lg">
          Colle le lien de ton produit ou décris ton idée. Textes, photos et design se créent tout seuls. <span className="text-white">Tu valides, tu vends.</span>
        </Reveal>
        <Reveal delay={240} className="mt-6 sm:mt-8">
          <div id="creer" className="scroll-mt-28"><PromptBox align="center" /></div>
          {/* Beaucoup de visiteurs (TikTok surtout) n'ont pas encore de produit : on leur montre qu'ils peuvent commencer quand même. */}
          {!isWaitlist && (
            <Link href="/quiz" className="mx-auto mt-3 block w-fit max-w-full rounded-2xl text-center border border-[#3dff9a]/35 bg-[#3dff9a]/[0.08] px-3.5 py-2 text-[13.5px] sm:text-[14px] font-medium text-white/90 transition-colors hover:border-[#3dff9a]/60 hover:text-white">
              💡 Pas d&apos;idée ? <span className="font-semibold text-[#3dff9a]">Trouve quoi vendre en 2 min →</span>
            </Link>
          )}
        </Reveal>
      </div>
      <div className="relative mt-14 px-4 sm:mt-20 sm:px-6">
        <Reveal delay={320}><LpDemo /></Reveal>
      </div>
    </section>
  );
}
