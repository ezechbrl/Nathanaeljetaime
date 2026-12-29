import type { Metadata } from "next";
import { crumbLd } from "./crumbs";

// Page qui regroupe d'autres pages (accueil d'une rubrique) : CollectionPage avec la liste de ses pages, et fil d'Ariane.
// crumb : nom court dans le fil d'Ariane ; items : [nom, chemin] des pages listées (vide pour une très longue liste).
export function hubLd(crumb: string, path: string, meta: Metadata, items: [string, string][] = []) {
  const url = `https://vigenia.com${path}`;
  const page = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    name: typeof meta.title === "string" ? meta.title : crumb,
    description: meta.description ?? undefined,
    url,
    inLanguage: "fr-FR",
    isPartOf: { "@id": "https://vigenia.com/#site" },
    ...(items.length ? { mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, url: `https://vigenia.com${p}` })) } } : {}),
  };
  return [page, crumbLd([[crumb, path]])];
}
