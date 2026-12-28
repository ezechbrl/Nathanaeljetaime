import "server-only";
import { avg, fetchViaScraper, type RawReview, type RawReviews } from "@/lib/fetch-product-page";
import type { Reviews } from "@/lib/store-schema";
import { translateReviews } from "./ai";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

// Avis AliExpress : la page produit n'en contient que la note, les avis détaillés viennent de l'API
// publique de la page « Avis » du produit. Lue en direct, puis via ScraperAPI si AliExpress bloque.
async function aliExpressReviews(productId: string): Promise<RawReviews | undefined> {
  const api = `https://feedback.aliexpress.com/pc/searchEvaluation.do?${new URLSearchParams({ productId, lang: "en_US", country: "FR", page: "1", pageSize: "50", filter: "all", sort: "complex_default" })}`;
  const direct = await fetch(api, { signal: AbortSignal.timeout(10_000), headers: { "user-agent": UA, referer: "https://www.aliexpress.com/", accept: "application/json" } })
    .then((r) => (r.ok ? r.text() : null)).catch(() => null);
  for (const body of [direct, direct?.trim().startsWith("{") ? null : await fetchViaScraper(api)]) {
    if (!body) continue;
    try {
      const data = JSON.parse(body)?.data;
      const list: any[] = data?.evaViewList ?? [];
      const stats = data?.productEvaluationStatistic ?? {};
      const items: RawReview[] = list.flatMap((r) => {
        const text = String(r.buyerTranslationFeedback || r.buyerFeedback || "").trim();
        const rating = Math.round(Number(r.buyerEval) / 20);
        if (text.length < 15 || !(rating >= 1 && rating <= 5)) return [];
        const name = String(r.buyerName ?? "").trim();
        return [{ author: !name || /aliexpress|shopper/i.test(name) ? "" : name, country: r.buyerCountry || undefined, rating, text, photo: [r.images ?? []].flat().find((u: unknown) => typeof u === "string") }];
      });
      const average = Number(stats.evarageStar ?? stats.averageStar);
      const total = Number(stats.totalNum ?? data?.totalNum);
      if (!items.length && !(average > 0)) continue;
      return { average: average >= 1 && average <= 5 ? average : avg(items), total: total > 0 ? total : items.length, items };
    } catch { /* réponse illisible : essai suivant */ }
  }
  return undefined;
}

// Photo d'un avis : seulement une vraie adresse d'image en https (les liens « //… » d'AliExpress sont complétés).
function photoUrl(u: unknown): string | undefined {
  if (typeof u !== "string") return undefined;
  const url = u.startsWith("//") ? `https:${u}` : u;
  return /^https:\/\/[^\s"'<>]+$/i.test(url) ? url : undefined;
}

// Avis réels des acheteurs du produit, chez le fournisseur : jamais inventés ni réécrits, seulement
// traduits dans la langue de la boutique, avec la photo de l'acheteur quand il en a publié une (demandé le 28 déc.).
export async function supplierReviews(opts: { url: string; fromPage?: RawReviews; storeId: string; language: string; userId: string }): Promise<Reviews | undefined> {
  const id = opts.url.match(/aliexpress\.[a-z.]+\/item\/(?:[^/]*\/)?(\d{6,})/i)?.[1];
  const found = (id ? await aliExpressReviews(id).catch(() => undefined) : undefined) ?? opts.fromPage;
  if (!found || (!found.items.length && found.total < 1)) return undefined;
  // Les meilleurs avis (4 et 5 étoiles), 8 au plus, ni trop courts ni trop longs (1 ou 2 phrases à l'affichage).
  const score = (r: RawReview) => r.rating + (r.text.length >= 40 && r.text.length <= 220 ? 1 : 0);
  const picked = found.items.filter((r) => r.rating >= 4).sort((a, b) => score(b) - score(a)).slice(0, 8);
  // Traduction impossible : on garde la note, sans afficher d'avis dans une autre langue.
  const texts = picked.length ? await translateReviews(picked.map((r) => r.text), opts.language, opts.userId).catch(() => null) : [];
  const items = await Promise.all((texts ? picked : []).map(async (r, i) => ({
    author: r.author || "",
    country: r.country,
    rating: r.rating,
    text: texts?.[i] ?? "",
    ...(photoUrl(r.photo) ? { photo: photoUrl(r.photo) } : {}),
  })));
  return { average: Math.round(found.average * 10) / 10, total: found.total, source: id ? "aliexpress" : new URL(opts.url).hostname, items: items.filter((r) => r.text) };
}
