// Longueurs conseillées (Bing Webmaster) : titre de 70 caractères au plus, « · Vigenia » compris ;
// description entre 120 et 160 caractères. Au-delà, le moteur coupe lui-même au milieu d'un mot.

const SUFFIX = " · Vigenia"; // ajouté par le modèle de titre du site (app/layout.tsx)
const TITLE_MAX = 70;

// Premier titre qui tient avec « · Vigenia », sinon le premier qui tient seul, sinon le plus court proposé.
export function fitTitle(...candidates: string[]): string | { absolute: string } {
  for (const c of candidates) if (c.length + SUFFIX.length <= TITLE_MAX) return c;
  for (const c of candidates) if (c.length <= TITLE_MAX) return { absolute: c };
  return { absolute: candidates.reduce((a, b) => (b.length < a.length ? b : a)) };
}

// Description de 160 caractères au plus : coupée à une fin de phrase (si elle garde au moins 120 caractères),
// sinon au dernier mot entier, avec « … ».
export function fitDescription(text: string, max = 160) {
  const s = text.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const head = s.slice(0, max + 1);
  const end = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("? "));
  if (end >= 119) return s.slice(0, end + 1);
  return `${s.slice(0, max - 1).replace(/[\s,;:(«-]+[^\s]*$/, "").replace(/[\s,;:(«-]+$/, "")}…`;
}
