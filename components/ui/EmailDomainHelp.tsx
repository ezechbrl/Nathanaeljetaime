"use client";

// Aide sous le champ e-mail : boutons pour ajouter la fin d'adresse en un clic (@gmail.com…)
// et « Tu voulais dire … ? » quand la fin ressemble à une faute de frappe (gmqil.com, hotmial.fr…).

const CHOICES = ["gmail.com", "icloud.com", "hotmail.fr", "outlook.fr", "yahoo.fr", "orange.fr"];

// Adresses courantes : une fin identique n'est jamais signalée comme une faute.
const KNOWN = [
  ...CHOICES,
  "hotmail.com", "outlook.com", "yahoo.com", "live.fr", "live.com", "msn.com", "free.fr", "sfr.fr", "laposte.net",
  "wanadoo.fr", "neuf.fr", "bbox.fr", "aol.com", "aol.fr", "gmx.fr", "gmx.com", "mail.com", "me.com", "mac.com",
  "proton.me", "protonmail.com", "skynet.be", "yahoo.ca", "videotron.ca",
];

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = keep;
    }
  }
  return row[b.length];
}

function typoFix(domain: string) {
  if (domain.length < 5 || !domain.includes(".") || KNOWN.includes(domain)) return null;
  let best: string | null = null;
  let bestDist = 3;
  for (const d of KNOWN) {
    const dist = distance(domain, d);
    if (dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

export function EmailDomainHelp({ value, onPick }: { value: string; onPick: (email: string) => void }) {
  const email = value.trim().toLowerCase();
  if (!email || email.startsWith("@")) return null;
  const at = email.indexOf("@");
  const local = (at === -1 ? value.trim() : value.trim().slice(0, at)).replace(/\s+/g, "");
  const domain = at === -1 ? "" : email.slice(at + 1);
  if (!local) return null;

  const choices = CHOICES.filter((d) => d.startsWith(domain) && d !== domain);
  if (!choices.length) {
    const fix = domain ? typoFix(domain) : null;
    if (fix) {
      return (
        <p className="mt-2 text-[13px] text-fg-muted">
          Tu voulais dire{" "}
          <button type="button" onClick={() => onPick(`${local}@${fix}`)} className="font-semibold text-[#3dff9a] underline underline-offset-2">
            {local}@{fix}
          </button>{" "}?
        </p>
      );
    }
    return null;
  }
  return (
    <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Fin de l'adresse e-mail">
      {choices.map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onPick(`${local}@${d}`)}
          className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[13px] text-white/85 transition-colors hover:border-[#3dff9a]/50 hover:text-white"
        >
          @{d}
        </button>
      ))}
    </div>
  );
}
