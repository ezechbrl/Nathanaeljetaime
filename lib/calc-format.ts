// Petits outils de calcul et d'affichage partagés par les calculateurs gratuits (marge, prix de vente).
export const num = (v: string) => {
  const n = Number.parseFloat(v.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
export const fr = (n: number, digits = 2) => n.toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const eur = (n: number) => `${fr(n)} €`;
export const pct = (n: number) => `${fr(n, 1)} %`;
