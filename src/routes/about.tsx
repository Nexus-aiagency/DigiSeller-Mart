import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site-config";
import { buildBreadcrumbSchema, canonicalLink, absoluteUrl, jsonLd, organizationLd } from "@/lib/seo";

const TITLE = `About ${SITE_NAME} — an India-first marketplace for digital products`;
const DESC =
  "DigiSeller Mart is an India-first marketplace where independent creators sell templates, ebooks, courses and AI prompt packs, priced in INR. Learn how it works and who runs it.";

export const Route = createFileRoute("/about")({
  head: () => ({
    links: [canonicalLink("/about")],
    scripts: [
      jsonLd(organizationLd),
      jsonLd(
        buildBreadcrumbSchema([
          { name: "Home", url: absoluteUrl("/") },
          { name: "About", url: absoluteUrl("/about") },
        ]),
      ),
    ],
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absoluteUrl("/about") },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-5 py-14 md:px-8">
        <h1 className="font-display text-3xl font-bold">About {SITE_NAME}</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {SITE_NAME} is an India-first marketplace for digital products. Independent creators list
          templates, ebooks, courses, AI prompt packs and design assets, and buyers see every price in
          Indian rupees (INR).
        </p>

        <h2 className="mt-10 font-display text-2xl font-semibold">What you can do here</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 text-muted-foreground">
          <li>
            <strong className="text-foreground">Buy:</strong> browse{" "}
            <Link to="/discover" className="underline">all products</Link> or{" "}
            <Link to="/categories" className="underline">categories</Link>. Purchases and claimed free products
            appear in your personal library after you sign in.
          </li>
          <li>
            <strong className="text-foreground">Sell:</strong> creators can{" "}
            <Link to="/sell" className="underline">open a storefront</Link> and list digital products.
          </li>
          <li>
            <strong className="text-foreground">Licences:</strong> each product page states the licence and what is
            included, so you know how you may use the files.
          </li>
        </ul>

        <h2 className="mt-10 font-display text-2xl font-semibold">Who runs it</h2>
        <p className="mt-3 text-muted-foreground">
          {SITE_NAME} is built and operated by Nexus AI Agency, an India-based team that builds websites and
          automation for small businesses. Our first in-house product is the{" "}
          <Link to="/businessflow-kit" className="underline">BusinessFlow Kit</Link>, a client payment tracker
          with WhatsApp reminder templates for freelancers and agencies.
        </p>

        <h2 className="mt-10 font-display text-2xl font-semibold">Contact</h2>
        <p className="mt-3 text-muted-foreground">
          Questions, seller enquiries or problems with an order: write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>. Common answers are in the{" "}
          <Link to="/faq" className="underline">FAQ</Link>.
        </p>
      </article>
    </PageShell>
  );
}
