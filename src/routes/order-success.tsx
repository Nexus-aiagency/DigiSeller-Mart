import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Download, Home } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/order-success")({
  validateSearch: (search: Record<string, unknown>): { orderId?: string | undefined } => ({
    orderId: typeof search["orderId"] === "string" ? search["orderId"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Order confirmed — DigiSeller Mart" },
      { name: "description", content: "Your order was confirmed and your purchase is on its way to your library." },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Order confirmed — DigiSeller Mart" },
      { property: "og:description", content: "Your order was confirmed and your purchase is on its way to your library." },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OrderSuccessPage,
});

function OrderSuccessPage() {
  const { orderId } = Route.useSearch();

  return (
    <PageShell>
      <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-24 text-center">
        <span className="relative flex size-20 items-center justify-center">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/20" />
          <span className="flex size-20 items-center justify-center rounded-full bg-primary/15">
            <CheckCircle2 className="size-10 text-primary" />
          </span>
        </span>

        <h1 className="mt-8 font-display text-3xl font-bold">Payment successful</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Thank you for your purchase. Your order is confirmed and the product will appear in your
          library shortly.
        </p>
        {orderId ? (
          <p className="mt-4 rounded-full bg-secondary px-4 py-2 font-mono text-xs text-muted-foreground">
            Order ID: <span className="text-foreground">{orderId}</span>
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild variant="brand" className="rounded-full">
            <Link to="/library">
              <Download className="mr-1 size-4" /> Go to My Library
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/">
              <Home className="mr-1 size-4" /> Back to home
            </Link>
          </Button>
        </div>
      </div>
    </PageShell>
  );
}
