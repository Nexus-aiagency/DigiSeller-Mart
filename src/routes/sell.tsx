import React, { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { canonicalLink } from "@/lib/seo";
import { createProduct, createStore, getMyStore } from "@/lib/seller.functions";

export const Route = createFileRoute("/sell")({
  head: () => ({
    links: [canonicalLink("/sell")],
    meta: [
      { title: "Sell digital products online in India — DigiSeller Mart" },
      { name: "description", content: "Open a creator storefront and list your templates, ebooks, courses or prompt packs on DigiSeller Mart. Set your own price in INR." },
      { property: "og:title", content: "Sell digital products online in India — DigiSeller Mart" },
      { property: "og:description", content: "Open a creator storefront and list your digital products." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: SellProductPage,
});

function SellProductPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Form states requested by user
  const [isResellMode, setIsResellMode] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Ebooks");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(499);
  const [minResellPrice, setMinResellPrice] = useState<number>(299);
  const [resellMargin, setResellMargin] = useState<number>(70);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [landingPageUrl, setLandingPageUrl] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [existingCoverUrl, setExistingCoverUrl] = useState("");
  const [existingPdfUrl, setExistingPdfUrl] = useState("");

  // Auto-calculate profit in ₹
  const estimatedResellerEarning = Math.round((price * resellMargin) / 100);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        navigate({ to: "/auth" });
      } else {
        setUser(data.user);
      }
    });

    // Pre-fill if user clicked "Resell This Product" from Home Page
    const params = new URLSearchParams(window.location.search);
    if (params.get("resellId")) {
      setIsResellMode(true);
      setTitle(params.get("title") || "");
      const minP = Number(params.get("minPrice") || 299);
      setMinResellPrice(minP);
      setPrice(minP + 100);
      setExistingCoverUrl(params.get("cover") || "");
      setExistingPdfUrl(params.get("pdf") || "");
    }
  }, [navigate]);

  const handlePublishProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isResellMode && price < minResellPrice) {
      alert(`Resell price minimum ₹${minResellPrice} se kam nahi ho sakti!`);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      let coverUrl = existingCoverUrl || "/images/creator-business-course.jpg";
      let pdfUrl = existingPdfUrl || "/images/creator-business-course.jpg";

      // Upload Cover Image to Supabase Storage if selected
      if (coverFile) {
        const coverPath = `${Date.now()}-${coverFile.name}`;
        const { error: upErr } = await supabase.storage
          .from("product-covers")
          .upload(coverPath, coverFile);
        if (!upErr) {
          const { data } = supabase.storage.from("product-covers").getPublicUrl(coverPath);
          coverUrl = data.publicUrl;
        }
      }

      // Upload Product PDF to Supabase Storage if selected
      if (pdfFile) {
        const pdfPath = `${Date.now()}-${pdfFile.name}`;
        const { error: pdfErr } = await supabase.storage
          .from("product-files")
          .upload(pdfPath, pdfFile);
        if (!pdfErr) {
          const { data } = supabase.storage.from("product-files").getPublicUrl(pdfPath);
          pdfUrl = data.publicUrl;
        }
      }

      const typeMap: Record<string, string> = {
        Ebooks: "ebook",
        Courses: "course",
        Templates: "template",
      };
      const productType = typeMap[category] ?? "download";

      let store = await getMyStore();
      if (!store) {
        const displayName =
          (typeof user?.user_metadata?.["full_name"] === "string" && user.user_metadata["full_name"]) ||
          user?.email?.split("@")[0] ||
          "Creator Store";
        const baseHandle = displayName
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "")
          .slice(0, 20) || "creator";
        const handle = `${baseHandle}-${Date.now().toString(36).slice(-4)}`;
        const created = await createStore({
          data: { storeName: displayName, handle },
        });
        if (!created.ok) {
          throw new Error("Could not initialize your creator storefront.");
        }
      }

      const result = await createProduct({
        data: {
          name: title,
          description,
          type: productType,
          priceCents: Math.round(price * 100),
          currency: "INR",
          license: isResellMode ? "PLR / Resale" : "Personal",
          status: "public",
          thumbnailUrl: coverUrl,
        },
      });

      if (!result.ok) {
        throw new Error(
          result.reason === "no_store"
            ? "Please create a creator storefront first."
            : "Could not publish product.",
        );
      }

      setMessage("🎉 Aapka Product Marketplace par Live ho gaya hai!");
      setTimeout(() => navigate({ to: "/" }), 1500);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10">
        <div className="flex items-center justify-between pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {isResellMode ? "Resell Existing Product" : "List a New Digital Product or Resell"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Apna PDF product, cover image, pricing, resell margin aur apne landing page links yahan add karein.
            </p>
          </div>
          <Link to="/" className="text-sm font-semibold text-blue-600 hover:underline">
            ← Back to Home
          </Link>
        </div>

        {/* Toggle between Fresh Product vs Reselling Old Product */}
        <div className="my-6 flex gap-3">
          <button
            type="button"
            onClick={() => setIsResellMode(false)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold border ${
              !isResellMode
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            Upload New Product
          </button>
          <button
            type="button"
            onClick={() => setIsResellMode(true)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold border ${
              isResellMode
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            Resell Old / Purchased Product
          </button>
        </div>

        {message && (
          <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-sm font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handlePublishProduct} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Ultimate B2B Lead Generation Ebook + Templates"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
              >
                <option value="Ebooks">Ebooks (PDF)</option>
                <option value="Courses">Courses</option>
                <option value="Templates">Templates / Kits</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Complete Product Description *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Is product mein buyer ko kya-kya milega aur isse unki kya problem solve hogi..."
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
            />
          </div>

          {/* File Uploads: Cover Image & Product PDF */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Cover Image (JPG/PNG) *
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Product PDF / Deliverable File *
              </label>
              <input
                type="file"
                accept=".pdf,.zip,.epub"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600"
              />
            </div>
          </div>

          {/* Pricing, Minimum Resell Price & Margin */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-blue-50/60 p-4 rounded-2xl border border-blue-200">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Minimum Resell Price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={minResellPrice}
                onChange={(e) => setMinResellPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Reseller Margin (%) *
              </label>
              <input
                type="number"
                required
                min={10}
                max={95}
                value={resellMargin}
                onChange={(e) => setResellMargin(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <span className="text-[11px] text-emerald-700 font-semibold">
                Profit per sale: ₹{estimatedResellerEarning}
              </span>
            </div>
          </div>

          {/* External Links: Website & Landing Page */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Your Website Link (Optional)
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://yourwebsite.com"
                className="w-full rounded-xl border border-slate-300 px-4 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Custom Landing Page / Demo Link (Optional)
              </label>
              <input
                type="url"
                value={landingPageUrl}
                onChange={(e) => setLandingPageUrl(e.target.value)}
                placeholder="https://yourlandingpage.com/offer"
                className="w-full rounded-xl border border-slate-300 px-4 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow transition"
          >
            {loading ? "Publishing Product..." : "Publish Product on DigiSeller Mart"}
          </button>
        </form>
      </div>
    </div>
  );
}