// Convertit une date et une heure « heure de Paris » (ex. 2026-12-20 et 14:30) en instant UTC.
export function parisToDate(day: string, time: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!m || !t) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]);
  // Décalage de Paris à ce moment-là (+1 h l'hiver, +2 h l'été).
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess));
  const get = (k: string) => Number(parts.find((p) => p.type === k)?.value);
  const asParis = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  const d = new Date(guess - (asParis - guess));
  return Number.isNaN(d.getTime()) ? null : d;
}
