// Prévient Bing (et les autres moteurs IndexNow) des pages du site : node scripts/indexnow.mjs
// La clé est publique par conception (fichier public/<clé>.txt), ce n'est pas un secret.
const KEY = "c5d74edef1dc78efe1887c345eed856a";
const HOST = "vigenia.com";
// Options : --since=AAAA-MM-JJ (seulement les pages dont la date de mise à jour du plan du site est récente)
// et/ou des chemins (/quiz /tarifs) à ajouter. Sans option : toutes les pages du plan du site.
const args = process.argv.slice(2);
const since = args.find((a) => a.startsWith("--since="))?.slice(8);
const paths = args.filter((a) => a.startsWith("/")).map((p) => `https://${HOST}${p}`);
const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({ loc: m[1].match(/<loc>([^<]+)<\/loc>/)?.[1], mod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? "" }));
const picked = since ? entries.filter((e) => e.mod.slice(0, 10) >= since).map((e) => e.loc) : paths.length ? [] : entries.map((e) => e.loc);
const urlList = [...new Set([...picked, ...paths])].filter(Boolean);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow : ${urlList.length} pages envoyées, réponse ${res.status}`);
