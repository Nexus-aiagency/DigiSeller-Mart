import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Archive, Search, Sparkles, LayoutTemplate, BookOpen, Code2, ArrowRight, AlertCircle, RefreshCw, FileCheck2, X } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getMyVault, getVaultLicenseDetails } from "@/lib/vault.functions";
import { VAULT_FILTERS, matchesVaultFilter, type VaultFilter } from "@/lib/vault";
import { VaultItemCard } from "./VaultItemCard";

const icons = [Archive, Sparkles, LayoutTemplate, BookOpen, Code2];

export function BuyerVault() {
  const fetchVault = useServerFn(getMyVault);
  const fetchLicense = useServerFn(getVaultLicenseDetails);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<VaultFilter>("All Assets");
  const [certificateId, setCertificateId] = useState<string | null>(null);
  const vault = useQuery({ queryKey: ["buyer-vault"], queryFn: () => fetchVault(), retry: 1, gcTime: 0 });
  const certificate = useQuery({
    queryKey: ["vault-license", certificateId],
    queryFn: () => {
      if (!certificateId) throw new Error("No purchase selected");
      return fetchLicense({ data: { entitlementId: certificateId } });
    },
    enabled: certificateId !== null, retry: 1, gcTime: 0,
  });
  const items = vault.data ?? [];
  const visible = useMemo(() => items.filter(item => matchesVaultFilter(item, filter, search)), [vault.data, filter, search]);
  function resetFilters() { setSearch(""); setFilter("All Assets"); }

  return (
    <PageShell>
      <main className="mx-auto min-h-[65vh] max-w-[1440px] px-5 py-10 md:px-8 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-8">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent"><Archive className="size-4" aria-hidden />Your collection</p>
            <h1 className="font-display text-3xl font-bold tracking-normal md:text-4xl">My Digital Vault</h1>
            <p className="mt-3 text-muted-foreground">Your purchased digital assets, all in one place.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground" aria-live="polite">{vault.isPending ? "Loading collection…" : vault.isError ? "Collection unavailable" : `${items.length} product${items.length === 1 ? "" : "s"}`}</span>
            <Button asChild variant="outline" className="rounded-md"><Link to="/discover">Explore products<ArrowRight className="size-4" aria-hidden /></Link></Button>
          </div>
        </div>

        <div className="my-7 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Asset category filters">
            {VAULT_FILTERS.map((category, index) => {
              const Icon = icons[index] ?? Archive;
              return <Button key={category} variant={filter === category ? "brand" : "ghost"} aria-pressed={filter === category} onClick={() => setFilter(category)} className="rounded-md text-xs"><Icon className="size-4" aria-hidden />{category}</Button>;
            })}
          </div>
          <div className="relative w-full xl:w-72">
            <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" aria-hidden />
            <Input aria-label="Search vault by product name or tags" placeholder="Search your assets…" value={search} onChange={event => setSearch(event.target.value)} className="h-10 rounded-md pl-9 pr-9" />
            {search ? <Button variant="ghost" size="icon" className="absolute right-1 top-1 size-8" aria-label="Clear search" onClick={() => setSearch("")}><X className="size-4" /></Button> : null}
          </div>
        </div>

        {vault.isPending ? <div aria-label="Loading vault" role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="overflow-hidden rounded-lg border border-border"><Skeleton className="aspect-[16/10] rounded-none" /><div className="space-y-4 p-5"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-9 w-full" /></div></div>)}</div>
          : vault.isError ? <div role="alert" className="py-20 text-center"><AlertCircle className="mx-auto mb-5 size-10 text-destructive" aria-hidden /><h2 className="font-display text-xl font-semibold">Your vault couldn’t be loaded</h2><p className="mt-2 text-sm text-muted-foreground">Please try again. Your purchases have not changed.</p><Button variant="brand" className="mt-6 rounded-md" onClick={() => void vault.refetch()} disabled={vault.isFetching}><RefreshCw className="size-4" />Try again</Button></div>
          : !items.length ? <div className="py-20 text-center"><Archive className="mx-auto mb-5 size-12 text-license-highlight" aria-hidden /><h2 className="font-display text-xl font-semibold">Your vault is empty.</h2><p className="mt-2 text-sm text-muted-foreground">Explore digital products to get started.</p><Button asChild variant="brand" className="mt-6 rounded-md"><Link to="/discover">Explore products<ArrowRight className="size-4" /></Link></Button></div>
          : !visible.length ? <div className="py-20 text-center" role="status"><Search className="mx-auto mb-5 size-10 text-muted-foreground" aria-hidden /><h2 className="font-display text-xl font-semibold">No matching assets</h2><p className="mt-2 text-sm text-muted-foreground">No products match this search and category.</p><Button variant="outline" onClick={resetFilters} className="mt-6 rounded-md">Clear filters</Button></div>
          : <><p className="mb-4 text-xs text-muted-foreground" role="status">Showing {visible.length} of {items.length} products</p><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{visible.map(item => <VaultItemCard key={item.id} item={item} onCertificate={setCertificateId} />)}</div></>}
      </main>

      <Dialog open={certificateId !== null} onOpenChange={open => { if (!open) setCertificateId(null); }}>
        <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg border-license-border bg-license-surface">
          <DialogHeader>
            <FileCheck2 className="mb-3 size-8 text-license-highlight" aria-hidden />
            <DialogTitle className="font-display text-xl tracking-normal">License Certificate</DialogTitle>
            <DialogDescription>Purchase details and certificate availability</DialogDescription>
          </DialogHeader>
          {certificate.isPending ? <div role="status" aria-label="Loading license details" className="space-y-3"><Skeleton className="h-8" /><Skeleton className="h-16" /></div>
            : certificate.isError ? <div role="alert"><p className="text-sm text-muted-foreground">These purchase details could not be loaded for your account.</p><Button onClick={() => void certificate.refetch()} variant="outline" className="mt-4" disabled={certificate.isFetching}><RefreshCw className="size-4" />Try again</Button></div>
            : certificate.data ? <>
              <h3 className="break-words font-display text-lg font-semibold">{certificate.data.productName}</h3>
              <dl className="divide-y divide-border text-sm">
                <div className="py-3"><dt className="text-muted-foreground">Order reference</dt><dd className="mt-1 break-all font-mono text-xs">{certificate.data.orderId}</dd></div>
                <div className="py-3"><dt className="text-muted-foreground">Purchase date</dt><dd className="mt-1">{new Intl.DateTimeFormat("en-IN", { dateStyle: "long" }).format(new Date(certificate.data.purchasedAt))}</dd></div>
                <div className="py-3"><dt className="text-muted-foreground">Purchased license tier</dt><dd className="mt-1">Not recorded</dd></div>
              </dl>
              <div className="border-t border-border pt-4"><h4 className="text-sm font-semibold">Certificate unavailable</h4><p className="mt-2 text-sm leading-relaxed text-muted-foreground">This purchase does not have an issued license certificate or stored license terms. Your checkout selection alone does not establish license rights.</p></div>
              {certificate.data.currentTerms ? <div className="border-t border-border pt-4"><h4 className="text-sm font-semibold">Current product terms</h4><p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{certificate.data.currentTerms}</p><p className="mt-2 text-xs text-muted-foreground">Current listing terms, not a snapshot of the terms at purchase.</p></div> : null}
            </> : null}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}