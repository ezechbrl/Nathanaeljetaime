import "server-only";
import { HttpError } from "./http";
import { LIFETIME } from "@/lib/content/pricing";
import { authClient, db, must } from "./supabase";

export type UserRow = {
  id: string;
  email: string;
  first_name: string;
  avatar_url: string | null;
  plan: "free" | "pro" | "agency";
  stripe_customer_id: string | null;
  referred_by: string | null;
  free_store_used?: boolean;
  waitlist_member?: boolean;
  shop_domain?: string | null;
  channel?: "shopify_app" | null; // arrivé par l'app Shopify (App Store) : paiement par Shopify
  created_at: string;
  // Paiement unique « Ma boutique » : accès comme un abonné Starter, pour cette boutique, jusqu'à cette date.
  single_until?: string | null;
  discount_percent?: number | null; // réduction personnelle sur les abonnements
  discount_until?: string | null;
  single_discount_until?: string | null; // réduction personnelle −10 % sur « Ma boutique » et « À vie »
  single_store_id?: string | null;
  single?: boolean; // calculé : achat « Ma boutique » encore valable (et pas d'abonnement)
  lifetime_since?: string | null; // achat « À vie »
  lifetime?: boolean; // calculé : « À vie » (sans abonnement)
  lite?: boolean; // calculé : « À vie » après ses 3 premiers mois (limites réduites)
};

// Utilisateur connecté (ou erreur 401). Crée sa fiche au premier passage (ex. connexion Google).
export async function requireUser(): Promise<UserRow & { email_verified: boolean }> {
  const supa = await authClient();
  const { data } = await supa.auth.getUser();
  const auth = data.user;
  if (!auth) throw new HttpError(401, "unauthenticated", "Connecte-toi pour continuer.");

  let row = must(await db().from("users").select("*").eq("id", auth.id).maybeSingle()) as UserRow | null;
  if (!row) {
    const meta = auth.user_metadata ?? {};
    row = must(
      await db()
        .from("users")
        .upsert({
          id: auth.id,
          email: auth.email ?? "",
          first_name: meta.first_name ?? meta.full_name?.split(" ")[0] ?? meta.name?.split(" ")[0] ?? "",
          avatar_url: meta.avatar_url ?? null,
          referred_by: meta.ref ?? null,
        })
        .select("*")
        .single(),
    ) as UserRow;
    if (row.referred_by) {
      await db().from("affiliate_events").insert({ code: row.referred_by, kind: "signup", referred_user_id: row.id });
      const { applyReferralSignup } = await import("./referral");
      await applyReferralSignup(row.id, row.referred_by);
    }
  }
  return { ...withSingle(row), email_verified: !!auth.email_confirmed_at };
}

// Achat « Ma boutique » encore valable : mêmes droits qu'un Starter pendant 7 jours (une seule boutique).
// « À vie » : droits Starter les 3 premiers mois, puis limites réduites (« lite »), sans fin.
export function withSingle<T extends UserRow>(row: T): T {
  if (row.plan === "free" && row.lifetime_since) {
    const full = new Date(row.lifetime_since);
    full.setMonth(full.getMonth() + LIFETIME.fullMonths);
    return { ...row, plan: "pro", lifetime: true, lite: Date.now() > full.getTime() };
  }
  if (row.plan === "free" && row.single_until && new Date(row.single_until).getTime() > Date.now()) return { ...row, plan: "pro", single: true };
  return row;
}

// Vérifie qu'une boutique appartient à l'utilisateur et la renvoie.
export async function ownedStore(userId: string, storeId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(storeId)) throw new HttpError(404, "not_found", "Boutique introuvable.");
  const row = must(await db().from("stores").select("*").eq("id", storeId).eq("user_id", userId).maybeSingle());
  if (!row) throw new HttpError(404, "not_found", "Boutique introuvable.");
  return row as StoreRow;
}

export type StoreRow = {
  id: string;
  single_paid_at?: string | null; // achetée une fois (« Ma boutique »)
  user_id: string;
  shop_connection_id: string | null;
  name: string;
  niche: string;
  language: string;
  mode: "start" | "link" | "recraft";
  status: "generating" | "locked" | "ready" | "publishing" | "published" | "failed";
  brief: string;
  teaser?: Record<string, unknown> | null;
  source_url: string | null;
  supplier_url?: string | null; // fournisseur relié (lien du produit)
  theme: Record<string, unknown>;
  plan: Record<string, unknown> | null;
  shopify: Record<string, unknown>;
  preview_url: string | null;
  live_url: string | null;
  created_at: string;
  updated_at: string;
};
