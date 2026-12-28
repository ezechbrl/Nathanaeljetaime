import { QUESTIONS, type Question } from "./questions";
import { GLOSSARY, type Term } from "./glossary";
import { POSTS, type BlogPost } from "./blog";

// Maillage interne automatique : pour chaque page, les pages qui parlent vraiment du même sujet
// (mots communs pondérés par leur rareté), plus deux voisines de la même catégorie pour que chaque
// question reçoive des liens. Calculé une seule fois au moment de la construction du site.

const STOP = new Set(("les des une pour par sur dans avec sans cette ces son ses mon mes ton tes leur leurs qui que quoi quel quelle quels quelles " +
  "comment combien pourquoi est sont faut peut peuvent faire avoir etre plus moins tout tous toute toutes pas comme mais donc car quand bien tres aussi " +
  "encore deja entre vers chez apres avant elle ils elles nous vous notre votre nos vos aux du de la le un et ou en ne se sa ta ma on il ont fait sait " +
  "doit doivent quoi lequel laquelle lesquels ceux celle celles cela ceci ici sous tant trop peu fois chaque autre autres meme memes alors ainsi").split(" "));

export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const tokens = (s: string) => norm(s).split(" ").filter((w) => w.length >= 3 && !STOP.has(w)).map((w) => (w.length > 4 && /[sx]$/.test(w) ? w.slice(0, -1) : w));

type Vec = Map<string, number>;

function bag(parts: [string, number][]): Map<string, number> {
  const m = new Map<string, number>();
  for (const [text, w] of parts) for (const t of tokens(text)) m.set(t, Math.max(m.get(t) ?? 0, w));
  return m;
}

const firstWords = (s: string, n: number) => s.split(/\s+/).slice(0, n).join(" ");

// Rareté de chaque mot sur l'ensemble des pages (questions, lexique, blog) : un mot présent partout ne compte presque pas.
let idfCache: Map<string, number> | null = null;
function idf(): Map<string, number> {
  if (idfCache) return idfCache;
  const docs = [...QUESTIONS.map(qBag), ...GLOSSARY.map(tBag), ...POSTS.map(pBag)];
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  idfCache = new Map([...df].map(([t, n]) => [t, Math.log(1 + docs.length / n)]));
  return idfCache;
}

const qBag = (x: Question) => bag([[x.q, 3], [x.title ?? "", 2], [firstWords(x.a, 60), 1]]);
const tBag = (t: Term) => bag([[t.term, 3], [t.def, 1]]);
const pBag = (p: BlogPost) => bag([[p.title, 3], [p.seoTitle ?? "", 2], [p.excerpt, 1], [p.sections.map((s) => s.heading ?? "").join(" "), 1]]);

function vec(b: Map<string, number>): Vec {
  const w = idf(), v: Vec = new Map();
  let n = 0;
  for (const [t, x] of b) { const y = x * (w.get(t) ?? 0); v.set(t, y); n += y * y; }
  n = Math.sqrt(n) || 1;
  for (const [t, y] of v) v.set(t, y / n);
  return v;
}

const dot = (a: Vec, b: Vec) => { let s = 0; const [p, q] = a.size < b.size ? [a, b] : [b, a]; for (const [t, x] of p) { const y = q.get(t); if (y) s += x * y; } return s; };

let qVecs: Vec[] | null = null;
const questionVecs = () => (qVecs ??= QUESTIONS.map((x) => vec(qBag(x))));

function topQuestions(v: Vec, n: number, skip: Set<number>, min = 0.06): number[] {
  return questionVecs().map((w, i) => [i, skip.has(i) ? -1 : dot(v, w)] as const).filter(([, s]) => s >= min).sort((a, b) => b[1] - a[1]).slice(0, n).map(([i]) => i);
}

/** Questions proches d'une question : les plus semblables, puis deux voisines de sa catégorie (chaque page reçoit ainsi des liens). */
export function relatedQuestions(x: Question, n = 8): Question[] {
  const i = QUESTIONS.indexOf(x);
  const skip = new Set<number>([i]);
  QUESTIONS.forEach((o, j) => { if (o.q === x.q) skip.add(j); });
  const v = questionVecs()[i] ?? vec(qBag(x));
  const picked = topQuestions(v, n - 2, skip);
  // Deux voisines dans la catégorie (la suivante et celle d'après) : chaque question est ainsi citée par ses deux précédentes.
  const cat = QUESTIONS.map((o, j) => [o, j] as const).filter(([o]) => o.cat === x.cat);
  const k = cat.findIndex(([, j]) => j === i);
  let added = 0;
  for (let s = 1; s < cat.length && added < 2 && picked.length < n; s++) {
    const j = cat[(k + s) % cat.length][1];
    if (!skip.has(j) && !picked.includes(j)) { picked.push(j); added++; }
  }
  for (const j of topQuestions(v, n * 2, skip, 0)) { if (picked.length >= n) break; if (!picked.includes(j)) picked.push(j); }
  return picked.slice(0, n).map((j) => QUESTIONS[j]);
}

// Mots du lexique cités dans une page : on relie la page à leur définition.
// Mots ambigus (« avoir », « section »…) ou présents presque partout (« Shopify ») : jamais reliés automatiquement.
const NO_AUTO = new Set(["avoir", "section", "engagement", "visiteur", "personnalisation", "shopify"]);
let termIndex: { t: Term; n: string; df: number }[] | null = null;
function terms() {
  if (termIndex) return termIndex;
  const texts = QUESTIONS.map((x) => ` ${norm(questionText(x))} `);
  termIndex = GLOSSARY.map((t) => ({ t, n: norm(t.term), df: 0 })).filter((x) => x.n.length >= 4 && !NO_AUTO.has(x.n));
  for (const x of termIndex) x.df = texts.filter((tx) => has(tx, x.n)).length;
  termIndex = termIndex.filter((x) => x.df <= QUESTIONS.length * 0.35);
  return termIndex;
}
const questionText = (x: Question) => [x.q, x.a, ...(x.details ?? []).map((d) => `${d.h} ${d.p}`), ...(x.steps ?? []), ...(x.tips ?? [])].join(" ");

function has(text: string, n: string) { return text.includes(` ${n} `) || text.includes(` ${n}s `) || text.includes(` ${n}x `); }

/** Mots du lexique présents dans la question (titre d'abord, puis réponse, puis détails). */
export function termsInQuestion(x: Question, max = 5): Term[] {
  const q = ` ${norm(x.q)} `, a = ` ${norm(x.a)} `, rest = ` ${norm([...(x.details ?? []).map((d) => `${d.h} ${d.p}`), ...(x.steps ?? []), ...(x.tips ?? [])].join(" "))} `;
  // Les mots du titre d'abord, puis les plus précis (les moins répandus sur le site).
  return terms().map(({ t, n, df }) => [t, has(q, n) ? 3 : has(a, n) ? 2 : has(rest, n) ? 1 : 0, df] as const)
    .filter(([, s]) => s > 0).sort((p, r) => r[1] - p[1] || p[2] - r[2]).slice(0, max).map(([t]) => t);
}

/** Questions qui parlent d'un mot du lexique : celles qui le citent dans leur titre, puis les plus proches. */
export function questionsForTerm(t: Term, n = 6): Question[] {
  const nt = norm(t.term);
  const inTitle = nt.length >= 4 ? QUESTIONS.map((x, i) => [i, ` ${norm(x.q)} `] as const).filter(([, q]) => has(q, nt)).map(([i]) => i) : [];
  const picked = inTitle.slice(0, n);
  const v = vec(tBag(t));
  for (const j of topQuestions(v, n * 2, new Set(picked), 0.1)) { if (picked.length >= n) break; picked.push(j); }
  // Mot rare : on garde au moins trois questions proches, même un peu moins liées.
  if (picked.length < 3) for (const j of topQuestions(v, 6, new Set(picked), 0.05)) { if (picked.length >= 3) break; picked.push(j); }
  return picked.slice(0, n).map((j) => QUESTIONS[j]);
}

/** Articles et questions proches d'un article de blog. */
export function relatedPosts(p: BlogPost, n = 2): BlogPost[] {
  const v = vec(pBag(p));
  return POSTS.filter((o) => o.slug !== p.slug).map((o) => [o, dot(v, vec(pBag(o)))] as const).sort((a, b) => b[1] - a[1]).slice(0, n).map(([o]) => o);
}

export function questionsForPost(p: BlogPost, n = 6): Question[] {
  return topQuestions(vec(pBag(p)), n, new Set()).map((j) => QUESTIONS[j]);
}
