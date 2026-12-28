# DigiSeller Mart: Audit and Fix Report

Stack found: TanStack Start (React 19) + Supabase + Tailwind v4, built on Lovable.
Fixes below were made in the code. I could NOT run `npm install` or `vite build` (no network), so please build once before deploying. I did run a syntax check on every file I edited.

## A. Critical problems (fixed or switched off)

| # | Problem | Where | What I did |
|---|---------|-------|------------|
| 1 | **Fake payments.** "Verify Payment" always succeeds after ~1 second, no order is saved, no gateway is called, and the UPI ID `digiseller@upibank` is a placeholder. A buyer could pay a wrong account and see "Payment Verified". | `UPICheckoutModal.tsx`, product page | Added `PAYMENTS_ENABLED = false` in `src/lib/seo.ts`. The Buy button now reads "Checkout opening soon". Free claims still work. Flip it to `true` only after a real gateway (Razorpay or Cashfree) confirms payments on the server. |
| 2 | **Homepage was built on an old schema and crashes with live data.** It reads `p.title`, `p.category` (string), `cover_image_url`, `pdf_file_url`, `min_resell_price`. The real table has `name`, `category_id`, `thumbnail_url`. The first real product makes `p.title.toLowerCase()` throw. | `src/routes/index.tsx` | Rewrote the homepage to use the existing `getHomeFeed()` and `ProductCard`. |
| 3 | **"Buy & Desktop Download" gave the file away without payment.** It only checked that you were signed in, then downloaded the product file. | old `index.tsx` | Removed. |
| 4 | **Fake testimonials** ("Rohit Verma earned ₹4,500 in a week"). Fake reviews are a legal and trust risk (Consumer Protection rules on misleading reviews) and can hurt Google. | old `index.tsx` | Removed. Real reviews only come from verified buyers on product pages. |
| 5 | Homepage was client-rendered only (data fetched in `useEffect`), so Google and AI crawlers saw an empty page. | old `index.tsx` | Now loads data in a route loader, so it is server-rendered. |
| 6 | Sample products linked to `digisellermart.com`, a different domain. | old `index.tsx` | Removed. |

## B. SEO fixes
- `robots (1).txt` was a wrong file name, so `/robots.txt` was never served. Now `public/robots.txt`, with the sitemap line, private pages blocked, and AI crawlers allowed.
- No sitemap. Added `/sitemap.xml` (dynamic, lists all public products).
- No canonical tags. Added to home, discover, categories, sell and every product page.
- Discover with filters is `noindex, follow`, so filter combinations do not create duplicate pages.
- Unique title and description on every public page. `/auth` is `noindex`.
- `/pricing` and `/resources` were redirect-only pages linked in the menu. They are now permanent (301) redirects and are removed from the header and footer.
- Missing `favicon.ico` (a 404 on every page). Now `favicon.svg`.
- Added a default `og:image` (`public/og-default.png`), `og:site_name`, `og:locale`, `theme-color` and `lang="en-IN"`.
- Fonts (Space Grotesk, Inter) were declared in CSS but never loaded. Now loaded.
- Removed an unverifiable claim ("thousands of products") from the discover meta tags.
- Deleted the stale duplicate folder `src/routes/authenticated/` (the real one is `_authenticated`).
- `/auth?mode=signup` from the header "Sign up" button was ignored. Fixed.

## C. AEO / GEO (answer engines and AI search)
- JSON-LD added: Organization, WebSite with SearchAction, FAQPage (5 factual Q&As on the homepage), ItemList (trending), Product + Offer + BreadcrumbList on product pages. AggregateRating is only emitted when real reviews exist.
- `public/llms.txt` added, with a plain summary of the site.
- Homepage now has a real H1, short factual answers, and a how-it-works section that AI engines can quote.

## D. SXO (search experience)
- Clear hero, two CTAs, category chips, product rows, an empty-state message when there are no products, FAQ and a seller CTA.
- Your BusinessFlow Kit is shown as a "Featured" outbound listing (links to your SuperProfile page, ₹299).
- The categories page now has intro text and an empty state.

## E. Still to do (needs you)
1. **Real payments** (see A1). Biggest blocker before real sales.
2. **Set `SITE_URL`** to your final domain in your host's environment. Also update the `Sitemap:` line in `public/robots.txt` and the links in `public/llms.txt` (they use digiseller-mart.lovable.app now).
3. **Legal pages are missing**: Privacy Policy, Terms, Refund/Cancellation Policy, Contact. Payment gateways and Indian rules expect them. They need your real business name and contact details, so I did not invent them.
4. **The Sell page** is a separate older design with Hinglish text, "resell margin" fields that have no database columns, and a file upload that is not stored. Plan a rebuild on the new design.
5. **No products in the database** yet, so Google has little to index. Add 5 to 10 real products with proper cover images and descriptions.
6. `.output/` (old build) was left out of the zip. Regenerated on build. `routeTree.gen.ts` regenerates automatically when you run `vite build` or `vite dev`.
7. Review Supabase RLS policies and storage buckets (not included in the zip, so I could not audit them).

## F. Not verified
Not built or run (no dependencies could be installed). Type errors in my edits are possible; run `npm i && npm run build` and send me any error.
