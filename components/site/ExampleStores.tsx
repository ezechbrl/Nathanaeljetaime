import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { examplesFor } from "@/lib/content/showcase-extra";

// Vraies boutiques d'exemple créées avec Vigenia qui parlent du même produit ou du même univers que la page.
// Lien retour vers /exemples/[slug] (ces pages recevaient très peu de liens internes).
export function ExampleStores({ path, className = "mt-12" }: { path: string; className?: string }) {
  const list = examplesFor(path);
  if (!list.length) return null;
  return (
    <section className={className}>
      <h2 className="text-xl font-semibold">{list.length > 1 ? "Des boutiques de ce type créées avec Vigenia" : "Une boutique de ce type créée avec Vigenia"}</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {list.map((s) => (
          <li key={s.slug}>
            <Link href={`/exemples/${s.slug}`} className="flex h-full items-center gap-3 rounded-[14px] border border-white/10 bg-white/[0.03] p-3 text-[15px] text-fg transition-colors hover:border-white/25">
              {s.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.image} alt="" loading="lazy" width={48} height={48} className="h-12 w-12 shrink-0 rounded-[10px] object-cover" />
              ) : null}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{s.name}</span>
                <span className="block truncate text-sm text-fg-muted">{s.product} · {s.category}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-fg-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
