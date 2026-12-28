import { createServerFn } from "@tanstack/react-start";
import { createPublicClient } from "./supabase-public.server";

const PRODUCT_SELECT = `
  id, slug, name, tagline, description, type, price_cents, compare_at_cents, currency,
  thumbnail_url, gallery_urls, tags, file_formats, license, license_terms, whats_included,
  version, rating, review_count, sales_count, is_featured, published_at,
  creator:creator_profiles!inner(id, handle, store_name, tagline, avatar_url, is_verified, country),
  category:categories(id, slug, name)
`;

export type MarketProduct = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  type: string;
  price_cents: number;
  compare_at_cents: number | null;
  currency: string;
  thumbnail_url: string | null;
  gallery_urls: string[];
  tags: string[];
  file_formats: string[];
  license: string;
  license_terms: string | null;
  whats_included: string[];
  version: string | null;
  rating: number;
  review_count: number;
  sales_count: number;
  is_featured: boolean;
  published_at: string | null;
  creator: {
    id: string;
    handle: string;
    store_name: string;
    tagline: string | null;
    avatar_url: string | null;
    is_verified: boolean;
    country: string | null;
  };
  category: { id: string; slug: string; name: string } | null;
};

export type DiscoverFilters = {
  q?: string | undefined;
  category?: string | undefined;
  price?: "free" | "under10" | "10to25" | "25to50" | "50plus" | undefined;
  type?: string | undefined;
  rating?: "4" | "3" | undefined;
  sort?:
    | "recommended"
    | "trending"
    | "newest"
    | "rating"
    | "sales"
    | "price_asc"
    | "price_desc"
    | undefined;
};


/** Homepage: trending, new, free, featured creators and categories in one call. */
export const getHomeFeed = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicClient();

  const [trending, newest, free, bestRated, categories, creators] = await Promise.all([
    supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "public")
      .order("sales_count", { ascending: false })
      .limit(3),
    supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "public")
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "public")
      .eq("price_cents", 0)
      .limit(3),
    supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "public")
      .order("rating", { ascending: false })
      .limit(3),
    supabase.from("categories").select("id, slug, name, icon").order("sort_order"),
    supabase
      .from("creator_profiles")
      .select("id, handle, store_name, tagline, avatar_url, is_verified, country")
      .order("is_verified", { ascending: false })
      .limit(4),
  ]);

  return {
    trending: (trending.data ?? []) as unknown as MarketProduct[],
    newest: (newest.data ?? []) as unknown as MarketProduct[],
    free: (free.data ?? []) as unknown as MarketProduct[],
    bestRated: (bestRated.data ?? []) as unknown as MarketProduct[],
    categories: categories.data ?? [],
    creators: creators.data ?? [],
  };
});

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("categories")
    .select("id, slug, name, icon")
    .order("sort_order");
  return data ?? [];
});

export const searchProducts = createServerFn({ method: "GET" })
  .inputValidator((input: DiscoverFilters) => input ?? {})
  .handler(async ({ data }) => {
    const supabase = createPublicClient();
    let query = supabase.from("products").select(PRODUCT_SELECT).eq("status", "public");

    if (data.q) {
      const term = `%${data.q}%`;
      query = query.or(`name.ilike.${term},tagline.ilike.${term},description.ilike.${term}`);
    }
    if (data.category) {
      const { data: cat } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", data.category)
        .maybeSingle();
      if (cat) query = query.eq("category_id", cat.id);
    }
    if (data.type) query = query.eq("type", data.type as never);
    if (data.rating) query = query.gte("rating", Number(data.rating));

    switch (data.price) {
      case "free":
        query = query.eq("price_cents", 0);
        break;
      case "under10":
        query = query.gt("price_cents", 0).lt("price_cents", 100000);
        break;
      case "10to25":
        query = query.gte("price_cents", 100000).lt("price_cents", 250000);
        break;
      case "25to50":
        query = query.gte("price_cents", 250000).lt("price_cents", 500000);
        break;
      case "50plus":
        query = query.gte("price_cents", 500000);
        break;
      default:
        break;
    }

    switch (data.sort) {
      case "newest":
        query = query.order("published_at", { ascending: false });
        break;
      case "rating":
        query = query.order("rating", { ascending: false });
        break;
      case "sales":
      case "trending":
        query = query.order("sales_count", { ascending: false });
        break;
      case "price_asc":
        query = query.order("price_cents", { ascending: true });
        break;
      case "price_desc":
        query = query.order("price_cents", { ascending: false });
        break;
      default:
        query = query
          .order("is_featured", { ascending: false })
          .order("sales_count", { ascending: false });
    }

    const { data: rows } = await query.limit(48);
    return (rows ?? []) as unknown as MarketProduct[];
  });

export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    const supabase = createPublicClient();

    const { data: product } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", data.slug)
      .eq("status", "public")
      .maybeSingle();

    if (!product) return null;

    const typed = product as unknown as MarketProduct;

    const [reviews, related, more] = await Promise.all([
      supabase
        .from("reviews")
        .select("id, rating, title, comment, seller_reply, created_at, user_id")
        .eq("product_id", typed.id)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("status", "public")
        .neq("id", typed.id)
        .limit(3),
      supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("status", "public")
        .eq("creator_id", typed.creator.id)
        .neq("id", typed.id)
        .limit(3),
    ]);

    return {
      product: typed,
      reviews: reviews.data ?? [],
      related: (related.data ?? []) as unknown as MarketProduct[],
      moreFromCreator: (more.data ?? []) as unknown as MarketProduct[],
    };
  });

export const getStorefront = createServerFn({ method: "GET" })
  .inputValidator((input: { handle: string }) => input)
  .handler(async ({ data }) => {
    const supabase = createPublicClient();
    const { data: creator } = await supabase
      .from("creator_profiles")
      .select("id, handle, store_name, tagline, about, avatar_url, cover_url, is_verified, country")
      .eq("handle", data.handle)
      .maybeSingle();

    if (!creator) return null;

    const [products, followers] = await Promise.all([
      supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("status", "public")
        .eq("creator_id", creator.id)
        .order("sales_count", { ascending: false }),
      supabase.from("follows").select("id", { count: "exact", head: true }).eq("creator_id", creator.id),
    ]);

    return {
      creator,
      products: (products.data ?? []) as unknown as MarketProduct[],
      followerCount: followers.count ?? 0,
    };
  });
