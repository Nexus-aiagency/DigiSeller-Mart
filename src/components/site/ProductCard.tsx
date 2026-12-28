import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import type { MarketProduct } from "@/lib/marketplace.functions";
import { discountPercent, formatMoney, priceLabel, typeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  product: MarketProduct;
  onWishlist?: ((product: MarketProduct) => void) | undefined;
  wishlisted?: boolean | undefined;
  eager?: boolean | undefined;
  externalUrl?: string | undefined;
  priceText?: string | undefined;
};

export function ProductCard({ product, onWishlist, wishlisted, eager, externalUrl, priceText }: Props) {
  const off = discountPercent(product.price_cents, product.compare_at_cents);

  const content = (
    <>
        <div className="relative aspect-video overflow-hidden bg-secondary">
          {product.thumbnail_url ? (
            <img
              src={product.thumbnail_url}
              alt={product.name}
              width={1280}
              height={720}
              loading={eager ? "eager" : "lazy"}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : null}
          {off ? (
            <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
              {off}% off
            </span>
          ) : null}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-primary">
              {product.category?.name ?? "Marketplace"} · {typeLabel(product.type)}
            </span>
            {!externalUrl ? <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="size-3 fill-accent text-accent" aria-hidden />
              {product.rating.toFixed(1)} ({product.review_count})
            </span> : null}
          </div>

          <h3 className="mt-2 font-display text-base font-bold leading-tight">{product.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">by {product.creator.store_name}</p>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-lg font-bold">
              {priceText ?? priceLabel(product.price_cents, product.currency)}
            </span>
            {product.compare_at_cents ? (
              <span className="text-sm text-muted-foreground line-through">
                {formatMoney(product.compare_at_cents, product.currency)}
              </span>
            ) : null}
          </div>
        </div>
    </>
  );

  const linkClass = "block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <article className="group relative overflow-hidden rounded-3xl glass card-lift">
      {externalUrl ? (
        <a href={externalUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {content}
        </a>
      ) : (
        <Link to="/product/$slug" params={{ slug: product.slug }} className={linkClass}>
          {content}
        </Link>
      )}

      {onWishlist ? (
        <button
          type="button"
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          onClick={() => onWishlist(product)}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full glass transition-colors hover:bg-secondary"
        >
          <Heart className={cn("size-4", wishlisted && "fill-accent text-accent")} />
        </button>
      ) : null}
    </article>
  );
}
