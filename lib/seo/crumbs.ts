// Fil d'Ariane en données structurées (BreadcrumbList) pour Google et Bing : Accueil › section › page.
// items : [nom, chemin] après l'accueil, du plus général au plus précis.
export function crumbLd(items: [string, string][]) {
  const all: [string, string][] = [["Accueil", ""], ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `https://vigenia.com${path}` })),
  };
}
