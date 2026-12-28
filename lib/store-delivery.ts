import type { StorePlan } from "@/lib/store-schema";

// Délai de livraison en jours ouvrés, seulement s'il est écrit dans la boutique (offres, bandeau, rubriques produit,
// FAQ) : « livraison en 7 à 12 jours », « delivered in 5-8 days », « livraison en 48 h »… Jamais deviné.
// Sert à afficher « chez toi entre le … et le … » sur la fiche produit ; sans délai écrit, rien n'est affiché.
const DELIVER = /livr|deliver|recei|reçoi|reçu|recevr|arriv|entreg|recib|llega|liefer|zugestellt|consegn|ricev|bezorg|ontvang|receb|chega/i;
// « Expédié sous 24 h » parle de l'envoi, pas de l'arrivée chez le client.
const DISPATCH = /expédi|exp[ée]di|ship(?:ped|s)? (?:within|in)|dispatch|versand|verschickt|envi(?:ado|amos)|spedi|verzonden|verstuurd/i;
const NOT = /retour|return|rembours|refund|garanti|devol|rückgabe|reso\b|essai|essayer|trial|satisf|avis|rétract|retract|withdraw|widerruf|échang|exchang|répond|repl|support/i;
const DELAY = /délai|delai|delay|takes|compte[rz]?|allow|plazo|lieferzeit|tempi|levertijd|prazo/i;
const DAYS = "(?:(?:business|working)\\s+)?(?:jours?|j\\b|days?|días?|dias?|tagen?|werktagen?|giorni|dagen|werkdagen)";
const RANGE = new RegExp(`(\\d{1,2})\\s*(?:à|a|-|–|to|bis|tot|e|y|al)\\s*(\\d{1,2})\\s*${DAYS}`, "i");
const ONE = new RegExp(`\\b(?:en|in|sous|within|under|innerhalb von|entro|binnen|em)\\s*(\\d{1,2})\\s*${DAYS}`, "i");
const HOURS = /\b(24|48|72)\s*h\b/i;

export function deliveryWindow(plan: Pick<StorePlan, "faq" | "product" | "strategy"> & { homepage?: { announcements?: string[] } }): { min: number; max: number } | null {
  const texts = [
    ...(plan.strategy?.offers ?? []),
    ...(plan.homepage?.announcements ?? []),
    ...(plan.product?.details ?? []).map((d) => `${d.title}. ${d.html.replace(/<[^>]+>/g, " ")}`),
    ...(plan.faq ?? []).map((f) => `${f.question} ${f.answer}`),
  ];
  for (const t of texts) {
    if (!DELIVER.test(t) && !/délai|delai|delivery time|lieferzeit|plazo de entrega|prazo de entrega|tempi di consegna|levertijd/i.test(t)) continue;
    for (const sentence of t.split(/[.!?\n]+/)) {
      if (NOT.test(sentence) || !(DELIVER.test(sentence) || DELAY.test(sentence))) continue;
      const dispatch = DISPATCH.test(sentence);
      if (dispatch && !DELIVER.test(sentence)) continue;
      const r = sentence.match(RANGE);
      if (r) { const min = Number(r[1]), max = Number(r[2]); if (min >= 1 && max >= min && max <= 45) return { min, max }; }
      if (dispatch) continue;
      const o = sentence.match(ONE);
      if (o) { const max = Number(o[1]); if (max >= 1 && max <= 45) return { min: max, max }; }
      const h = sentence.match(HOURS);
      if (h) { const d = Number(h[1]) / 24; return { min: d, max: d }; }
    }
  }
  return null;
}
