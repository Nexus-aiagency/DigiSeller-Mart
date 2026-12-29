import { createFileRoute } from "@tanstack/react-router";
import { CONTACT_EMAIL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site-config";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => {
        const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

## Key pages
- [Home](${SITE_URL}/): what the marketplace is and featured products
- [Discover products](${SITE_URL}/discover): search and filter by category, type, price and rating
- [Categories](${SITE_URL}/categories): browse by topic
- [BusinessFlow Kit](${SITE_URL}/businessflow-kit): client payment tracker, eBook and WhatsApp reminder templates for freelancers (INR 299)
- [Sell on ${SITE_NAME}](${SITE_URL}/sell): open a creator storefront and list a product
- [About](${SITE_URL}/about): who runs the marketplace and how it works
- [FAQ](${SITE_URL}/faq): answers about buying, selling, licences and free products

## Facts
- Product pages list price, file formats, what is included, licence and reviews.
- Only verified buyers can review a product.
- Some products are free and can be claimed into your library after signing in.
- Prices are in Indian rupees (INR).
- Contact: ${CONTACT_EMAIL}
`;
        return new Response(body, {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
