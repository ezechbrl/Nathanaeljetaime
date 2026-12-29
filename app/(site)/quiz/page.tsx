import type { Metadata } from "next";
import { PublicQuiz } from "./PublicQuiz";

export const metadata: Metadata = { title: "Quel produit vendre en ligne ? Quiz gratuit en 2 min", description: "Réponds à une dizaine de questions sur toi et tes envies : le quiz te propose des produits à vendre, puis Vigenia crée l'aperçu gratuit de ta boutique Shopify.", alternates: { canonical: "/quiz" } };

type Search = Promise<{ [key: string]: string | string[] | undefined }>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || "";

// Page rendue à chaque visite (elle lit l'adresse) : le quiz arrive déjà affiché dans la page.
export default async function Page({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  return <div className="min-h-[100dvh] pt-20 sm:pt-24"><PublicQuiz url={first(sp.url)} brief={first(sp.brief)} /></div>;
}
