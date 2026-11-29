import { cn } from "@/lib/cn";

// Fond de section : rayures diagonales fines dans un coin, une lueur blanche et une petite lueur verte très discrètes. Le grain global est dans globals.css.
export function LightRays({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="absolute inset-0 [background:repeating-linear-gradient(135deg,rgb(255_255_255/0.05)_0_1px,transparent_1px_16px)] [mask-image:radial-gradient(ellipse_55%_70%_at_100%_0%,black,transparent_70%)]" />
      <div className="absolute -right-40 top-10 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.07),transparent)]" />
      {/* Petite touche de couleur (29/11) : une lueur verte très douce en haut à gauche. */}
      <div className="absolute -left-24 -top-24 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(closest-side,rgb(61_255_154/0.10),transparent)]" />
      <div className="absolute -left-48 bottom-[-10rem] h-[28rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.03),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-bg" />
    </div>
  );
}
