import type { MarketProduct } from "@/lib/marketplace.functions";

export const homeResetUrl = "https://theaesthetichome.gumroad.com/l/7-day-home-reset";

// External listings are display-only; purchases and delivery stay with the creator.
export const homeResetProduct: MarketProduct = {
  id: "external-home-reset-planner",
  slug: "7-day-home-reset",
  name: "The Aesthetic Home — 7-Day Home Reset Planner",
  tagline: "Declutter, organize and refresh your home—one space at a time.",
  description: "A 10-page printable weekly guide with daily checklists, a weekly home reset checklist and reflection prompts.",
  type: "template",
  price_cents: 0,
  compare_at_cents: null,
  currency: "USD",
  thumbnail_url: null,
  gallery_urls: [],
  tags: ["Home", "Planner", "Organization"],
  file_formats: ["PDF"],
  license: "",
  license_terms: null,
  whats_included: ["7-day reset system", "10 printable pages", "Weekly reset checklist", "Reflection prompts"],
  version: null,
  rating: 0,
  review_count: 0,
  sales_count: 0,
  is_featured: false,
  published_at: null,
  creator: {
    id: "external-the-aesthetic-home",
    handle: "theaesthetichome",
    store_name: "The Aesthetic Home",
    tagline: null,
    avatar_url: null,
    is_verified: false,
    country: null,
  },
  category: { id: "productivity", slug: "productivity", name: "Productivity" },
};