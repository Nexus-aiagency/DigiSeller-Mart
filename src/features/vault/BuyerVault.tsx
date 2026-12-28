import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, FileText, Lock, Search, ShieldCheck } from "lucide-react";
import { getMyVault, getVaultLicenseDetails } from "@/lib/vault.functions";
import { VAULT_FILTERS, matchesVaultFilter, type VaultFilter, type VaultItem } from "@/lib/vault";
import { typeLabel } from "@/lib/format";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function BuyerVault() {
  const [filter, setFilter] = useState<VaultFilter>("All Assets");
  const [search, setSearch] = useState("");
  const [selectedEntitlementId, setSelectedEntitlementId] = useState<string | null>(null);

  const vault = useQuery({
    queryKey: ["my-vault"],
    queryFn: () => getMyVault(),
    retry: false,
  });

  const licenseDetails = useQuery({
    queryKey: ["vault-license-details", selectedEntitlementId],
    queryFn: () => getVaultLicenseDetails({ data: { entitlementId: selectedEntitlementId! } }),
    enabled: Boolean(selectedEntitlementId),
    retry: false,
  });

  const items: VaultItem[] = vault.data ?? [];
  const filtered = items.filter((item) => matchesVaultFilter(item, filter, search));

  return (
    <PageShell>
      <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Buyer Vault</p>
            <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">My Digital Vault</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Verified purchases and license records authorized by your account.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/discover">Browse Marketplace</Link>
          </Button>
        </div>

        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {VAULT_FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  filter === tab
                    ? "bg-primary text-primary-foreground"
                    : "glass text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-full glass px-4 py-2 md:w-72">
            <Search className="size-4 text-muted-foreground" aria-hidden />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your vault…"
              aria-label="Search your vault"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {vault.isLoading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-64 rounded-3xl" />
            ))}
          </div>
        ) : vault.isError ? (
          <div className="mt-8 rounded-3xl glass p-8 text-center">
            <AlertCircle className="mx-auto size-8 text-muted-foreground" aria-hidden />
            <h2 className="mt-4 font-display text-xl font-bold">Vault currently unavailable</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Your verified purchases could not be loaded because the backend database is not connected yet.
            </p>
          </div>
        ) : filtered.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-3xl glass card-lift">
                <div className="aspect-video bg-secondary">
                  {item.product?.thumbnail_url ? (
                    <img
                      src={item.product.thumbnail_url}
                      alt={item.product.name}
                      className="size-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-5">
                  <span className="text-xs font-semibold text-primary">
                    {item.product ? typeLabel(item.product.type) : "Digital Asset"}
                  </span>
                  <h2 className="mt-1 font-display text-base font-bold">
                    {item.product?.name ?? "Unavailable product"}
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.product?.creator?.store_name ? `by ${item.product.creator.store_name}` : "Verified order"}
                    {item.product?.version ? ` · v${item.product.version}` : ""}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setSelectedEntitlementId(item.id)}
                    >
                      <FileText className="mr-1 size-3.5" /> License details
                    </Button>
                    {item.product?.slug ? (
                      <Button asChild size="sm" variant="ghost" className="rounded-full">
                        <Link to="/product/$slug" params={{ slug: item.product.slug }}>
                          View listing
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Lock className="size-3" aria-hidden />
                    Secure file downloads will be enabled after storage integration.
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl glass p-10 text-center">
            <ShieldCheck className="mx-auto size-8 text-primary" aria-hidden />
            <h2 className="mt-4 font-display text-xl font-bold">No verified purchases in your vault</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Completed orders with verified payment entitlements appear here.
            </p>
            <Button asChild variant="brand" className="mt-5 rounded-full">
              <Link to="/discover">Explore products</Link>
            </Button>
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(selectedEntitlementId)}
        onOpenChange={(open) => {
          if (!open) setSelectedEntitlementId(null);
        }}
      >
        <DialogContent className="rounded-3xl glass-strong">
          <DialogHeader>
            <DialogTitle>License &amp; Entitlement Record</DialogTitle>
            <DialogDescription>
              Re-authorized directly from your verified order record.
            </DialogDescription>
          </DialogHeader>
          {licenseDetails.isLoading ? (
            <Skeleton className="h-32 rounded-2xl" />
          ) : licenseDetails.isError ? (
            <p className="text-sm text-destructive">
              License details are currently unavailable for this entitlement.
            </p>
          ) : licenseDetails.data ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Product</dt>
                <dd className="font-semibold text-right">{licenseDetails.data.productName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Order ID</dt>
                <dd className="font-mono text-xs text-right">{licenseDetails.data.orderId}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Purchased</dt>
                <dd className="text-right">
                  {new Date(licenseDetails.data.purchasedAt).toLocaleDateString()}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Certificate</dt>
                <dd className="text-right text-muted-foreground">Not yet issued</dd>
              </div>
              {licenseDetails.data.currentTerms ? (
                <div className="border-t border-border/60 pt-3">
                  <dt className="text-xs font-semibold uppercase text-muted-foreground">Current listing terms</dt>
                  <dd className="mt-1 text-xs text-muted-foreground">{licenseDetails.data.currentTerms}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
