import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/pricing")({
  beforeLoad: () => { throw redirect({ to: "/sell", statusCode: 301 }); },
  head: () => ({ meta: [
    { title: "Seller pricing — DigiSeller Mart" },
    { name: "description", content: "Get started selling digital products on DigiSeller Mart." },
    { property: "og:title", content: "Seller pricing — DigiSeller Mart" },
    { property: "og:description", content: "Open your DigiSeller Mart creator storefront." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
});