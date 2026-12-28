import { createFileRoute } from "@tanstack/react-router";
import { BuyerVault } from "@/components/vault/BuyerVault";

export const Route = createFileRoute("/_authenticated/vault")({
  head: () => ({
    meta: [
      { title: "My Digital Vault — DigiSeller Mart" },
      {
        name: "description",
        content: "Your purchased digital assets and authorized purchase details on DigiSeller Mart.",
      },
      { property: "og:title", content: "My Digital Vault — DigiSeller Mart" },
      { property: "og:description", content: "Access your personal collection of purchased digital products." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BuyerVault,
});
