import type { Metadata } from "next";

// App Vigenia ouverte dans l'admin Shopify (App Store). App Bridge doit être chargé tel quel (sans async ni defer),
// avec la clé publique de l'app dans la balise « shopify-api-key ».
const API_KEY = process.env.SHOPIFY_API_KEY ?? "da05327de5caa0989a67970304b18f71";

export const metadata: Metadata = {
  title: "Vigenia dans Shopify",
  robots: { index: false, follow: false },
  other: { "shopify-api-key": API_KEY },
};

export default function ShopifyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-sync-scripts -- App Bridge exige un chargement synchrone */}
      <script src="https://cdn.shopify.com/shopifycloud/app-bridge.js" />
      {children}
    </>
  );
}
