import { describe, expect, test } from "bun:test";
import { matchesVaultFilter, type VaultItem } from "../src/lib/vault";

function item(type: string, name: string, tags: string[] = []): VaultItem {
  return { id: "test", orderId: "order", purchasedAt: "2026-01-01T00:00:00Z", product: {
    id: "product", slug: "test", name, type, tags, thumbnail_url: null, version: null, license_terms: null, creator: null,
  } };
}

describe("Vault combined filters", () => {
  const canva = item("template", "Canva Brand Kit", ["social", "branding"]);
  test("matches case-insensitive product names and trimmed tags", () => {
    expect(matchesVaultFilter(canva, "All Assets", " CANVA ")).toBe(true);
    expect(matchesVaultFilter(canva, "Canva Templates", "SOCIAL")).toBe(true);
  });
  test("search and category must both match", () => {
    expect(matchesVaultFilter(canva, "AI Prompts", "brand")).toBe(false);
    expect(matchesVaultFilter(canva, "Canva Templates", "missing")).toBe(false);
    expect(matchesVaultFilter(canva, "Canva Templates", "brand")).toBe(true);
  });
  test("matches requested categories without treating every template as Canva", () => {
    expect(matchesVaultFilter(item("prompt_pack", "AI Writing"), "AI Prompts", "")).toBe(true);
    expect(matchesVaultFilter(item("ebook", "A Handbook"), "Ebooks & Guides", "")).toBe(true);
    expect(matchesVaultFilter(item("download", "A Guide", ["guide"]), "Ebooks & Guides", "guide")).toBe(true);
    expect(matchesVaultFilter(item("software", "A Tool"), "Software & Scripts", "")).toBe(true);
    expect(matchesVaultFilter(item("download", "Scripts", ["scripts"]), "Software & Scripts", "")).toBe(true);
    expect(matchesVaultFilter(item("template", "Notion Kit"), "Canva Templates", "")).toBe(false);
  });
  test("keeps missing product records visible only in All Assets", () => {
    const missing = { ...canva, product: null };
    expect(matchesVaultFilter(missing, "All Assets", "")).toBe(true);
    expect(matchesVaultFilter(missing, "Canva Templates", "")).toBe(false);
  });
  test("combined results return only matching products", () => {
    const rows = [canva, item("prompt_pack", "Brand Prompts", ["branding"]), item("ebook", "Brand Guide")];
    expect(rows.filter(row => matchesVaultFilter(row, "Canva Templates", "brand"))).toEqual([canva]);
  });
});