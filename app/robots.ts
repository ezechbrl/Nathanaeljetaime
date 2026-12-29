import type { MetadataRoute } from "next";

const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://vigenia.com").replace(/\/$/, "");

const PRIVATE = ["/app", "/api", "/ventes", "/dashboard", "/connexion", "/inscription", "/connecter-shopify", "/r/"];
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "DuckAssistBot", "MistralAI-User", "Applebot", "Amazonbot", "meta-externalagent", "CCBot", "YouBot", "cohere-ai"];

// Pages publiques ouvertes aux moteurs de recherche ; l'espace client et l'API restent privés.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      // Robots des moteurs et assistants IA (ChatGPT, Claude, Perplexity, Gemini, Copilot, Apple/Siri, Meta AI, Alexa, Mistral) : bienvenus sur les pages publiques.
      { userAgent: AI_BOTS, allow: ["/", "/llms.txt", "/llms-full.txt"], disallow: PRIVATE },
    ],
    // Le flux RSS du blog est aussi un plan du site valable pour Google et Bing.
    sitemap: [`${base}/sitemap.xml`, `${base}/rss.xml`],
    host: base,
  };
}
