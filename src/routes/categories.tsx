import { createFileRoute, Link } from "@tanstack/react-router";
import { listCategories } from "@/lib/marketplace.functions";
import { PageShell } from "@/components/site/PageShell";
import { canonicalLink } from "@/lib/seo";

export const Route = createFileRoute("/categories")({
  head: () => ({ links: [canonicalLink("/categories")], meta: [
    { title: "Product categories — DigiSeller Mart" },
    { name: "description", content: "Browse DigiSeller Mart digital products by category." },
    { property: "og:title", content: "Product categories — DigiSeller Mart" },
    { property: "og:description", content: "Explore templates, design assets, courses and more." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: () => listCategories(),
  component: Categories,
});

function Categories() {
  const categories = Route.useLoaderData();
  return <PageShell><section className="mx-auto max-w-[1440px] px-5 py-14 md:px-8">
    <h1 className="font-display text-3xl font-bold">Browse digital product categories</h1>
    <p className="mb-8 mt-2 max-w-2xl text-muted-foreground">Pick a topic to see templates, ebooks, courses and other downloads from independent creators, priced in INR.</p>
    {categories.length === 0 ? <p className="text-sm text-muted-foreground">Categories will appear here soon.</p> : null}
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {categories.map(category => <Link key={category.id} to="/discover" search={{ category: category.slug }} className="rounded-2xl glass p-4 text-sm font-semibold card-lift">{category.name}</Link>)}
    </div>
  </section></PageShell>;
}