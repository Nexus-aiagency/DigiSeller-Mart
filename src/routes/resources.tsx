import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/resources")({
  beforeLoad: () => { throw redirect({ to: "/discover", statusCode: 301 }); },
  head: () => ({ meta: [
    { title: "Creator resources — DigiSeller Mart" },
    { name: "description", content: "Find creator-made digital resources on DigiSeller Mart." },
    { property: "og:title", content: "Creator resources — DigiSeller Mart" },
    { property: "og:description", content: "Discover templates, courses and digital resources." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
});