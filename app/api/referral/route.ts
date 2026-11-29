import { requireUser } from "@/lib/server/auth";
import { json, route } from "@/lib/server/http";
import { referralFor } from "@/lib/server/referral";

// Lien de parrainage du client connecté et ses résultats.
export const GET = route(async () => {
  const user = await requireUser();
  return json({ referral: await referralFor(user) });
});
