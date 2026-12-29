/**
 * SINGLE SOURCE OF TRUTH for the site's public address and identity.
 *
 * When you buy your own domain, change SITE_URL_DEFAULT below (or set the
 * VITE_SITE_URL environment variable in Netlify and rebuild). Nothing else in
 * the code needs to change: canonical tags, Open Graph, JSON-LD, sitemap.xml,
 * robots.txt and llms.txt all read from here.
 */
export const SITE_URL_DEFAULT = "https://digiseller-mart.netlify.app";

export const SITE_URL = (
  (import.meta.env?.VITE_SITE_URL as string | undefined)?.trim() || SITE_URL_DEFAULT
).replace(/\/+$/, "");

export const SITE_NAME = "DigiSeller Mart";
export const SITE_TAGLINE = "Buy & sell digital products in India";
export const SITE_DESCRIPTION =
  "DigiSeller Mart is an India-first marketplace for templates, ebooks, courses, AI prompt packs and other digital downloads made by independent creators. Prices are in INR.";

/** Public contact address shown on About/FAQ pages and in Organization schema. */
export const CONTACT_EMAIL = "thenexusaiagency@gmail.com";

/** Real social profiles only. Leave empty until they exist (used for schema sameAs). */
export const SOCIAL_PROFILES: string[] = [
  "https://github.com/Nexus-aiagency/DigiSeller-Mart",
];

/**
 * Search-console verification tokens. Put the token (not the whole tag) here,
 * or set VITE_GOOGLE_SITE_VERIFICATION / VITE_BING_SITE_VERIFICATION.
 */
export const GOOGLE_SITE_VERIFICATION =
  (import.meta.env?.VITE_GOOGLE_SITE_VERIFICATION as string | undefined) ?? "";
export const BING_SITE_VERIFICATION =
  (import.meta.env?.VITE_BING_SITE_VERIFICATION as string | undefined) ?? "";

/** IndexNow key. The same value must exist as public/<key>.txt. */
export const INDEXNOW_KEY = "b7e2f4a91c3d4e5f8a6b0c1d2e3f4a5b";
