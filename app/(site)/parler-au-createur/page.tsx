import type { Metadata } from "next";
import { Clock, MessageCircle, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { FounderTalk } from "@/components/site/FounderTalk";
import { PageHero } from "@/components/site/PageHero";
import { crumbLd } from "@/lib/seo/crumbs";

export const metadata: Metadata = {
  title: { absolute: "Parler au créateur de Vigenia : une question avant de te lancer ?" },
  alternates: { canonical: "/parler-au-createur" },
  description: "Tu hésites à créer ta boutique Shopify avec Vigenia ? Écris au créateur : il te répond lui-même par WhatsApp, par e-mail ou lors d'un appel de 10 à 15 minutes.",
};

const POINTS = [
  { icon: MessageCircle, title: "Par message, à toute heure", text: "Je réponds moi-même, pas un robot. Tu lis et tu réponds quand tu veux." },
  { icon: Clock, title: "Ou un appel de 10-15 minutes", text: "Choisis un jour et une heure : je te confirme le créneau par message." },
  { icon: ShieldCheck, title: "Sans engagement", text: "C'est gratuit. On parle de ton projet, et tu décides ensuite, tranquillement." },
];

export default function FounderTalkPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd([["Parler au créateur", "/parler-au-createur"]])) }} />
      <PageHero eyebrow="Parler au créateur" title={<><span className="whitespace-nowrap">Tu hésites ?</span> <span className="serif-accent">Parlons-en</span></>}
        subtitle="Le prix, ton idée de produit, ce que tu vas recevoir : pose-moi tes questions, je suis le créateur de Vigenia et je te réponds moi-même." />
      <Container className="grid max-w-[1050px] grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.4fr] [&>*]:min-w-0">
        <div className="space-y-3">
          {POINTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 60}>
              <div className="surface flex gap-4 rounded-card p-5">
                <p.icon className="mt-0.5 h-5 w-5 shrink-0 text-accent" /><span><span className="block">{p.title}</span><span className="text-sm text-fg-muted">{p.text}</span></span>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={100}><FounderTalk /></Reveal>
      </Container>
    </>
  );
}
