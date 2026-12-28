const symbols: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

export function formatMoney(cents: number, currency = "INR"): string {
  const symbol = symbols[currency] ?? `${currency} `;
  const amount = cents / 100;
  const locale = currency === "INR" ? "en-IN" : "en-US";
  const formatted = amount.toLocaleString(locale, {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted}`;
}

export function priceLabel(cents: number, currency = "INR"): string {
  return cents === 0 ? "Free" : formatMoney(cents, currency);
}

export function discountPercent(price: number, compareAt?: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export const productTypeLabels: Record<string, string> = {
  download: "Digital download",
  ebook: "Ebook",
  template: "Template",
  course: "Course",
  software: "Software",
  membership: "Membership",
  subscription: "Subscription",
  bundle: "Bundle",
  preset: "Preset",
  audio: "Audio",
  video: "Video",
  graphics: "Graphics",
  font: "Font",
  prompt_pack: "Prompt pack",
  service: "Service",
  community: "Community",
};

export function typeLabel(type: string): string {
  return productTypeLabels[type] ?? type;
}
