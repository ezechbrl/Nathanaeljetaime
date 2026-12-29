"use client";

import { useRouter } from "next/navigation";
import { Quiz, saveQuizBrief } from "@/components/site/Quiz";
import * as api from "@/lib/api/client";

// Quiz avant le compte (onboarding) : tout le monde y passe, même avec une description ou un lien déjà donnés
// sur l'accueil. Les réponses sont gardées, puis création du compte, puis la boutique se crée.
// Déjà connecté : on passe directement à la création.
// url et brief viennent de l'adresse, lus par le serveur : le quiz est rendu dès le serveur (visible sans attendre le JavaScript,
// et lisible par Google et les IA), avec la bonne 1re question.
export function PublicQuiz({ url, brief }: { url: string; brief: string }) {
  const router = useRouter();
  const isLink = /^https?:\/\//.test(url);
  const preset = isLink ? { text: url, isLink: true } : brief.length >= 3 ? { text: brief, isLink: false } : undefined;
  return (
    <Quiz preset={preset} skipHref={preset ? undefined : "/#creer"} onFinish={async (quizBrief, draft) => {
      // Lien du fournisseur trouvé dans le quiz, sinon le lien donné sur l'accueil.
      const link = draft?.mode === "link" && draft.url ? draft.url : isLink ? url : "";
      saveQuizBrief(quizBrief, link ? { mode: "link", url: link } : {});
      const logged = await api.getMe().then(() => true, () => false);
      router.push(logged ? "/app/quiz?finish=1" : `/inscription?${new URLSearchParams({ next: "/app/quiz?finish=1" })}`);
    }} />
  );
}
