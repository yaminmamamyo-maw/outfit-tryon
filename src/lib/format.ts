export function formatPrice(price: string, currency?: string) {
  const n = Number(price);
  if (!currency || Number.isNaN(n)) return `${price} ${currency ?? ""}`.trim();
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(n);
  } catch {
    return `${price} ${currency}`;
  }
}
