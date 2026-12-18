/** Extract product info from Open Graph meta tags and schema.org JSON-LD. */
function meta(html: string, key: string): string | undefined {
  const re = new RegExp(
    `<meta[^>]+(?:property|name|itemprop)=["']${key.replace(":", "\\:")}["'][^>]*>`,
    "i",
  );
  const tag = html.match(re)?.[0];
  return tag?.match(/content=["']([^"']*)["']/i)?.[1];
}

function decode(s?: string) {
  return s
    ?.replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

type Json = Record<string, unknown>;

function findProduct(node: unknown): Json | undefined {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const n of node) {
      const p = findProduct(n);
      if (p) return p;
    }
    return;
  }
  const obj = node as Json;
  const t = obj["@type"];
  if (t === "Product" || (Array.isArray(t) && t.includes("Product"))) return obj;
  return findProduct(obj["@graph"]);
}

export function parseProduct(html: string, baseUrl: string) {
  let title = decode(meta(html, "og:title")) ?? decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]);
  let imageUrl = decode(meta(html, "og:image")) ?? decode(meta(html, "twitter:image"));
  let price = meta(html, "product:price:amount") ?? meta(html, "og:price:amount");
  let currency = meta(html, "product:price:currency") ?? meta(html, "og:price:currency");
  let brand = decode(meta(html, "product:brand")) ?? decode(meta(html, "og:site_name"));

  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const p = findProduct(JSON.parse(m[1]));
      if (!p) continue;
      title = (p.name as string) ?? title;
      const img = p.image;
      const first = Array.isArray(img) ? img[0] : img;
      const imgUrl = typeof first === "string" ? first : (first as Json | undefined)?.url;
      if (typeof imgUrl === "string") imageUrl = imgUrl;
      const offers = Array.isArray(p.offers) ? p.offers[0] : (p.offers as Json | undefined);
      if (offers) {
        price = String(offers.price ?? offers.lowPrice ?? price ?? "") || price;
        currency = (offers.priceCurrency as string) ?? currency;
      }
      const b = p.brand;
      brand = (typeof b === "string" ? b : ((b as Json | undefined)?.name as string)) ?? brand;
      break;
    } catch {
      /* ignore bad JSON-LD */
    }
  }

  if (imageUrl) imageUrl = new URL(imageUrl, baseUrl).toString();
  return { title: title ?? "Untitled item", imageUrl, price, currency, brand };
}
