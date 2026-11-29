import "server-only";
import { formatMoney } from "@/lib/format";
import { env } from "./env";
import { notifyOwner } from "./notify";
import { db, must } from "./supabase";

// Parrainage client : chaque client a son lien (vigenia.com/r/<code>, le même lien que l'affiliation).
// L'ami parrainé a −15 % sur son abonnement pendant 30 jours ; le parrain gagne 1 mois offert
// dès que l'ami paie pour la première fois (abonnement ou « Ma boutique »).
export const REFERRAL = { friendPercent: 15, friendDays: 30 };

const clean = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "").slice(0, 12);

export async function referralCodeFor(user: { id: string; first_name: string; email: string }) {
  const row = must(await db().from("referral_codes").select("code").eq("user_id", user.id).maybeSingle()) as { code: string } | null;
  if (row) return row.code;
  const base = clean(user.first_name) || clean(user.email.split("@")[0]) || "ami";
  for (let i = 0; i < 5; i++) {
    const code = `${base}-${Math.random().toString(36).slice(2, 6)}`;
    const { error } = await db().from("referral_codes").insert({ user_id: user.id, code });
    if (!error) return code;
  }
  throw new Error("Code de parrainage impossible à créer");
}

export async function referralFor(user: { id: string; first_name: string; email: string }) {
  const code = await referralCodeFor(user);
  const [{ count: friends }, rewards] = await Promise.all([
    db().from("users").select("id", { count: "exact", head: true }).eq("referred_by", code),
    db().from("referral_rewards").select("status, created_at").eq("referrer_id", user.id).order("created_at", { ascending: false }),
  ]);
  const list = (rewards.data ?? []) as { status: string; created_at: string }[];
  return { code, link: `${env.appUrl()}/r/${code}`, friends: friends ?? 0, paid: list.length, rewards: list.map((r) => ({ status: r.status, at: r.created_at })) };
}

// Inscription avec un code de parrainage client : −15 % pour l'ami (s'il n'a pas déjà une réduction).
export async function applyReferralSignup(userId: string, code: string | null | undefined) {
  if (!code) return;
  try {
    const owner = must(await db().from("referral_codes").select("user_id").eq("code", code.toLowerCase()).maybeSingle()) as { user_id: string } | null;
    if (!owner || owner.user_id === userId) return;
    const until = new Date(Date.now() + REFERRAL.friendDays * 86_400_000).toISOString();
    await db().from("users").update({ discount_percent: REFERRAL.friendPercent, discount_until: until }).eq("id", userId).is("discount_percent", null);
  } catch (e) {
    console.warn("Parrainage (inscription)", e);
  }
}

// Premier paiement d'un ami parrainé : 1 mois offert au parrain (sur Stripe s'il est abonné), une seule fois par ami.
export async function referralPaid(userId: string, amountCents: number) {
  try {
    const u = must(await db().from("users").select("email, referred_by").eq("id", userId).maybeSingle()) as { email: string; referred_by: string | null } | null;
    if (!u?.referred_by) return;
    const owner = must(await db().from("referral_codes").select("user_id, users(email)").eq("code", u.referred_by).maybeSingle()) as { user_id: string; users: { email: string } | null } | null;
    if (!owner || owner.user_id === userId) return;
    const { error: seen } = await db().from("referral_rewards").insert({ referrer_id: owner.user_id, referred_id: userId, code: u.referred_by, status: "pending", amount_cents: amountCents });
    if (seen) return; // déjà récompensé pour cet ami
    const sub = must(await db().from("subscriptions").select("stripe_subscription_id, status, test, cancel_at_period_end, plan").eq("user_id", owner.user_id).maybeSingle()) as { stripe_subscription_id: string | null; status: string; test: boolean; cancel_at_period_end: boolean | null; plan: string } | null;
    let status = "manual";
    if (sub?.stripe_subscription_id && sub.status === "active" && sub.plan !== "free" && !sub.test && !sub.cancel_at_period_end) {
      try {
        const { stripe } = await import("./stripe-billing");
        const coupon = await stripe().coupons.create({ percent_off: 100, duration: "once", name: "Parrainage : 1 mois offert" });
        await stripe().subscriptions.update(sub.stripe_subscription_id, { discounts: [{ coupon: coupon.id }] });
        status = "applied";
      } catch (e) {
        console.warn("Parrainage : mois offert non appliqué", e);
      }
    }
    await db().from("referral_rewards").update({ status }).eq("referred_id", userId);
    const who = owner.users?.email ?? "un client";
    await notifyOwner("🎁 Parrainage", `${u.email} a payé (${formatMoney(amountCents, "EUR")}) grâce au lien de ${who}. ${status === "applied" ? "Son prochain mois est offert automatiquement." : "Il n'a pas d'abonnement actif : offre-lui un mois à la main."}`).catch(() => {});
  } catch (e) {
    console.warn("Parrainage (paiement)", e);
  }
}
