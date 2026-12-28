import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { VaultItem } from "./vault";

export const getMyVault = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<VaultItem[]> => {
    const { data, error } = await context.supabase.from("entitlements")
      .select("id, product_id, order_id, order:orders!inner(id, buyer_id, status, created_at, order_items(product_id))")
      .eq("user_id", context.userId).eq("order.buyer_id", context.userId)
      .eq("order.status", "paid").order("created_at", { ascending: false });
    if (error) throw new Error("Your vault could not be loaded. Please try again.");
    const owned = (data ?? []).filter(row => row.order && row.order.order_items.some(item => item.product_id === row.product_id));
    if (!owned.length) return [];
    // Ordinary reads stay under buyer RLS above. Privileged metadata reads below
    // are restricted to products from those authorized, paid entitlements, so
    // withdrawn products do not disappear from their customer's vault.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: products, error: productError } = await supabaseAdmin.from("products")
      .select("id, slug, name, thumbnail_url, type, tags, version, license_terms, creator:creator_profiles(store_name)")
      .in("id", [...new Set(owned.map(row => row.product_id))]);
    if (productError) throw new Error("Your purchased products could not be loaded. Please try again.");
    return owned.flatMap(row => row.order ? [{
      id: row.id, orderId: row.order.id, purchasedAt: row.order.created_at,
      product: products?.find(product => product.id === row.product_id) ?? null,
    }] : []);
  });

export const getVaultLicenseDetails = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ entitlementId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("entitlements")
      .select("id, product_id, order:orders!inner(id, buyer_id, status, created_at, order_items(product_id))")
      .eq("id", data.entitlementId).eq("user_id", context.userId)
      .eq("order.buyer_id", context.userId).eq("order.status", "paid").maybeSingle();
    if (error || !row?.order || !row.order.order_items.some(item => item.product_id === row.product_id)) {
      throw new Error("Purchase details are unavailable for this account.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: product, error: productError } = await supabaseAdmin.from("products")
      .select("name, license_terms").eq("id", row.product_id).maybeSingle();
    if (productError) throw new Error("License details could not be loaded. Please try again.");
    return {
      productName: product?.name ?? "Unavailable product",
      orderId: row.order.id, purchasedAt: row.order.created_at,
      currentTerms: product?.license_terms ?? null,
      purchasedLicense: null, certificateAvailable: false as const,
    };
  });