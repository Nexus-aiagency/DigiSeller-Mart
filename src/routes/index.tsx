import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Download, Library, Store } from "lucide-react";
import { getHomeFeed, type MarketProduct } from "@/lib/marketplace.functions";
import { PageShell, SectionHeading } from "@/components/site/PageShell";
import { ProductCard } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { SITE_URL, canonicalLink, jsonLd, organizationLd, websiteLd } from "@/lib/seo";

const FAQ = [
  {
    q: "What is DigiSeller Mart?",
    a: "DigiSeller Mart is an India-first marketplace for digital products such as templates, ebooks, courses, AI prompt packs and design assets made by independent creators. Prices are shown in Indian rupees (INR).",
  },
  {
    q: "How do I get a product after I buy it?",
    a: "Your purchases appear in your personal library and vault after you sign in, where you can open or download the files you own.",
  },
  {
    q: "Are there free products?",
    a: "Yes. Some creators list free products. Sign in and claim them to add them to your library at no cost.",
  },
  {
    q: "Can I sell my own digital products here?",
    a: "Yes. Create an account, open a creator storefront from the Become a Seller page, and list a product with your own title, description, cover image and INR price.",
  },
  {
    q: "Who can review a product?",
    a: "Only verified buyers can review a product, so ratings on product pages come from people who actually own it.",
  },
] as const;

// BusinessFlow Kit is hosted on SuperProfile; the homepage links out to it.
// Checkout and delivery stay on SuperProfile (see AGENTS.md: external listings).
const EXTERNAL_FEATURED: { product: MarketProduct; url: string; priceText: string }[] = [
  {
    url: "https://superprofile.bio/vp/businessflow-kit",
    priceText: "₹299",
    product: {
      id: "external-businessflow-kit",
      slug: "businessflow-kit",
      name: "BusinessFlow Kit — Client Payment Tracker",
      tagline: "Payment tracker, eBook and 9 WhatsApp reminder templates for freelancers and agencies.",
      description: null,
      type: "template",
      price_cents: 29900,
      compare_at_cents: null,
      currency: "INR",
      thumbnail_url: "/images/businessflow-kit-cover.jpg",
      gallery_urls: [],
      tags: [],
      file_formats: ["xlsx", "pdf"],
      license: "Personal",
      license_terms: null,
      whats_included: [],
      version: null,
      rating: 0,
      review_count: 0,
      sales_count: 0,
      is_featured: false,
      published_at: null,
      creator: {
        id: "external",
        handle: "digiseller",
        store_name: "DigiSeller Mart",
        tagline: null,
        avatar_url: null,
        is_verified: false,
        country: "IN",
      },
      category: null,
    },
  },
];

export const Route = createFileRoute("/")({
  loader: () => getHomeFeed(),
  head: ({ loaderData }) => {
    const top = loaderData?.trending ?? [];
    return {
      links: [canonicalLink("/")],
      scripts: [
        jsonLd(organizationLd),
        jsonLd(websiteLd),
        jsonLd({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }),
        ...(top.length
          ? [
              jsonLd({
                "@context": "https://schema.org",
                "@type": "ItemList",
                itemListElement: top.map((p, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  url: `${SITE_URL}/product/${p.slug}`,
                  name: p.name,
                })),
              }),
            ]
          : []),
      ],
      meta: [
        { title: "DigiSeller Mart — Buy & sell digital products in India" },
        {
          name: "description",
          content:
            "Discover templates, ebooks, courses and AI prompt packs from independent Indian creators, priced in INR. Open your own storefront and sell digital products online.",
        },
        { property: "og:url", content: `${SITE_URL}/` },
      ],
    };
  },
  component: HomePage,
});

function ProductRow({ title, items, action }: { title: string; items: MarketProduct[]; action?: ReactNode | undefined }) {
  if (!items.length) return null;
  return (
    <section className="mt-14">
      <SectionHeading title={title} action={action} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((product, index) => (
          <ProductCard key={product.id} product={product} eager={index === 0} />
        ))}
      </div>
    </section>
  );
}

function HomePage() {
  const feed = Route.useLoaderData();
  const hasProducts = feed.trending.length + feed.newest.length + feed.free.length > 0;
  const seen = new Set<string>();
  const unique = (list: MarketProduct[]) =>
    list.filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)));
  const trending = unique(feed.trending);
  const newest = unique(feed.newest);
  const free = unique(feed.free);

  return (
    <PageShell>
      <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-8 md:py-16">
        <section aria-labelledby="hero-title" className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            India-first digital marketplace
          </p>
          <h1 id="hero-title" className="mt-3 font-display text-4xl font-bold leading-tight md:text-6xl">
            Buy and sell digital products made by independent creators
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Templates, ebooks, courses and AI prompt packs, priced in INR. Find something useful today,
            or open your own storefront and start selling.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="brand" size="lg" className="rounded-full">
              <Link to="/discover">
                Browse products <ArrowRight className="ml-1 size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full">
              <Link to="/sell">Become a seller</Link>
            </Button>
          </div>
        </section>

        {feed.categories.length ? (
          <nav aria-label="Popular categories" className="mt-10 flex flex-wrap gap-2">
            {feed.categories.map((category) => (
              <Link
                key={category.id}
                to="/discover"
                search={{ category: category.slug }}
                className="rounded-full glass px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary"
              >
                {category.name}
              </Link>
            ))}
          </nav>
        ) : null}

        <section className="mt-14">
          <SectionHeading title="Featured" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {EXTERNAL_FEATURED.map(({ product, url, priceText }) => (
              <ProductCard key={product.id} product={product} externalUrl={url} priceText={priceText} />
            ))}
          </div>
        </section>

        {hasProducts ? (
          <>
            <ProductRow
              title="Trending now"
              items={trending}
              action={
                <Link to="/discover" search={{ sort: "trending" }} className="text-sm font-semibold text-primary hover:underline">
                  View all
                </Link>
              }
            />
            <ProductRow title="New arrivals" items={newest} />
            <ProductRow
              title="Free to claim"
              items={free}
              action={
                <Link to="/discover" search={{ price: "free" }} className="text-sm font-semibold text-primary hover:underline">
                  All free products
                </Link>
              }
            />
          </>
        ) : (
          <section className="mt-14 rounded-3xl glass p-8 text-center">
            <h2 className="font-display text-xl font-bold">The marketplace is just getting started</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              Creators are adding their first products. Be one of the first to list yours.
            </p>
            <Button asChild variant="brand" className="mt-5 rounded-full">
              <Link to="/sell">List your first product</Link>
            </Button>
          </section>
        )}

        <section className="mt-16" aria-labelledby="how-title">
          <h2 id="how-title" className="font-display text-2xl font-bold">
            How DigiSeller Mart works
          </h2>
          <ol className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              { icon: BookOpen, title: "Find a product", text: "Search by topic, type, price or rating and read the full details before you decide." },
              { icon: Library, title: "Keep it in your library", text: "Purchases and free claims live in your personal library so you can come back to your files any time." },
              { icon: Store, title: "Sell your own", text: "Open a creator storefront, add a cover and description, set your INR price and publish." },
            ].map((step) => (
              <li key={step.title} className="rounded-3xl glass p-6">
                <step.icon className="size-6 text-primary" aria-hidden />
                <h3 className="mt-3 font-display text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-16 max-w-3xl" aria-labelledby="faq-title">
          <h2 id="faq-title" className="font-display text-2xl font-bold">
            Frequently asked questions
          </h2>
          <div className="mt-4 divide-y divide-border/60 rounded-3xl glass">
            {FAQ.map((item) => (
              <details key={item.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {item.q}
                  <span aria-hidden className="text-primary transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-3xl glass p-8 text-center md:p-12">
          <Download className="mx-auto size-7 text-primary" aria-hidden />
          <h2 className="mt-3 font-display text-2xl font-bold md:text-3xl">Have something to sell?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Turn your templates, guides or courses into a digital product people can find.
          </p>
          <Button asChild variant="brand" className="mt-6 rounded-full">
            <Link to="/sell">Start selling</Link>
          </Button>
        </section>
      </div>
    </PageShell>
  );
}
