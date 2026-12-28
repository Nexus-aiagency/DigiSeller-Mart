import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

export const getMyStore = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("creator_profiles")
      .select("id, handle, store_name, tagline, about, avatar_url, cover_url, is_verified, country")
      .eq("user_id", context.userId)
      .maybeSingle();
    return data ?? null;
  });

export const createStore = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { storeName: string; handle: string; tagline?: string; country?: string }) => {
    if (!input.storeName.trim()) throw new Error("Store name is required");
    if (!/^[a-z0-9_-]{3,30}$/.test(input.handle)) throw new Error("Handle must be 3-30 lowercase letters, numbers, - or _");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: taken } = await supabase
      .from("creator_profiles")
      .select("id")
      .eq("handle", data.handle)
      .maybeSingle();
    if (taken) return { ok: false as const, reason: "handle_taken" as const };

    const { data: store, error } = await supabase
      .from("creator_profiles")
      .insert({
        user_id: userId,
        handle: data.handle,
        store_name: data.storeName,
        tagline: data.tagline ?? null,
        country: data.country ?? null,
      })
      .select("id, handle, store_name")
      .single();

    if (error || !store) return { ok: false as const, reason: "failed" as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("user_roles").upsert(
      { user_id: userId, role: "seller" },
      { onConflict: "user_id,role", ignoreDuplicates: true },
    );

    return { ok: true as const, store };
  });

export const getMyProducts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: store } = await context.supabase
      .from("creator_profiles")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (!store) return [];

    const { data } = await context.supabase
      .from("products")
      .select(
        "id, slug, name, status, type, price_cents, currency, thumbnail_url, sales_count, view_count, rating, review_count, created_at",
      )
      .eq("creator_id", store.id)
      .order("created_at", { ascending: false });

    return data ?? [];
  });

export const getSellerStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: store } = await context.supabase
      .from("creator_profiles")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (!store) {
      return {
        hasStore: false,
        revenueCents: 0,
        orders: 0,
        unitsSold: 0,
        customers: 0,
        products: 0,
        avgOrderCents: 0,
        feePercent: 5,
        recent: [] as { id: string; product: string; amountCents: number; at: string }[],
      };
    }

    const [items, products, settings] = await Promise.all([
      context.supabase
        .from("order_items")
        .select("id, unit_price_cents, quantity, order_id, product:products(name), order:orders(created_at, status, buyer_id)")
        .eq("creator_id", store.id),
      context.supabase.from("products").select("id", { count: "exact", head: true }).eq("creator_id", store.id),
      context.supabase.from("platform_settings").select("key, value").eq("key", "marketplace_fee_percent").maybeSingle(),
    ]);

    type Row = {
      id: string;
      unit_price_cents: number;
      quantity: number;
      order_id: string;
      product: { name: string } | null;
      order: { created_at: string; status: string; buyer_id: string } | null;
    };

    const rows = ((items.data ?? []) as unknown as Row[]).filter((row) => row.order?.status === "paid");
    const revenueCents = rows.reduce((sum, row) => sum + row.unit_price_cents * row.quantity, 0);
    const orderIds = new Set(rows.map((row) => row.order_id));
    const buyers = new Set(rows.map((row) => row.order?.buyer_id).filter(Boolean));

    return {
      hasStore: true,
      revenueCents,
      orders: orderIds.size,
      unitsSold: rows.reduce((sum, row) => sum + row.quantity, 0),
      customers: buyers.size,
      products: products.count ?? 0,
      avgOrderCents: orderIds.size ? Math.round(revenueCents / orderIds.size) : 0,
      feePercent: Number(settings.data?.value ?? 5),
      recent: rows
        .sort((a, b) => (b.order?.created_at ?? "").localeCompare(a.order?.created_at ?? ""))
        .slice(0, 8)
        .map((row) => ({
          id: row.id,
          product: row.product?.name ?? "Product",
          amountCents: row.unit_price_cents * row.quantity,
          at: row.order?.created_at ?? "",
        })),
    };
  });

export const createProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      name: string;
      tagline?: string;
      description?: string;
      type: string;
      categorySlug?: string;
      priceCents: number;
      compareAtCents?: number | null;
      currency: string;
      tags?: string[];
      license: string;
      status: "draft" | "public";
      thumbnailUrl?: string;
    }) => {
      if (!input.name.trim()) throw new Error("Product name is required");
      if (input.priceCents < 0) throw new Error("Price cannot be negative");
      return input;
    },
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: store } = await supabase
      .from("creator_profiles")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    if (!store) return { ok: false as const, reason: "no_store" as const };

    let categoryId: string | null = null;
    if (data.categorySlug) {
      const { data: category } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", data.categorySlug)
        .maybeSingle();
      categoryId = category?.id ?? null;
    }

    const base = slugify(data.name) || "product";
    let slug = base;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const { data: clash } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
      if (!clash) break;
      slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const { data: product, error } = await supabase
      .from("products")
      .insert({
        creator_id: store.id,
        category_id: categoryId,
        slug,
        name: data.name,
        tagline: data.tagline ?? null,
        description: data.description ?? null,
        type: data.type as never,
        status: data.status,
        price_cents: data.priceCents,
        compare_at_cents: data.compareAtCents ?? null,
        currency: data.currency,
        tags: data.tags ?? [],
        license: data.license,
        thumbnail_url: data.thumbnailUrl ?? null,
        published_at: data.status === "public" ? new Date().toISOString() : null,
      })
      .select("id, slug")
      .single();

    if (error || !product) return { ok: false as const, reason: "failed" as const };
    return { ok: true as const, product };
  });

export const updateProductStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { productId: string; status: "draft" | "private" | "public" }) => input)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("products")
      .update({
        status: data.status,
        published_at: data.status === "public" ? new Date().toISOString() : null,
      })
      .eq("id", data.productId);

    return { ok: !error };
  });
