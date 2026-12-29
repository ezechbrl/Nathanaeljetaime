import { stopEmails, validStop } from "@/lib/server/unsubscribe";

// Lien « ne plus recevoir nos mails » d'un e-mail de relance. La page demande un clic de confirmation, pour qu'un
// logiciel qui ouvre les liens d'un mail (antivirus, aperçu) ne désinscrive personne par erreur ; le POST (bouton de
// la page, ou bouton « Se désabonner » de Gmail) enregistre la désinscription.
function page(title: string, text: string, form = "") {
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Vigenia</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0f0e;color:#e8efec;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px}main{max-width:440px;text-align:center}h1{font-size:22px;margin:0 0 8px}p{color:#a7b5b0;margin:0 0 22px}button{background:#14b886;color:#fff;border:0;border-radius:999px;padding:12px 22px;font-size:15px;font-weight:600;cursor:pointer}a{color:#3dff9a}</style></head><body><main><h1>${title}</h1><p>${text}</p>${form}</main></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

const params = (req: Request) => {
  const q = new URL(req.url).searchParams;
  return [q.get("u") ?? "", q.get("s") ?? ""] as const;
};

const INVALID = ["Lien invalide", "Ce lien de désinscription n'est pas valide. Tu peux aussi répondre « stop » à notre mail."] as const;

export async function GET(req: Request) {
  const [u, s] = params(req);
  if (!validStop(u, s)) return page(...INVALID);
  return page("Ne plus recevoir nos mails ?", "Tu ne recevras plus nos mails de suivi. Les codes de connexion, eux, continueront d'arriver.", `<form method="post"><button type="submit">Ne plus recevoir de mails</button></form>`);
}

export async function POST(req: Request) {
  const [u, s] = params(req);
  if (!validStop(u, s)) return page(...INVALID);
  await stopEmails(u);
  return page("C'est fait", `Tu ne recevras plus nos mails de suivi. Ta boutique reste dans ton compte : <a href="/app">la retrouver</a>.`);
}
