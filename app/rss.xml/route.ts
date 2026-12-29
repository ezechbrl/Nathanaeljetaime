import { POSTS } from "@/lib/content/blog";

// Flux RSS du blog : lu par les agrégateurs (Feedly, Inoreader…) et accepté comme plan du site par Google et Bing.
export const dynamic = "force-static";

const B = "https://vigenia.com";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Format de date attendu par RSS ; midi à Paris pour ne jamais décaler le jour.
const rfc822 = (d: string) => new Date(`${d}T12:00:00+01:00`).toUTCString();

export function GET() {
  const posts = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
  const last = POSTS.map((p) => p.updated ?? p.date).sort().at(-1) ?? posts[0].date;
  const items = posts.map((p) => [
    "    <item>",
    `      <title>${esc(p.title)}</title>`,
    `      <link>${B}/blog/${p.slug}</link>`,
    `      <guid isPermaLink="true">${B}/blog/${p.slug}</guid>`,
    `      <description>${esc(p.seoDescription ?? p.excerpt)}</description>`,
    `      <category>${esc(p.category)}</category>`,
    `      <pubDate>${rfc822(p.date)}</pubDate>`,
    "    </item>",
  ].join("\n")).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Le blog de Vigenia</title>
    <link>${B}/blog</link>
    <atom:link href="${B}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Guides pour créer, lancer et faire grandir sa boutique Shopify, par Vigenia.</description>
    <language>fr-FR</language>
    <lastBuildDate>${rfc822(last)}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
