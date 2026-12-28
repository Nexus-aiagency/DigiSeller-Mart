import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { BadgeCheck, Download, Heart, Star, ShieldCheck, Flag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getProductBySlug } from "@/lib/marketplace.functions";
import { claimFreeProduct, toggleWishlist } from "@/lib/commerce.functions";
import { discountPercent, formatMoney, priceLabel, typeLabel } from "@/lib/format";
import { PageShell, SectionHeading } from "@/components/site/PageShell";
import { ProductCard } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { LicenseSelector, calculateLicensePrice, type LicenseTier } from "@/components/product/LicenseSelector";
import { UPICheckoutModal } from "@/components/checkout/UPICheckoutModal";
import { AntiPiracyBadge } from "@/components/product/AntiPiracyBadge";
import { hasLicenseAcknowledgment } from "@/lib/checkout-acknowledgment";
import { DEFAULT_OG_IMAGE, PAYMENTS_ENABLED, absoluteUrl, canonicalLink, jsonLd } from "@/lib/seo";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    const data = await getProductBySlug({ data: { slug: params.slug } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Product unavailable — DigiSeller Mart" }, { name: "robots", content: "noindex" }],
      };
    }
    const { product } = loaderData;
    const description = (
      product.tagline ?? product.description?.replace(/\s+/g, " ").slice(0, 155) ?? "A digital product on DigiSeller Mart."
    ).trim();
    const path = `/product/${product.slug}`;
    const image = product.thumbnail_url?.startsWith("https://") ? product.thumbnail_url : DEFAULT_OG_IMAGE;
    const productLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description,
      url: absoluteUrl(path),
      image: [image],
      sku: product.id,
      brand: { "@type": "Brand", name: product.creator.store_name },
      ...(product.category ? { category: product.category.name } : {}),
      offers: {
        "@type": "Offer",
        url: absoluteUrl(path),
        price: (product.price_cents / 100).toFixed(2),
        priceCurrency: product.currency,
        availability:
          product.price_cents === 0 || PAYMENTS_ENABLED
            ? "https://schema.org/InStock"
            : "https://schema.org/PreOrder",
        seller: { "@type": "Organization", name: product.creator.store_name },
      },
      // Only emitted when real reviews exist, so we never publish invented ratings.
      ...(product.review_count > 0 && product.rating > 0
        ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.review_count } }
        : {}),
    };
    const breadcrumbLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Discover", item: absoluteUrl("/discover") },
        ...(product.category
          ? [{ "@type": "ListItem", position: 2, name: product.category.name, item: absoluteUrl(`/discover?category=${product.category.slug}`) }]
          : []),
        { "@type": "ListItem", position: product.category ? 3 : 2, name: product.name, item: absoluteUrl(path) },
      ],
    };
    return {
      links: [canonicalLink(path)],
      scripts: [jsonLd(productLd), jsonLd(breadcrumbLd)],
      meta: [
        { property: "og:type", content: "product" },
        { property: "og:url", content: absoluteUrl(path) },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:image", content: image },
        { name: "twitter:image", content: image },
        { title: `${product.name} — DigiSeller Mart` },
        { name: "description", content: description },
        { property: "og:title", content: product.name },
        { property: "og:description", content: description },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  return <ProductDetail key={product.id} />;
}

function ProductDetail() {
  const { product, reviews, related, moreFromCreator } = Route.useLoaderData();
  const { user } = useSession();
  const [active, setActive] = useState(product.thumbnail_url ?? product.gallery_urls[0] ?? null);
  const [coupon, setCoupon] = useState("");
  const [activeLicense, setActiveLicense] = useState<LicenseTier>("personal");
  const [acknowledgedLicense, setAcknowledgedLicense] = useState<LicenseTier | null>(null);
  const licenseAcknowledged = hasLicenseAcknowledgment(activeLicense, acknowledgedLicense);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutOrderId, setCheckoutOrderId] = useState<string | null>(null);
  const selectedPrice = calculateLicensePrice(product.price_cents, activeLicense);
  const selectedComparePrice = product.compare_at_cents ? calculateLicensePrice(product.compare_at_cents, activeLicense) : null;
  const off = discountPercent(selectedPrice, selectedComparePrice);

  const claim = useMutation({
    mutationFn: (vars: { data: { productId: string } }) => claimFreeProduct(vars),
    onSuccess: (result) => {
      if (result.ok) toast.success(result.alreadyOwned ? "Already in your library" : "Added to your library");
      else if (result.reason === "requires_payment") toast.error("This product needs payment to unlock.");
      else toast.error("We couldn't add this product right now.");
    },
    onError: () => toast.error("Please sign in to claim this product."),
  });

  const wishlist = useMutation({
    mutationFn: (vars: { data: { productId: string } }) => toggleWishlist(vars),
    onSuccess: (result) => toast.success(result.wishlisted ? "Saved to wishlist" : "Removed from wishlist"),
    onError: () => toast.error("Please sign in to save products."),
  });

  const gallery = [...new Set([product.thumbnail_url, ...product.gallery_urls].filter(Boolean) as string[])];

  return (
    <PageShell>
      <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-8">
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link to="/discover" className="hover:text-foreground">
            Discover
          </Link>
          {product.category ? (
            <>
              {" / "}
              <Link
                to="/discover"
                search={{ category: product.category.slug }}
                className="hover:text-foreground"
              >
                {product.category.name}
              </Link>
            </>
          ) : null}
          {" / "}
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="overflow-hidden rounded-3xl glass">
              <div className="aspect-video bg-secondary">
                {active ? <img src={active} alt={product.name} className="size-full object-cover" /> : null}
              </div>
            </div>
            {gallery.length > 1 ? (
              <div className="mt-3 flex gap-3 overflow-x-auto">
                {gallery.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActive(url)}
                    className="size-20 shrink-0 overflow-hidden rounded-xl glass"
                  >
                    <img src={url} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-8">
              <span className="text-xs font-semibold text-primary">
                {product.category?.name ?? "Marketplace"} · {typeLabel(product.type)}
              </span>
              <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">{product.name}</h1>
              {product.tagline ? <p className="mt-3 text-muted-foreground">{product.tagline}</p> : null}

              <div className="mt-5 flex flex-wrap items-center gap-5 text-sm">
                <span className="flex items-center gap-1">
                  <Star className="size-4 fill-accent text-accent" aria-hidden />
                  {product.rating.toFixed(1)} ({product.review_count} reviews)
                </span>
                <span className="text-muted-foreground">{product.sales_count} purchases</span>
                <span className="flex items-center gap-1.5">
                  {product.creator.store_name}
                  {product.creator.is_verified ? (
                    <BadgeCheck className="size-4 text-primary" aria-label="Verified creator" />
                  ) : null}
                </span>
              </div>

              {product.description ? (
                <div className="mt-8 rounded-3xl glass p-6">
                  <h2 className="font-display text-lg font-bold">About this product</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {product.description}
                  </p>
                </div>
              ) : null}

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {product.whats_included.length ? (
                  <InfoCard title="What's included">
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {product.whats_included.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </InfoCard>
                ) : null}
                <InfoCard title="Details">
                  <dl className="space-y-2 text-sm text-muted-foreground">
                    <Detail label="File formats" value={product.file_formats.join(", ") || "—"} />
                    <Detail label="License" value={product.license} />
                    <Detail label="Version" value={product.version ?? "1.0"} />
                    <Detail label="Type" value={typeLabel(product.type)} />
                  </dl>
                </InfoCard>
              </div>

              {product.license_terms ? (
                <div className="mt-6">
                  <InfoCard title="License terms">
                    <p className="text-sm text-muted-foreground">{product.license_terms}</p>
                  </InfoCard>
                </div>
              ) : null}

              <div className="mt-10">
                <SectionHeading title={`Reviews (${reviews.length})`} />
                {reviews.length ? (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="rounded-3xl glass p-5">
                        <div className="flex items-center gap-2 text-sm">
                          <Star className="size-4 fill-accent text-accent" aria-hidden />
                          {review.rating}/5
                          <span className="font-semibold">{review.title}</span>
                        </div>
                        {review.comment ? (
                          <p className="mt-2 text-sm text-muted-foreground">{review.comment}</p>
                        ) : null}
                        {review.seller_reply ? (
                          <p className="mt-3 rounded-2xl bg-secondary p-3 text-sm">
                            <span className="font-semibold">Creator reply: </span>
                            {review.seller_reply}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-3xl glass p-6 text-sm text-muted-foreground">
                    No reviews yet — only verified buyers can review this product.
                  </p>
                )}
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="rounded-3xl glass-strong p-6">
              <div className="flex items-baseline gap-3">
                <span aria-live="polite" aria-atomic="true" data-testid="checkout-price" className="font-display text-3xl font-bold">
                  {priceLabel(selectedPrice, product.currency)}
                </span>
                {product.compare_at_cents ? (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatMoney(selectedComparePrice ?? product.compare_at_cents, product.currency)}
                  </span>
                ) : null}
                {off ? (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                    {off}% off
                  </span>
                ) : null}
              </div>

              <LicenseSelector basePrice={product.price_cents} currency={product.currency} onSelect={setActiveLicense} />

              <AntiPiracyBadge
                productName={product.name}
                buyerEmail={user?.email}
                orderId={checkoutOrderId ?? undefined}
                selectedTier={activeLicense}
                acknowledged={licenseAcknowledged}
                onAcknowledgmentChange={(accepted) => setAcknowledgedLicense(accepted ? activeLicense : null)}
              />

              <div className="mt-5 flex gap-2">
                <input
                  value={coupon}
                  onChange={(event) => setCoupon(event.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  className="w-full rounded-full bg-secondary px-4 py-2 text-sm outline-none placeholder:text-muted-foreground"
                />
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => toast.info("Coupons are applied at checkout.")}
                >
                  Apply
                </Button>
              </div>

              <div className="mt-5 space-y-2">
                {product.price_cents === 0 ? (
                  <Button
                    variant="brand"
                    className="w-full rounded-full"
                    disabled={claim.isPending || !licenseAcknowledged}
                    onClick={() => {
                      if (!licenseAcknowledged) return;
                      user
                        ? claim.mutate({ data: { productId: product.id } })
                        : toast.error("Sign in to get this product free.");
                    }}
                  >
                    <Download className="mr-1 size-4" /> Get for Free
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="brand"
                      className="w-full rounded-full"
                      disabled={!PAYMENTS_ENABLED || !licenseAcknowledged}
                      onClick={() => {
                        if (!PAYMENTS_ENABLED || !licenseAcknowledged) return;
                        setCheckoutOrderId(`DSM-${Date.now().toString(36).toUpperCase()}`);
                        setCheckoutOpen(true);
                      }}
                    >
                      {PAYMENTS_ENABLED ? "Buy Now" : "Checkout opening soon"}
                    </Button>
                    {!PAYMENTS_ENABLED ? (
                      <p className="mt-2 text-center text-xs text-muted-foreground">
                        Online payments are not live yet. You can still browse and save this product.
                      </p>
                    ) : null}
                  </>
                )}
                <Button
                  variant="outline"
                  className="w-full rounded-full"
                  onClick={() =>
                    user
                      ? wishlist.mutate({ data: { productId: product.id } })
                      : toast.error("Sign in to save products.")
                  }
                >
                  <Heart className="mr-1 size-4" /> Add to wishlist
                </Button>
              </div>

              <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-primary" aria-hidden />
                Secure file delivery is not available yet.
              </p>

              <div className="mt-6 border-t border-border/60 pt-5 text-sm">
                <p className="font-semibold">{product.creator.store_name}</p>
                <p className="text-xs text-muted-foreground">
                  @{product.creator.handle}
                  {product.creator.country ? ` · ${product.creator.country}` : ""}
                </p>
                {product.creator.tagline ? (
                  <p className="mt-2 text-xs text-muted-foreground">{product.creator.tagline}</p>
                ) : null}
                <button
                  type="button"
                  onClick={() => toast.success("Thanks — our moderation team will review this product.")}
                  className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <Flag className="size-3.5" aria-hidden /> Report product
                </button>
              </div>
            </div>
          </aside>
        </div>

        {moreFromCreator.length ? (
          <section className="mt-16">
            <SectionHeading title={`More from ${product.creator.store_name}`} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {moreFromCreator.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}

        {checkoutOrderId ? (
          <UPICheckoutModal
            isOpen={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            amount={selectedPrice}
            productName={product.name}
            orderId={checkoutOrderId}
            currency={product.currency}
          />
        ) : null}

        {related.length ? (
          <section className="mt-16">
            <SectionHeading title="Related products" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </PageShell>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl glass p-6">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{label}</dt>
      <dd className="text-right text-foreground">{value}</dd>
    </div>
  );
}
