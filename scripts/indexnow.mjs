// Usage:  node scripts/indexnow.mjs https://your-site-url
// Reads <site>/sitemap.xml and tells Bing/Yandex/etc. (IndexNow) about every URL.
const KEY = "b7e2f4a91c3d4e5f8a6b0c1d2e3f4a5b"; // must match public/<key>.txt and INDEXNOW_KEY
const site = (process.argv[2] || process.env.SITE_URL || "").replace(/\/+$/, "");
if (!site) {
  console.error("Give the site URL: node scripts/indexnow.mjs https://digiseller-mart.netlify.app");
  process.exit(1);
}
const host = new URL(site).host;
const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
if (!urlList.length) { console.error("No URLs found in sitemap."); process.exit(1); }
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList }),
});
console.log(`Submitted ${urlList.length} URLs -> HTTP ${res.status} (200/202 = accepted)`);
