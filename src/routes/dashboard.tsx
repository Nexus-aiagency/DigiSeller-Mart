import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getMyProducts, getSellerStats, updateProductStatus } from "@/lib/seller.functions";
import { formatMoney, priceLabel, typeLabel } from "@/lib/format";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/useSession";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Seller dashboard — DigiSeller Mart" },
      {
        name: "description",
        content: "Track revenue, orders, customers and product performance for your DigiSeller Mart store.",
      },
      { property: "og:title", content: "Seller dashboard — DigiSeller Mart" },
      { property: "og:description", content: "Your store revenue, orders and product performance." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user, loading } = useSession();
  const queryClient = useQueryClient();

  const stats = useQuery({
    queryKey: ["seller-stats"],
    queryFn: () => getSellerStats(),
    enabled: Boolean(user),
  });
  const products = useQuery({
    queryKey: ["my-products"],
    queryFn: () => getMyProducts(),
    enabled: Boolean(user),
  });

  const setStatus = useMutation({
    mutationFn: (vars: { data: { productId: string; status: "draft" | "private" | "public" } }) =>
      updateProductStatus(vars),
    onSuccess: () => {
      toast.success("Product updated");
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    onError: () => toast.error("We couldn't update that product."),
  });

  if (loading) return <PageShell><div className="p-10" /></PageShell>;

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-5 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Sign in to view your dashboard</h1>
          <Button asChild variant="brand" className="mt-5 rounded-full">
            <Link to="/auth" search={{ mode: "login" }}>
              Log in
            </Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold md:text-4xl">Seller dashboard</h1>
            <p className="mt-2 text-muted-foreground">Revenue, orders and product performance.</p>
          </div>
          <Button asChild variant="brand" className="rounded-full">
            <Link to="/sell">New product</Link>
          </Button>
        </div>

        {stats.isLoading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-3xl" />
            ))}
          </div>
        ) : stats.data && !stats.data.hasStore ? (
          <div className="mt-8 rounded-3xl glass p-8">
            <h2 className="font-display text-xl font-bold">You don't have a storefront yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Open one in a minute and publish your first product.
            </p>
            <Button asChild variant="brand" className="mt-5 rounded-full">
              <Link to="/sell">Open my storefront</Link>
            </Button>
          </div>
        ) : stats.data ? (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Net revenue" value={formatMoney(stats.data.revenueCents)} />
              <Stat label="Orders" value={String(stats.data.orders)} />
              <Stat label="Customers" value={String(stats.data.customers)} />
              <Stat label="Avg. order" value={formatMoney(stats.data.avgOrderCents)} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Marketplace fee currently {stats.data.feePercent}% per sale · {stats.data.unitsSold} units sold
              across {stats.data.products} product{stats.data.products === 1 ? "" : "s"}.
            </p>

            <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
              <section>
                <h2 className="mb-4 font-display text-xl font-bold">Your products</h2>
                {products.isLoading ? (
                  <Skeleton className="h-64 rounded-3xl" />
                ) : products.data?.length ? (
                  <div className="overflow-hidden rounded-3xl glass">
                    <table className="w-full text-sm">
                      <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <tr className="border-b border-border/60">
                          <th className="p-4">Product</th>
                          <th className="p-4">Price</th>
                          <th className="p-4">Sales</th>
                          <th className="p-4">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.data.map((product) => (
                          <tr key={product.id} className="border-b border-border/40 last:border-0">
                            <td className="p-4">
                              <p className="font-semibold">{product.name}</p>
                              <p className="text-xs text-muted-foreground">{typeLabel(product.type)}</p>
                            </td>
                            <td className="p-4">{priceLabel(product.price_cents, product.currency)}</td>
                            <td className="p-4">{product.sales_count}</td>
                            <td className="p-4">
                              {product.status === "public" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="rounded-full"
                                  disabled={setStatus.isPending}
                                  onClick={() =>
                                    setStatus.mutate({
                                      data: { productId: product.id, status: "draft" },
                                    })
                                  }
                                >
                                  Unpublish
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="brand"
                                  className="rounded-full"
                                  disabled={setStatus.isPending}
                                  onClick={() =>
                                    setStatus.mutate({
                                      data: { productId: product.id, status: "public" },
                                    })
                                  }
                                >
                                  Publish
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-3xl glass p-8 text-sm text-muted-foreground">
                    No products yet. <Link to="/sell" className="text-primary hover:underline">Create your first one.</Link>
                  </div>
                )}
              </section>

              <aside>
                <h2 className="mb-4 font-display text-xl font-bold">Recent sales</h2>
                <div className="rounded-3xl glass p-5">
                  {stats.data.recent.length ? (
                    <ul className="space-y-4 text-sm">
                      {stats.data.recent.map((sale) => (
                        <li key={sale.id} className="flex justify-between gap-3">
                          <span>{sale.product}</span>
                          <span className="font-semibold">{formatMoney(sale.amountCents)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No sales yet. Share your product links to get your first buyers.
                    </p>
                  )}
                </div>
              </aside>
            </div>
          </>
        ) : null}
      </div>
    </PageShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl glass p-5">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-bold">{value}</p>
    </div>
  );
}
