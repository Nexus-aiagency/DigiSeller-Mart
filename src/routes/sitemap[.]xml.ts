import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient } from "@/lib/supabase-public.server";
import { absoluteUrl } from "@/lib/seo";

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls: { loc: string; lastmod?: string | undefined; priority: string }[] = [
          { loc: absoluteUrl("/"), priority: "1.0" },
          { loc: absoluteUrl("/discover"), priority: "0.9" },
          { loc: absoluteUrl("/businessflow-kit"), priority: "0.9" },
          { loc: absoluteUrl("/categories"), priority: "0.7" },
          { loc: absoluteUrl("/sell"), priority: "0.7" },
          { loc: absoluteUrl("/about"), priority: "0.6" },
          { loc: absoluteUrl("/faq"), priority: "0.6" },
        ];

        try {
          const supabase = createPublicClient();
          const { data } = await supabase
            .from("products")
            .select("slug, updated_at")
            .eq("status", "public")
            .order("updated_at", { ascending: false })
            .limit(5000);
          for (const p of data ?? []) {
            urls.push({
              loc: absoluteUrl(`/product/${encodeURIComponent(p.slug)}`),
              lastmod: p.updated_at ? new Date(p.updated_at).toISOString() : undefined,
              priority: "0.8",
            });
          }
        } catch (error) {
          console.error("sitemap: could not load products", error);
        }

        const body =
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          urls
            .map(
              (u) =>
                `  <url><loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}<priority>${u.priority}</priority></url>`,
            )
            .join("\n") +
          `\n</urlset>\n`;

        return new Response(body, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
