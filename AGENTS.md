<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- External homepage listings reuse ProductCard with an explicit outbound URL; checkout and delivery remain on the source site to avoid implying local ownership or fulfillment.
- Product licensing UI lives in src/components/product/LicenseSelector.tsx and integrates with the TanStack product route, not a parallel pages directory; prices use integer minor units and client-side selections do not grant entitlements.
- Buyer Vault uses a feature component and a protected TanStack leaf at /vault, not src/pages; server reads authorize buyer entitlements, paid orders, and matching order items before fetching product metadata, because frontend checkout simulations are not proof of purchase.
- Vault license details re-authorize the entitlement on every request and never infer purchased rights or versions from mutable listing metadata, because checkout does not yet persist license snapshots or issue certificates.
- AntiPiracyBadge is a UI-only preview integrated into the product sidebar; acknowledgment is scoped to the selected license and never proves payment or server-applied watermarking, because secure fulfillment is not yet implemented.
