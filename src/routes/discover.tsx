import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState } from "react";
import { listCategories, searchProducts, type DiscoverFilters } from "@/lib/marketplace.functions";
import { PageShell } from "@/components/site/PageShell";
import { canonicalLink } from "@/lib/seo";
import { ProductCard } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type Search = DiscoverFilters;

const priceOptions = [
  { value: "free", label: "Free" },
  { value: "under10", label: "Under ₹1,000" },
  { value: "10to25", label: "₹1,000–₹2,500" },
  { value: "25to50", label: "₹2,500–₹5,000" },
  { value: "50plus", label: "₹5,000+" },
] as const;

const typeOptions = [
  { value: "download", label: "Download" },
  { value: "course", label: "Course" },
  { value: "membership", label: "Membership" },
  { value: "subscription", label: "Subscription" },
  { value: "software", label: "Software" },
  { value: "template", label: "Template" },
  { value: "service", label: "Service" },
] as const;

const ratingOptions = [
  { value: "4", label: "4+ stars" },
  { value: "3", label: "3+ stars" },
] as const;

const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "trending", label: "Trending" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Best rated" },
  { value: "sales", label: "Most purchased" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

export const Route = createFileRoute("/discover")({
  head: ({ match }) => {
    const s = (match.search ?? {}) as Search;
    const filtered = Object.values(s).some(Boolean);
    return {
    links: [canonicalLink("/discover")],
    meta: [
      ...(filtered ? [{ name: "robots", content: "noindex, follow" }] : []),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Discover digital products — DigiSeller Mart" },
      {
        name: "description",
        content:
          "Search and filter templates, ebooks, courses, AI prompt packs, software and design assets by category, price, type and rating. Prices in INR.",
      },
      { property: "og:title", content: "Discover digital products — DigiSeller Mart" },
      {
        property: "og:description",
        content: "Filter creator-made digital products by category, price and rating.",
      },
    ],
    };
  },
  validateSearch: (search: Record<string, unknown>): Search => ({
    q: typeof search["q"] === "string" && search["q"] ? (search["q"] as string) : undefined,
    category:
      typeof search["category"] === "string" && search["category"]
        ? (search["category"] as string)
        : undefined,
    price: (search["price"] as Search["price"]) || undefined,
    type: typeof search["type"] === "string" && search["type"] ? (search["type"] as string) : undefined,
    rating: (search["rating"] as Search["rating"]) || undefined,
    sort: (search["sort"] as Search["sort"]) || undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => ({
    products: await searchProducts({ data: deps }),
    categories: await listCategories(),
  }),
  component: Discover,
});

function Discover() {
  const search = Route.useSearch();
  const initial = Route.useLoaderData();
  const navigate = useNavigate();
  const [term, setTerm] = useState(search.q ?? "");

  const { data: products, isFetching } = useQuery({
    queryKey: ["discover", search],
    queryFn: () => searchProducts({ data: search }),
    initialData: initial.products,
  });

  function setFilter(patch: Partial<Search>) {
    navigate({ to: "/discover", search: { ...search, ...patch } });
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-8">
        <h1 className="font-display text-3xl font-bold md:text-4xl">Discover</h1>
        <p className="mt-2 text-muted-foreground">
          {products.length} product{products.length === 1 ? "" : "s"} available right now.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            setFilter({ q: term || undefined });
          }}
          className="mt-6 flex items-center gap-3 rounded-full glass px-5 py-3"
        >
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search digital products..."
            aria-label="Search digital products"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" size="sm" variant="brand" className="rounded-full">
            Search
          </Button>
        </form>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-6 rounded-3xl glass p-5">
            <FilterGroup
              label="Category"
              options={initial.categories.map((c) => ({ value: c.slug, label: c.name }))}
              active={search.category}
              onPick={(value) => setFilter({ category: value })}
            />
            <FilterGroup
              label="Price"
              options={priceOptions.map((option) => ({ ...option }))}
              active={search.price}
              onPick={(value) => setFilter({ price: value as Search["price"] })}
            />
            <FilterGroup
              label="Type"
              options={typeOptions.map((option) => ({ ...option }))}
              active={search.type}
              onPick={(value) => setFilter({ type: value })}
            />
            <FilterGroup
              label="Rating"
              options={ratingOptions.map((option) => ({ ...option }))}
              active={search.rating}
              onPick={(value) => setFilter({ rating: value as Search["rating"] })}
            />
            <Link to="/discover" search={{}} className="block text-sm text-primary hover:underline">
              Clear all filters
            </Link>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">Sort by</span>
              <div className="flex flex-wrap gap-2">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFilter({ sort: option.value })}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      (search.sort ?? "recommended") === option.value
                        ? "bg-primary text-primary-foreground"
                        : "glass text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {isFetching ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-80 rounded-3xl" />
                ))}
              </div>
            ) : products.length ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} eager={index < 3} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl glass p-12 text-center">
                <h2 className="font-display text-xl font-bold">No products match those filters</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try a different category, widen the price range or clear your filters.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function FilterGroup({
  label,
  options,
  active,
  onPick,
}: {
  label: string;
  options: { value: string; label: string }[];
  active?: string | undefined;
  onPick: (value: string | undefined) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = active === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onPick(selected ? undefined : option.value)}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                selected
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
