import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getMyLibrary, getMyOrders } from "@/lib/commerce.functions";
import { formatMoney, typeLabel } from "@/lib/format";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/useSession";

type LibraryRow = {
  id: string;
  download_count: number;
  product: {
    id: string;
    slug: string;
    name: string;
    thumbnail_url: string | null;
    type: string;
    creator: { store_name: string } | null;
  } | null;
};

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "My library — DigiSeller Mart" },
      {
        name: "description",
        content: "Access every digital product you own on DigiSeller Mart, plus your order history.",
      },
      { property: "og:title", content: "My library — DigiSeller Mart" },
      { property: "og:description", content: "Everything you own, ready to access and download." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Library,
});

function Library() {
  const { user, loading } = useSession();

  const library = useQuery({
    queryKey: ["my-library"],
    queryFn: () => getMyLibrary(),
    enabled: Boolean(user),
  });
  const orders = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => getMyOrders(),
    enabled: Boolean(user),
  });

  if (loading) return <PageShell><div className="p-10" /></PageShell>;

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-5 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Sign in to open your library</h1>
          <Button asChild variant="brand" className="mt-5 rounded-full">
            <Link to="/auth" search={{ mode: "login" }}>
              Log in
            </Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const rows = (library.data ?? []) as unknown as LibraryRow[];

  return (
    <PageShell>
      <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-8">
        <h1 className="font-display text-3xl font-bold md:text-4xl">My library</h1>
        <p className="mt-2 text-muted-foreground">Everything you own, ready to access.</p>

        {library.isLoading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-64 rounded-3xl" />
            ))}
          </div>
        ) : rows.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((row) => (
              <article key={row.id} className="overflow-hidden rounded-3xl glass card-lift">
                <div className="aspect-video bg-secondary">
                  {row.product?.thumbnail_url ? (
                    <img
                      src={row.product.thumbnail_url}
                      alt={row.product.name}
                      className="size-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-5">
                  <h2 className="font-display text-base font-bold">{row.product?.name}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {row.product ? typeLabel(row.product.type) : ""} ·{" "}
                    {row.product?.creator?.store_name ?? ""}
                  </p>
                  <div className="mt-4 flex gap-2">
                    {row.product ? (
                      <Button asChild size="sm" variant="brand" className="rounded-full">
                        <Link to="/product/$slug" params={{ slug: row.product.slug }}>
                          Open
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {row.download_count} download{row.download_count === 1 ? "" : "s"}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl glass p-10 text-center">
            <h2 className="font-display text-xl font-bold">Your library is empty</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Explore the marketplace and grab a free product to get started.
            </p>
            <Button asChild variant="brand" className="mt-5 rounded-full">
              <Link to="/discover">Explore products</Link>
            </Button>
          </div>
        )}

        <h2 className="mt-14 font-display text-2xl font-bold">Orders</h2>
        {orders.data?.length ? (
          <div className="mt-4 overflow-hidden rounded-3xl glass">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr className="border-b border-border/60">
                  <th className="p-4">Order</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.data.map((order) => (
                  <tr key={order.id} className="border-b border-border/40 last:border-0">
                    <td className="p-4 font-mono text-xs">{order.id.slice(0, 8)}</td>
                    <td className="p-4 capitalize">{order.status}</td>
                    <td className="p-4">{formatMoney(order.total_cents, order.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">No orders yet.</p>
        )}
      </div>
    </PageShell>
  );
}
