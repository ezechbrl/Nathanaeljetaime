import { contrast, mixHex } from "@/lib/store-style";

// Couleurs d'une boutique tirées de la couleur de son produit (méthode « pipette ») :
// - le bouton prend la couleur du produit ;
// - les textes, la même teinte très foncée (luminosité divisée par 4) ;
// - le fond, la même teinte très claire (luminosité 100 − L/10).
// Ex. un produit rose vif #DA0385 (luminosité 43) → textes à 11, fond à 96.
// Un produit noir, blanc, gris, argenté ou transparent ne donne pas de palette : la boutique garde celle de l'IA.

type Rgb = [number, number, number];
type Palette = { accent: string; primary: string; background: string };

const toRgb = (hex: string): Rgb => {
  const h = hex.replace("#", "").padEnd(6, "0");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) || 0) as Rgb;
};
const toHex = (c: number[]) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;

export function rgbToHsl([r, g, b]: number[]): Rgb {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h * 60, s * 100, l * 100];
}

export function hslToHex(h: number, s: number, l: number) {
  const S = s / 100, L = l / 100, a = S * Math.min(L, 1 - L);
  const f = (n: number) => { const k = (n + h / 30) % 12; return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return toHex([f(0), f(8), f(4)].map((v) => v * 255));
}

// Espace OKLab : la « quantité de couleur » (chroma) y suit ce que l'œil voit, au clair comme au foncé.
const lin = (c: number) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
function oklab([r, g, b]: number[]): Rgb {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

const CHROMA = 0.05; // en dessous : noir, blanc, gris, beige très pâle

export const isNeutral = (hex: string) => { const [, a, b] = oklab(toRgb(hex)); return Math.hypot(a, b) < CHROMA; };

// Palette de la boutique à partir de la couleur du produit, ou null si le produit est neutre.
export function productPalette(hex: string): Palette | null {
  if (!/^#[0-9a-f]{6}$/i.test(hex) || isNeutral(hex)) return null;
  const [h, s, l] = rgbToHsl(toRgb(hex));
  // Bouton : la couleur exacte du produit, sauf un pastel presque blanc ou un ton presque noir.
  const L = Math.min(78, Math.max(16, l));
  const primary = hslToHex(h, Math.min(s, 65), Math.min(16, Math.max(7, L / 4)));
  const background = hslToHex(h, Math.min(s, 70), Math.min(98, Math.max(92, 100 - L / 10)));
  // Produit pâle (saumon, pêche, moutarde…) : bouton un ton plus profond, dans la même teinte, pour qu'il se
  // détache du fond et que les petits textes de cette couleur (« Économise… ») restent lisibles.
  let accent = L === l ? hex.toLowerCase() : hslToHex(h, s, L);
  for (let i = 0; i < 10 && contrast(accent, background) < 3; i++) accent = mixHex(accent, primary, 0.12);
  return { accent, primary, background };
}

// Couleur principale d'un produit photographié seul sur un fond uni (packshot), à partir de ses pixels
// (RVB, ligne par ligne, image réduite). Le fond part des bords de l'image et s'étend de proche en proche
// (un fond en dégradé reste du fond) ; parmi les pixels du produit, on garde la teinte la plus présente.
// Renvoie null si le produit est trop petit ou surtout neutre (noir, blanc, gris, transparent).
export function dominantColor(px: ArrayLike<number>, width: number, height: number): string | null {
  const N = width * height;
  const lab = Array.from({ length: N }, (_, i) => oklab([px[i * 3], px[i * 3 + 1], px[i * 3 + 2]]));
  const dist = (p: Rgb, q: Rgb) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const bg = new Uint8Array(N);
  const queue: number[] = [];
  for (let x = 0; x < width; x++) queue.push(x, (height - 1) * width + x);
  for (let y = 1; y < height - 1; y++) queue.push(y * width, y * width + width - 1);
  for (const i of queue) bg[i] = 1;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k], x = i % width, y = (i / width) | 0;
    for (const j of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, y > 0 ? i - width : -1, y < height - 1 ? i + width : -1]) {
      if (j >= 0 && !bg[j] && dist(lab[i], lab[j]) < 0.03) { bg[j] = 1; queue.push(j); }
    }
  }
  // Teinte moyenne du fond : une ombre portée a la même teinte que lui, à peine plus soutenue.
  let bgN = 0;
  const bgMean = [0, 0, 0];
  for (let i = 0; i < N; i++) if (bg[i]) { bgN++; lab[i].forEach((v, k) => { bgMean[k] += v; }); }
  const [bgA, bgB] = [bgMean[1] / Math.max(bgN, 1), bgMean[2] / Math.max(bgN, 1)];
  const bgC = Math.hypot(bgA, bgB);
  const shadow = (a: number, b: number) => {
    if (bgC < 0.02) return false;
    const gap = Math.abs((((Math.atan2(b, a) - Math.atan2(bgB, bgA)) * 180) / Math.PI + 540) % 360 - 180);
    return gap < 35 && Math.hypot(a, b) < bgC + 0.04;
  };
  const BINS = 18;
  const bins: number[][] = Array.from({ length: BINS }, () => []);
  let product = 0;
  let colored = 0;
  for (let i = 0; i < N; i++) {
    if (bg[i]) continue;
    product++;
    const [L, a, b] = lab[i];
    if (Math.hypot(a, b) < CHROMA || L < 0.2 || L > 0.96 || shadow(a, b)) continue; // gris, reflets, ombres
    colored++;
    bins[Math.floor((((Math.atan2(b, a) * 180) / Math.PI + 360) % 360) / (360 / BINS)) % BINS].push(i);
  }
  if (product < N * 0.02 || colored < product * 0.2) return null;
  // Teinte dominante (avec ses deux voisines, pour ne pas couper une couleur en deux).
  const score = (i: number) => bins[i].length + 0.5 * (bins[(i + 1) % BINS].length + bins[(i + BINS - 1) % BINS].length);
  let best = 0;
  for (let i = 1; i < BINS; i++) if (score(i) > score(best)) best = i;
  // Comme une pipette posée sur le produit : la moitié la plus colorée de ses pixels (sans les bords flous).
  const chroma = (i: number) => Math.hypot(lab[i][1], lab[i][2]);
  const pick = [best, (best + 1) % BINS, (best + BINS - 1) % BINS].flatMap((i) => bins[i]).sort((p, q) => chroma(q) - chroma(p));
  const top = pick.slice(0, Math.max(1, Math.ceil(pick.length / 2)));
  return toHex([0, 1, 2].map((k) => top.reduce((t, i) => t + px[i * 3 + k], 0) / top.length));
}
