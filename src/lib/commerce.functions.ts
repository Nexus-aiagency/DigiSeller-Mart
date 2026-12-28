import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Claim a free product: creates a real paid-at-zero order plus an entitlement.
 * Paid products are rejected here — money must flow through a verified payment
 * webhook, never a client response.
 */
export const claimFreeProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { productId: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: product, error } = await supabase
      .from("products")
      .select("id, price_cents, currency, creator_id, status")
      .eq("id", data.productId)
      .maybeSingle();

    if (error || !product) return { ok: false as const, reason: "not_found" as const };
    if (product.status !== "public") return { ok: false as const, reason: "unavailable" as const };
    if (product.price_cents > 0) return { ok: false as const, reason: "requires_payment" as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: existing } = await supabaseAdmin
      .from("entitlements")
      .select("id")
      .eq("user_id", userId)
      .eq("product_id", product.id)
      .maybeSingle();

    if (existing) return { ok: true as const, alreadyOwned: true };

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        buyer_id: userId,
        status: "paid",
        subtotal_cents: 0,
        total_cents: 0,
        currency: product.currency,
        provider: "free",
      })
      .select("id")
      .single();

    if (orderError || !order) return { ok: false as const, reason: "order_failed" as const };

    await supabaseAdmin.from("order_items").insert({
      order_id: order.id,
      product_id: product.id,
      creator_id: product.creator_id,
      unit_price_cents: 0,
    });

    await supabaseAdmin.from("entitlements").insert({
      user_id: userId,
      product_id: product.id,
      order_id: order.id,
    });

    await supabaseAdmin.rpc("increment_product_sales", { _product_id: product.id });

    return { ok: true as const, alreadyOwned: false };
  });

/** Buyer library: everything the signed-in user has access to. */
export const getMyLibrary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("entitlements")
      .select(
        `id, created_at, download_count, last_accessed_at,
         product:products(id, slug, name, thumbnail_url, type, currency, price_cents,
           creator:creator_profiles(handle, store_name))`,
      )
      .order("created_at", { ascending: false });

    return data ?? [];
  });

export const getMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("orders")
      .select("id, status, total_cents, currency, created_at, order_items(id, product:products(name, slug))")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

export const toggleWishlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { productId: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: existing } = await supabase
      .from("wishlists")
      .select("id")
      .eq("product_id", data.productId)
      .eq("user_id", userId)
      .maybeSingle();

    if (existing) {
      await supabase.from("wishlists").delete().eq("id", existing.id);
      return { wishlisted: false };
    }

    await supabase.from("wishlists").insert({ user_id: userId, product_id: data.productId });
    return { wishlisted: true };
  });

export const getMyWishlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("wishlists")
      .select(
        `id, product:products(id, slug, name, thumbnail_url, price_cents, compare_at_cents, currency,
          creator:creator_profiles(store_name))`,
      );
    return data ?? [];
  });

export const submitReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { productId: string; rating: number; title?: string; comment?: string }) => {
    if (input.rating < 1 || input.rating > 5) throw new Error("Rating must be between 1 and 5");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("reviews").upsert(
      {
        product_id: data.productId,
        user_id: context.userId,
        rating: data.rating,
        title: data.title ?? null,
        comment: data.comment ?? null,
      },
      { onConflict: "product_id,user_id" },
    );

    if (error) return { ok: false as const, reason: "not_a_verified_buyer" as const };
    return { ok: true as const };
  });

/** Which of these products does the signed-in user already own / wishlist? */
export const getMyProductState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { productId: string }) => input)
  .handler(async ({ data, context }) => {
    const [owned, wishlisted] = await Promise.all([
      context.supabase
        .from("entitlements")
        .select("id")
        .eq("product_id", data.productId)
        .maybeSingle(),
      context.supabase.from("wishlists").select("id").eq("product_id", data.productId).maybeSingle(),
    ]);

    return { owned: Boolean(owned.data), wishlisted: Boolean(wishlisted.data) };
  });
