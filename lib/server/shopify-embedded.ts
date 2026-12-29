import "server-only";
import { createHmac } from "crypto";
import { safeEqual } from "./crypto";
import { env } from "./env";
import { HttpError } from "./http";
import { registerUninstallWebhook, sealTokens, SHOP_RE, shopInfo, tokenRequest, type TokenResponse } from "./shopify";
import { db, must } from "./supabase";
import { withSingle, type UserRow } from "./auth";

// App Vigenia intégrée dans l'admin Shopify (App Store) : authentification par le jeton d'identité d'App Bridge,
// sans cookie tiers (règle 1.1.1). Le jeton est signé par Shopify avec le secret de l'app.

const b64url = (s: string) => Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");

// Vérifie le jeton d'identité (JWT HS256) et renvoie la boutique (xxx.myshopify.com).
export function verifyIdToken(token: string) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new HttpError(401, "unauthenticated", "Session Shopify invalide.");
  const [h, p, sig] = parts;
  const expected = createHmac("sha256", env.shopifySecret()).update(`${h}.${p}`).digest("base64url");
  if (!safeEqual(expected, sig)) throw new HttpError(401, "unauthenticated", "Session Shopify invalide.");
  const claims = JSON.parse(b64url(p).toString("utf8")) as { aud?: string; dest?: string; exp?: number; nbf?: number; sub?: string };
  const now = Date.now() / 1000;
  if (!claims.exp || claims.exp < now - 5 || (claims.nbf && claims.nbf > now + 5)) throw new HttpError(401, "unauthenticated", "Session Shopify expirée, recharge la page.");
  if (claims.aud !== env.shopifyKey()) throw new HttpError(401, "unauthenticated", "Session Shopify invalide.");
  const shop = String(claims.dest ?? "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (!SHOP_RE.test(shop)) throw new HttpError(401, "unauthenticated", "Session Shopify invalide.");
  return shop;
}

const bearer = (req: Request) => (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();

type Embedded = { shop: string; user: UserRow | null; connectionId: string | null };

// Marchand de l'app intégrée : sa boutique, et le compte Vigenia qui la possède.
// À la première ouverture (installation depuis l'App Store), le jeton d'identité est échangé contre un
// jeton d'accès hors ligne et un compte Vigenia est créé avec l'e-mail de la boutique.
export async function embeddedSession(req: Request): Promise<Embedded> {
  const idToken = bearer(req);
  const shop = verifyIdToken(idToken);
  let conn = must(await db().from("shop_connections").select("id, user_id, access_token_encrypted, status").eq("shop_domain", shop).order("updated_at", { ascending: false }).limit(1).maybeSingle()) as { id: string; user_id: string; access_token_encrypted: string | null; status: string } | null;

  if (!conn || conn.status !== "active" || !conn.access_token_encrypted) {
    const tokens = await tokenRequest(shop, {
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: idToken,
      subject_token_type: "urn:ietf:params:oauth:token-type:id_token",
      requested_token_type: "urn:shopify:params:oauth:token-type:offline-access-token",
      expiring: "1",
    });
    const info = await shopInfo(shop, tokens.access_token);
    let userId = conn?.user_id ?? null;
    if (!userId) {
      const firstName = info.shopOwnerName?.split(" ")[0] ?? "";
      const { data, error } = await db().auth.admin.createUser({ email: info.email, email_confirm: true, user_metadata: { first_name: firstName } });
      if (!error) {
        userId = data.user.id;
        await db().from("users").upsert({ id: userId, email: info.email, first_name: firstName, channel: "shopify_app", shop_domain: shop });
      } else {
        // Un compte Vigenia existe déjà avec l'e-mail de la boutique (ex. 2e boutique du même marchand) : on ne l'ouvre
        // pas sur la seule foi de cet e-mail, que personne n'a vérifié. On demande à Shopify qui ouvre l'app : si
        // Shopify a vérifié son e-mail, c'est une preuve suffisante (comme un code reçu par e-mail).
        userId = await verifiedStaffAccount(shop, idToken);
        // Sans e-mail vérifié : le marchand se connecte à Vigenia puis relie sa boutique.
        if (!userId) return { shop, user: null, connectionId: null };
      }
    }
    const row = must(await db().from("shop_connections").upsert(
      { user_id: userId, shop_domain: shop, shop_name: info.name, shopify_plan: info.planName, access_token_encrypted: sealTokens(tokens), scopes: tokens.scope, status: "active", updated_at: new Date().toISOString() },
      { onConflict: "user_id,shop_domain" },
    ).select("id, user_id, access_token_encrypted, status").single()) as typeof conn;
    conn = row;
    await registerUninstallWebhook(shop, tokens.access_token).catch(() => {});
  }
  const user = must(await db().from("users").select("*").eq("id", conn!.user_id).maybeSingle()) as UserRow | null;
  return { shop, user: user ? withSingle(user) : null, connectionId: conn!.id };
}

// Compte Vigenia de la personne qui ouvre l'app, d'après son e-mail vérifié par Shopify (jeton en ligne : la doc
// Shopify dit de ne se fier à associated_user.email que si email_verified est vrai). Compte existant avec cet e-mail,
// sinon compte créé avec lui. Null si Shopify n'a pas vérifié l'e-mail ou refuse le jeton.
async function verifiedStaffAccount(shop: string, idToken: string): Promise<string | null> {
  type Online = TokenResponse & { associated_user?: { email?: string; email_verified?: boolean; first_name?: string } };
  const online = (await tokenRequest(shop, {
    grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
    subject_token: idToken,
    subject_token_type: "urn:ietf:params:oauth:token-type:id_token",
    requested_token_type: "urn:shopify:params:oauth:token-type:online-access-token",
  }).catch(() => null)) as Online | null;
  const staff = online?.associated_user;
  const email = staff?.email_verified === true && staff.email ? staff.email.trim().toLowerCase() : null;
  if (!email) return null;
  const found = must(await db().from("users").select("id").eq("email", email).maybeSingle()) as { id: string } | null;
  if (found) return found.id;
  const firstName = staff?.first_name ?? "";
  const { data, error } = await db().auth.admin.createUser({ email, email_confirm: true, user_metadata: { first_name: firstName } });
  if (error || !data.user) return null;
  await db().from("users").upsert({ id: data.user.id, email, first_name: firstName, channel: "shopify_app", shop_domain: shop });
  return data.user.id;
}

// Lien de connexion à usage unique vers vigenia.com (éditeur complet), ouvert depuis l'app intégrée.
export async function loginLink(email: string, next = "/app") {
  const { data, error } = await db().auth.admin.generateLink({ type: "magiclink", email });
  const hash = data?.properties?.hashed_token;
  if (error || !hash) throw new HttpError(502, "upstream_error", "Lien de connexion impossible à créer. Réessaie.");
  return `${env.appUrl()}/api/auth/email/verify?token=${encodeURIComponent(hash)}&next=${encodeURIComponent(next)}`;
}

// Liens directs vers l'éditeur de thème : ajouter les sections Vigenia (blocs d'app) et activer les couleurs de marque.
export function sectionLinks(shop: string, productHandle?: string | null) {
  const key = env.shopifyKey();
  const base = `https://${shop}/admin/themes/current/editor`;
  // Fiche produit : l'éditeur de thème s'ouvre sur le produit créé par Vigenia, pas sur un autre produit de la boutique.
  const preview = productHandle ? `&previewPath=${encodeURIComponent(`/products/${productHandle}`)}` : "";
  return {
    brand: `${base}?context=apps&template=index&activateAppId=${key}/brand`,
    home: `${base}?template=index&addAppBlockId=${key}/home&target=newAppsSection`,
    product: `${base}?template=product&addAppBlockId=${key}/product&target=mainSection${preview}`,
    reviews: `${base}?template=product&addAppBlockId=${key}/reviews&target=newAppsSection${preview}`,
    marquee: `${base}?template=index&addAppBlockId=${key}/marquee&target=sectionGroup:header`,
  };
}
