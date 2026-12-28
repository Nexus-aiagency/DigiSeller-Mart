/**
 * Central SEO helpers. Set SITE_URL in your host's environment to your real
 * production domain (e.g. https://digiseller.in); the fallback is the Lovable URL.
 */
export const SITE_NAME = "DigiSeller Mart";
export const SITE_URL = (
  (typeof process !== "undefined" ? process.env?.["SITE_URL"] : undefined) ??
  "https://digiseller-mart.lovable.app"
).replace(/\/$/, "");
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.png`;

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function canonicalLink(path: string) {
  return { rel: "canonical", href: absoluteUrl(path) };
}

/** Returns a TanStack `scripts` entry that renders JSON-LD in <head>. */
export function jsonLd(data: unknown) {
  return {
    type: "application/ld+json",
    // "<" is escaped so product text can never close the script tag.
    children: JSON.stringify(data).replace(/</g, "\\u003c"),
  };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.svg`,
  description:
    "DigiSeller Mart is an India-first marketplace for templates, ebooks, courses, AI prompt packs and other digital downloads made by independent creators.",
};

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "en-IN",
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/discover?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

/**
 * SAFETY SWITCH. The current UPI modal is a front-end simulation: it never talks to a
 * payment gateway, "Verify Payment" always succeeds after ~1 second, no order is stored,
 * and the payee UPI ID is a placeholder. Keep this false until a real gateway
 * (e.g. Razorpay/Cashfree) creates orders and confirms payments server-side.
 */
export const PAYMENTS_ENABLED = false;
type FaqItem = {
  question: string;
  answer: string;
};

type BreadcrumbItem = {
  name: string;
  url: string;
};

type ProductSchemaInput = {
  name: string;
  description: string;
  url: string;
  image: string;
  priceCents: number;
  currency: string;
  category?: string;
  rating?: number;
  reviewCount?: number;
};

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqSchema(faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildProductSchema(product: ProductSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: absoluteUrl(product.image),
    category: product.category,
    offers: {
      "@type": "Offer",
      url: product.url,
      priceCurrency: product.currency,
      price: (product.priceCents / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}
