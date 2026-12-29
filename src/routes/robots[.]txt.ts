import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site-config";

const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Google-Extended",
];

const PRIVATE_PATHS = ["/auth", "/dashboard", "/library", "/vault", "/order-success", "/_serverFn/"];

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () => {
        const disallow = PRIVATE_PATHS.map((p) => `Disallow: ${p}`).join("\n");
        const body =
          `# DigiSeller Mart\n` +
          `User-agent: *\nAllow: /\n${disallow}\n\n` +
          `# Search and AI answer-engine crawlers may read the public catalogue\n` +
          AI_AND_SEARCH_BOTS.map((b) => `User-agent: ${b}\nAllow: /\n${disallow}\n`).join("\n") +
          `\nSitemap: ${SITE_URL}/sitemap.xml\n`;
        return new Response(body, {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
