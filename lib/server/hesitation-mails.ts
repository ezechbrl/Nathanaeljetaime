// Textes des relances de ceux qui hésitent à payer (envoi : hesitation-followup.ts). Fonctions pures : chaque mail
// est construit avec les données de la personne (sa boutique, son produit, l'offre qu'elle a regardée, la raison
// qu'elle a donnée), pour qu'il soit différent pour chacun. Rien d'inventé : les prix viennent de
// lib/content/pricing.ts, la date de fin est celle enregistrée sur le compte, et les phrases restent neutres
// (on ne connaît pas le genre de la personne).
import { LIFETIME, PAID_PLANS, SINGLE } from "@/lib/content/pricing";

export type MailKind = "followup" | "followup-2" | "followup-3" | "followup-again" | "followup-return";

export type MailInput = {
  kind: MailKind;
  firstName: string | null;
  store: string | null; // nom de la boutique
  product: string | null; // nom du produit dans l'aperçu
  price: string | null; // prix de vente proposé dans l'aperçu, déjà formaté (« 29,90 € »)
  viewed: string | null; // offre ouverte sur la page de paiement : pro (Starter), agency (Pro), lifetime, single
  reason: string; // raison donnée (price, doubt, unclear, quality, later, other) ou « checkout »
  opens: number; // passages sur la page de paiement (60 derniers jours)
  since: number; // date de la dernière hésitation (ms)
  until: Date; // fin de la réduction
  hadOffer: boolean; // « réduction remise » : une réduction avait déjà été donnée
  subPercent: number; // réduction à vie sur l'abonnement (ex. 15)
  oncePercent: number; // réduction sur « Ma boutique » et « À vie » (ex. 10)
  link: string; // lien vers la boutique (avec suivi des clics)
  stop: string; // lien de désinscription
  now: number;
};

// Même arrondi que discounted() (stripe-billing.ts), donc le prix écrit est celui payé.
const cut = (base: number, percent: number) => Math.round(base * (1 - percent / 100));
const longDay = (d: Date) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" }).format(d);
const month = (t: number) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", month: "long" }).format(new Date(t));
const join = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} et ${xs[xs.length - 1]}`);
// Objet « Boutique : texte », ou le texte seul avec une majuscule s'il n'y a pas de nom de boutique.
const subj = (store: string | null, rest: string) => (store ? `${store} : ${rest}` : rest.charAt(0).toUpperCase() + rest.slice(1));
const VIEWED: Record<string, string> = { pro: "pour Starter", agency: "pour Pro", lifetime: "pour l'offre À vie", single: "pour Ma boutique" };

// L'offre mise en avant : celle que la personne a regardée (sauf si elle a trouvé ça cher : la moins chère d'abord).
function lead(m: MailInput): "single" | "starter" | "pro" | "lifetime" {
  if (m.viewed === "lifetime") return "lifetime";
  if (m.viewed === "agency") return "pro";
  if (m.viewed === "pro" && m.reason !== "price") return "starter";
  return "single";
}

// Objet du mail : concret, avec le vrai prix après réduction.
function headline(m: MailInput) {
  const [starter, pro] = PAID_PLANS;
  const who = m.store ?? "Ta boutique";
  switch (lead(m)) {
    case "lifetime": return `${who} : l'offre À vie à ${cut(LIFETIME.price, m.oncePercent)} € au lieu de ${LIFETIME.price} €`;
    case "pro": return `${who} : ${pro.name} à ${cut(pro.monthly, m.subPercent)} € par mois au lieu de ${pro.monthly} €`;
    case "starter": return `${who} : ${starter.name} à ${cut(starter.monthly, m.subPercent)} € par mois au lieu de ${starter.monthly} €`;
    default: return `${m.store ? `Ta boutique ${m.store}` : "Ta boutique"} à ${cut(SINGLE.price, m.oncePercent)} € au lieu de ${SINGLE.price} €`;
  }
}

function offers(m: MailInput, short = false) {
  const [starter, pro] = PAID_PLANS;
  const single = `- Ma boutique : ${cut(SINGLE.price, m.oncePercent)} € au lieu de ${SINGLE.price} €, une seule fois${short ? "" : ", sans abonnement"}`;
  const sub = (p: (typeof PAID_PLANS)[number]) => `- ${p.name} : ${cut(p.monthly, m.subPercent)} € par mois au lieu de ${p.monthly} €, à vie${short ? "" : ", sans engagement"}`;
  const life = `- À vie : ${cut(LIFETIME.price, m.oncePercent)} € au lieu de ${LIFETIME.price} €, un seul paiement${short ? "" : ", aucun abonnement"}`;
  const first = lead(m);
  const list = first === "lifetime" ? [life, single] : first === "pro" ? [sub(pro), single] : first === "starter" ? [sub(starter), single] : [single, sub(starter)];
  return list.join("\n");
}

function opener(m: MailInput) {
  const where = m.viewed && VIEWED[m.viewed] ? ` ${VIEWED[m.viewed]}` : "";
  const times = m.opens >= 2 ? ` ${m.opens} fois` : "";
  switch (m.reason) {
    case "price": return "Tu m'as dit que c'était un peu cher pour toi. Je comprends, surtout quand on débute : c'est pour ça que je t'ai mis une réduction, plus bas.";
    case "doubt": return "Tu m'as dit que tu doutais que ça marche pour toi. C'est normal, presque tout le monde hésite avant de se lancer. Je vais être honnête : personne ne peut te promettre des ventes. Mais ta boutique est déjà prête, et c'est souvent à cette étape que les gens bloquent.";
    case "unclear": return "Tu m'as dit que ce n'était pas clair. En deux mots : tu reçois ta boutique complète, installée sur ton propre compte Shopify, et tu la modifies en écrivant à l'IA. Elle t'appartient.";
    case "quality": return "Tu m'as dit que l'aperçu ne te plaisait pas assez. Une fois ta boutique débloquée, tu peux tout changer en écrivant à l'IA : couleurs, textes, photos, sections.";
    case "later": return "Tu m'as dit que tu regardais juste pour l'instant. Aucun souci, prends ton temps : ta boutique reste dans ton compte.";
    case "checkout": return `J'ai vu que tu as ouvert${times} la page de paiement${where}, sans aller jusqu'au bout. Si quelque chose a coincé, je préfère le savoir.`;
    default: return "Tu as hésité avant de te lancer. C'est normal, et je préfère t'écrire directement.";
  }
}

// Ce que la personne a déjà (son aperçu) et ce qu'elle reçoit en débloquant : du concret, propre à sa boutique.
function aboutStore(m: MailInput) {
  const done = [m.product ? `la fiche « ${m.product} »${m.price ? ` à ${m.price} (prix modifiable)` : ""}` : "la fiche produit", "les premières photos", "les textes"];
  return `Ta boutique${m.store ? ` ${m.store}` : ""} t'attend dans ton compte : ${join(done)} sont déjà faits. Quand tu la débloques, l'IA termine le reste en quelques minutes : une quinzaine de photos, la FAQ, les pages livraison, retours et contact, et le thème Shopify à tes couleurs. Tu l'installes ensuite sur ton compte Shopify en 2 étapes guidées, et elle t'appartient.`;
}

export function hesitationMail(m: MailInput): { subject: string; text: string; button: string } {
  const hi = `Salut${m.firstName ? ` ${m.firstName}` : ""},`;
  const end = `Ezechiel\nVigenia\n\nTu reçois cet e-mail car tu as un compte Vigenia. Pour ne plus recevoir mes mails, réponds « stop » ou ouvre ce lien :\n${m.stop}`;
  const until = longDay(m.until);
  const ask = "Une question, même petite ? Réponds simplement à ce mail : je te réponds moi-même.";
  switch (m.kind) {
    case "followup":
      return {
        subject: headline(m),
        button: "Voir ma boutique",
        text: [hi, `C'est Ezechiel, le créateur de Vigenia. ${opener(m)}`, aboutStore(m),
          `Pour t'aider à te lancer, je t'ai mis une réduction personnelle, déjà activée sur ton compte jusqu'au ${until} inclus :\n${offers(m)}`,
          `Voir ta boutique et la débloquer :\n${m.link}`, ask, end].join("\n\n"),
      };
    case "followup-2":
      return {
        subject: subj(m.store, "ce qui se passe juste après le paiement"),
        button: "Débloquer ma boutique",
        text: [hi, `C'est encore Ezechiel, de Vigenia. Je reviens vers toi avec du concret : voici exactement ce qui se passe si tu débloques ta boutique${m.store ? ` ${m.store}` : ""}.`,
          [
            "1. Tu choisis ton offre et tu paies, avec ta réduction.",
            `2. L'IA termine ta boutique en quelques minutes : une quinzaine de photos, ${m.product ? `la fiche « ${m.product} »` : "la fiche produit"}, la FAQ, les pages livraison, retours et contact.`,
            "3. Tu la relis et tu changes ce que tu veux en écrivant à l'IA.",
            "4. Tu l'installes sur ton compte Shopify en 2 étapes guidées. Si ça bloque, je t'aide.",
          ].join("\n"),
          [
            "Les 3 questions qu'on me pose le plus :",
            "- « Shopify, c'est payant ? » Oui : l'abonnement Shopify est à part et se paie à Shopify, pas à Vigenia.",
            "- « Est-ce que je vais vendre ? » Personne ne peut te le promettre. Ce qui fait vendre : un bon produit, un prix juste, et des vidéos courtes pour le montrer.",
            "- « La boutique est à moi ? » Oui : elle est sur ton propre compte Shopify, et elle reste à toi même si tu arrêtes Vigenia.",
          ].join("\n"),
          `Ta réduction est encore active jusqu'au ${until} inclus :\n${offers(m)}`,
          `Débloquer ta boutique :\n${m.link}`, end].join("\n\n"),
      };
    case "followup-3":
      return {
        subject: `Dernier jour pour ta réduction${m.store ? ` (${m.store})` : ""}`,
        button: "Débloquer ma boutique",
        text: [hi, `Petit rappel : ta réduction personnelle se termine ce soir à 23 h 59.\n${offers(m, true)}`,
          `Ta boutique${m.store ? ` ${m.store}` : ""} t'attend toujours dans ton compte :\n${m.link}`,
          "Si ce n'est pas le bon moment, aucun souci : ton aperçu reste dans ton compte. Et si quelque chose te freine, réponds-moi, même en un mot.",
          end].join("\n\n"),
      };
    case "followup-again": {
      const when = month(m.since) === month(m.now) ? "Plus tôt ce mois-ci" : `En ${month(m.since)}`;
      const what = m.reason === "checkout"
        ? `${when}, tu as ouvert la page de paiement${m.viewed && VIEWED[m.viewed] ? ` ${VIEWED[m.viewed]}` : ""}, sans aller jusqu'au bout.`
        : `${when}, tu as hésité avant de débloquer ta boutique.`;
      return {
        subject: m.hadOffer ? subj(m.store, "je t'ai remis ta réduction") : headline(m),
        button: "Voir ma boutique",
        text: [hi, `C'est Ezechiel, de Vigenia. ${what} ${m.hadOffer ? `Ta réduction avait expiré : je te l'ai remise, jusqu'au ${until} inclus.` : `Je t'ai mis une réduction personnelle, valable jusqu'au ${until} inclus.`}\n${offers(m)}`,
          aboutStore(m), `Voir ta boutique et la débloquer :\n${m.link}`,
          "Et si quelque chose a coincé la dernière fois (le prix, Shopify, le paiement…), dis-le-moi en une phrase : je te réponds moi-même.", end].join("\n\n"),
      };
    }
    case "followup-return":
      return {
        subject: subj(m.store, "qu'est-ce qui a coincé ?"),
        button: "Débloquer ma boutique",
        text: [hi, `C'est Ezechiel, de Vigenia. J'ai vu que tu as rouvert la page de paiement${m.viewed && VIEWED[m.viewed] ? ` ${VIEWED[m.viewed]}` : ""}${m.store ? ` pour ta boutique ${m.store}` : ""}, sans aller jusqu'au bout.`,
          "Est-ce que quelque chose coince ? Le prix, le moyen de paiement, une question sur Shopify ou sur la suite ? Réponds-moi en une phrase, même courte : je te réponds moi-même.",
          `Ta réduction personnelle est active jusqu'au ${until} inclus :\n${offers(m)}`,
          `Débloquer ta boutique :\n${m.link}`, end].join("\n\n"),
      };
  }
}

// Version HTML du même texte : paragraphes, listes, la photo de son produit après le premier paragraphe et le lien
// principal en bouton. Le texte brut reste envoyé à côté (lecteurs de mail sans HTML).
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const links = (s: string) => s.replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="color:#0f8a63">${u.length > 60 ? "ce lien" : u}</a>`);

export function hesitationHtml(text: string, link: string, button: string, image: { src: string; alt: string } | null) {
  const btn = `<p style="margin:16px 0 22px"><a href="${esc(link)}" style="display:inline-block;background:#0f8a63;color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;padding:13px 24px;border-radius:999px">${esc(button)}</a></p>`;
  const blocks = text.split("\n\n").map((block, i, all) => {
    if (i === all.length - 1 && block.startsWith("Tu reçois cet e-mail")) return `<p style="margin:24px 0 0;font-size:12.5px;line-height:1.5;color:#6e6e73">${links(esc(block)).replace(/\n/g, "<br>")}</p>`;
    const out: string[] = [];
    let para: string[] = [];
    let items: string[] = [];
    const flush = () => {
      if (para.length) out.push(`<p style="margin:0 0 14px">${para.join("<br>")}</p>`);
      if (items.length) out.push(`<ul style="margin:0 0 14px;padding-left:22px">${items.map((t) => `<li style="margin:4px 0">${t}</li>`).join("")}</ul>`);
      para = [];
      items = [];
    };
    for (const line of block.split("\n")) {
      if (line.trim() === link) { flush(); out.push(btn); continue; }
      if (line.startsWith("- ")) { if (para.length) flush(); items.push(links(esc(line.slice(2)))); continue; }
      if (items.length) flush();
      para.push(links(esc(line)));
    }
    flush();
    return out.join("");
  });
  if (image) blocks.splice(2, 0, `<p style="margin:4px 0 18px"><img src="${esc(image.src)}" alt="${esc(image.alt)}" width="260" style="display:block;width:260px;max-width:100%;height:auto;border-radius:16px"></p>`);
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#ffffff"><div style="max-width:560px;margin:0 auto;padding:24px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55;color:#1d1d1f">${blocks.join("")}</div></body></html>`;
}
