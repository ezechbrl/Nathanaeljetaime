import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { db } from "./supabase";

// À quoi sert la dépense (aperçu gratuit, recommandations du matin…), pour que Ventes sépare les coûts.
export type CostPurpose = "apercu" | "recommandations";
const purposeStore = new AsyncLocalStorage<CostPurpose>();
export const withCostPurpose = <T>(purpose: CostPurpose, fn: () => Promise<T>) => purposeStore.run(purpose, fn);

// Coût de chaque appel d'IA (Anthropic : calculé d'après l'usage réel ; fal.ai : estimé selon le modèle),
// pour afficher dans Ventes ce que coûtent les aperçus et les boutiques. Ne bloque jamais l'appel.
export function logCost(provider: "anthropic" | "fal", model: string, usdMicros: number, estimated = false) {
  if (!(usdMicros > 0)) return;
  void Promise.resolve(db().from("ai_costs").insert({ provider, model, usd_micros: Math.round(usdMicros), estimated, purpose: purposeStore.getStore() ?? null }))
    .then(() => {}, (e) => console.warn("Coût IA non enregistré", e));
}

// Prix en dollars par million de tokens (tarifs publics Anthropic, novembre 2026).
const ANTHROPIC: Record<string, { input: number; output: number; cacheWrite: number; cacheRead: number }> = {
  "claude-opus-5-5": { input: 4, output: 20, cacheWrite: 5, cacheRead: 0.2 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheWrite: 0.125, cacheRead: 0.01 },
};
type Usage = { input_tokens: number; output_tokens: number; cache_creation_input_tokens?: number | null; cache_read_input_tokens?: number | null };
export function anthropicUsdMicros(model: string, u: Usage) {
  const p = ANTHROPIC[model] ?? ANTHROPIC["claude-opus-5-5"];
  return u.input_tokens * p.input + u.output_tokens * p.output + (u.cache_creation_input_tokens ?? 0) * p.cacheWrite + (u.cache_read_input_tokens ?? 0) * p.cacheRead;
}

// fal.ai n'envoie pas le prix de chaque image : estimation par modèle (à recaler avec les vraies recharges).
const FAL_USD: Record<string, number> = {
  "fal-ai/flux/dev": 0.025,
  "fal-ai/flux/schnell": 0.003,
  "fal-ai/flux-pro/v1.1": 0.04,
  "fal-ai/nano-banana/edit": 0.039,
  "fal-ai/flux-pro/kontext": 0.04,
  "fal-ai/flux-kontext/dev": 0.025,
};
export const falUsdMicros = (model: string) => (FAL_USD[model] ?? 0.04) * 1_000_000;
