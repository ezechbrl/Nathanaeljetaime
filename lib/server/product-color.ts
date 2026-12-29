import "server-only";
import { dominantColor } from "@/lib/product-color";

// Couleur principale du produit, lue sur sa photo seule (packshot) réduite à 64 × 64 pixels.
// null si le produit est neutre (noir, blanc, gris, transparent) ou si la photo n'a pas pu être lue :
// la boutique garde alors la palette choisie par l'IA. Ne fait jamais échouer la création de la boutique.
export async function readProductColor(image: Uint8Array): Promise<string | null> {
  try {
    const sharp = (await import("sharp")).default;
    const { data, info } = await sharp(image).resize(64, 64, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    return dominantColor(data, info.width, info.height);
  } catch (e) {
    console.warn("Couleur du produit non lue :", e instanceof Error ? e.message : e);
    return null;
  }
}
