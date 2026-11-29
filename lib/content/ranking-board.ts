import type { BoardItem } from "@/components/site/TierBoard";
import { PRODUCT_PAGES, productSlug } from "./product-pages";
import { EXTRA_PRODUCTS } from "./product-pages-extra";
import type { Ranking } from "./rankings";
import { NICHES } from "@/lib/niches";

const ALL_PRODUCTS = [...PRODUCT_PAGES, ...EXTRA_PRODUCTS];
const prod = (name?: string) => (name ? ALL_PRODUCTS.find((p) => p.name === name) : undefined);
const briefOf = (name: string) => {
  const extra = EXTRA_PRODUCTS.find((x) => x.name === name);
  if (extra) return extra.brief;
  for (const n of NICHES) { const p = n.products.find(([pn]) => pn === name); if (p) return p[1]; }
  return name;
};

// Fiches de la tier list (site public et espace client) : raison, à qui, vidéo, à vérifier, liens.
// withCreate : ajoute un bouton « Créer ma boutique avec ce produit » (espace client).
export function boardItems(r: Ranking, withCreate = false): BoardItem[] {
  return r.items.map((i) => {
    const p = prod(i.product);
    return {
      id: productSlug(i.name), name: i.name, tier: i.tier,
      why: i.why || p?.why || "",
      audience: p && p.why !== i.why ? p.why : undefined, video: p?.video, watch: p?.watch,
      href: p ? `/vendre/${productSlug(p.name)}` : undefined,
      examples: i.examples?.map((e) => ({ name: e, href: prod(e) ? `/vendre/${productSlug(e)}` : undefined })),
      create: withCreate ? `/quiz?${new URLSearchParams({ mode: "describe", brief: i.product ? briefOf(i.product) : i.name })}` : undefined,
    };
  });
}
