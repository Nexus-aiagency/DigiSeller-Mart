export const VAULT_FILTERS = ["All Assets", "AI Prompts", "Canva Templates", "Ebooks & Guides", "Software & Scripts"] as const;
export type VaultFilter = (typeof VAULT_FILTERS)[number];
export type VaultItem = {
  id: string;
  orderId: string;
  purchasedAt: string;
  product: {
    id: string; slug: string; name: string; thumbnail_url: string | null;
    type: string; tags: string[]; version: string | null;
    license_terms: string | null;
    creator: { store_name: string } | null;
  } | null;
};

export function matchesVaultFilter(item: VaultItem, filter: VaultFilter, search: string): boolean {
  const product = item.product;
  const term = search.trim().toLocaleLowerCase();
  const name = product?.name ?? "Unavailable product";
  const tags = product?.tags ?? [];
  if (term && ![name, ...tags].some(value => value.toLocaleLowerCase().includes(term))) return false;
  if (filter === "All Assets") return true;
  if (!product) return false;
  const labels = tags.map(tag => tag.toLocaleLowerCase());
  if (filter === "AI Prompts") return product.type === "prompt_pack" || labels.some(tag => /(^|[\s_-])prompts?($|[\s_-])/.test(tag));
  if (filter === "Canva Templates") return product.type === "template" && [name.toLocaleLowerCase(), ...labels].some(value => value.includes("canva"));
  if (filter === "Ebooks & Guides") return product.type === "ebook" || labels.some(tag => ["ebook", "ebooks", "guide", "guides"].includes(tag));
  return product.type === "software" || labels.some(tag => ["script", "scripts", "software"].includes(tag));
}