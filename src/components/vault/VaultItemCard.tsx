import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Archive, Download, FileCheck2, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { typeLabel } from "@/lib/format";
import type { VaultItem } from "@/lib/vault";

export function VaultItemCard({ item, onCertificate }: { item: VaultItem; onCertificate: (id: string) => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  const product = item.product;
  return (
    <article className="group min-w-0 overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-license-primary/60 motion-reduce:transition-none">
      <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
        {product?.thumbnail_url && !imageFailed ? (
          <img src={product.thumbnail_url} alt={product.name} loading="lazy" onError={() => setImageFailed(true)} className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transform-none" />
        ) : <div className="flex size-full items-center justify-center"><Archive className="size-10 text-muted-foreground" aria-hidden /></div>}
        {product?.version ? <span className="absolute bottom-3 left-3 rounded border border-border bg-background/90 px-2 py-1 text-xs backdrop-blur">Current v{product.version}</span> : null}
      </div>
      <div className="p-5">
        <p className="mb-2 text-xs font-medium text-accent">{product ? typeLabel(product.type) : "Purchased asset"}</p>
        <h2 className="min-h-12 break-words font-display text-lg font-semibold leading-6 tracking-normal">
          {product ? <Link to="/product/$slug" params={{ slug: product.slug }} className="hover:text-primary">{product.name}</Link> : "Unavailable product"}
        </h2>
        <p className="mt-2 truncate text-sm text-muted-foreground">{product?.creator?.store_name ?? "Creator unavailable"}</p>
        <p className="mt-4 text-xs text-muted-foreground">Purchased {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(item.purchasedAt))}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button disabled variant="brand" size="sm" className="rounded-md" title="Secure file delivery is not available yet"><Download aria-hidden className="size-4 shrink-0" />Download</Button>
          <Button onClick={() => onCertificate(item.id)} variant="outline" size="sm" className="rounded-md" aria-label={`License Certificate for ${product?.name ?? "unavailable product"}`}><FileCheck2 aria-hidden className="size-4 shrink-0" />License</Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Downloads unavailable · certificate not issued</p>
        {product ? <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">Product details <ArrowUpRight className="size-3" aria-hidden /></Link> : null}
      </div>
    </article>
  );
}