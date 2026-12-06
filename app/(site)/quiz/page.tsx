import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicQuiz } from "./PublicQuiz";

export const metadata: Metadata = { title: "Quel produit vendre en ligne ? Quiz gratuit en 2 min", description: "Réponds à une dizaine de questions sur toi et tes envies : le quiz te propose des produits à vendre, puis Vigenia crée l'aperçu gratuit de ta boutique Shopify.", alternates: { canonical: "/quiz" } };

export default function Page() {
  return <div className="min-h-[100dvh] pt-20 sm:pt-24"><Suspense><PublicQuiz /></Suspense></div>;
}
