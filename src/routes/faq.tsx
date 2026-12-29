import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site-config";
import { absoluteUrl, buildBreadcrumbSchema, buildFaqSchema, canonicalLink, jsonLd } from "@/lib/seo";

const FAQS = [
  {
    question: `What is ${SITE_NAME}?`,
    answer: `${SITE_NAME} is an India-first marketplace for digital products such as templates, ebooks, courses, AI prompt packs and design assets made by independent creators. All prices are shown in Indian rupees (INR).`,
  },
  {
    question: "How do I get a product after I buy it?",
    answer:
      "Your purchases appear in your personal library and vault after you sign in. From there you can open or download the files you own.",
  },
  {
    question: "Are there free products?",
    answer:
      "Yes. Some creators list free products. Sign in and claim them to add them to your library at no cost.",
  },
  {
    question: "What licence do I get with a product?",
    answer:
      "Every product page states its licence and what is included. Read the licence before you buy so you know whether you may use the files for personal work, client work or your own business.",
  },
  {
    question: "Who can leave a review?",
    answer: "Only verified buyers can review a product, so ratings come from people who actually own it.",
  },
  {
    question: "How do I sell my digital products here?",
    answer:
      "Open a creator storefront from the Sell page, add your product details and files, and publish it. Buyers can then find it through Discover and its category.",
  },
  {
    question: "What is the BusinessFlow Kit?",
    answer:
      "BusinessFlow Kit is a client payment tracker for Google Sheets and Excel with an 18-page eBook and 9 WhatsApp reminder templates, made for freelancers and agencies. It costs a one-time INR 299.",
  },
  {
    question: "How do I contact support?",
    answer: `Email ${CONTACT_EMAIL} with your question and, if it is about an order, the email address you used to sign in.`,
  },
] as const;

const TITLE = `FAQ — buying and selling digital products on ${SITE_NAME}`;
const DESC =
  "Answers about buying, downloading, licences, free products and selling digital products on DigiSeller Mart, India's creator marketplace priced in INR.";

export const Route = createFileRoute("/faq")({
  head: () => ({
    links: [canonicalLink("/faq")],
    scripts: [
      jsonLd(buildFaqSchema(FAQS)),
      jsonLd(
        buildBreadcrumbSchema([
          { name: "Home", url: absoluteUrl("/") },
          { name: "FAQ", url: absoluteUrl("/faq") },
        ]),
      ),
    ],
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absoluteUrl("/faq") },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Faq,
});

function Faq() {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-5 py-14 md:px-8">
        <h1 className="font-display text-3xl font-bold">Frequently asked questions</h1>
        <p className="mt-3 text-muted-foreground">
          Quick answers about buying and selling on {SITE_NAME}. Still stuck? See{" "}
          <Link to="/about" className="underline">About</Link> or email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>.
        </p>
        <div className="mt-8 space-y-6">
          {FAQS.map((f) => (
            <section key={f.question}>
              <h2 className="font-display text-lg font-semibold">{f.question}</h2>
              <p className="mt-1 text-muted-foreground">{f.answer}</p>
            </section>
          ))}
        </div>
      </article>
    </PageShell>
  );
}
