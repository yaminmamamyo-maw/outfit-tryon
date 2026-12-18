import { NextResponse } from "next/server";
import { safeFetch } from "@/lib/safe-fetch";
import { guessCategory } from "@/lib/types";
import { parseProduct } from "@/lib/product-parse";

/**
 * POST { url } -> product info scraped from the page's Open Graph tags and JSON-LD.
 * Works for most shopping sites that publish og:image (Zara, Uniqlo, Musinsa, Shopee, etc.).
 * Sites that block bots or render everything client-side may fail; the UI then lets the
 * user paste the image URL by hand. A production version should use affiliate/product APIs.
 */
export async function POST(req: Request) {
  let url: string;
  try {
    ({ url } = (await req.json()) as { url: string });
    new URL(url);
  } catch {
    return NextResponse.json({ error: "URL မှန်မှန် ထည့်ပါ" }, { status: 400 });
  }

  try {
    const res = await safeFetch(url, { headers: { accept: "text/html" } });
    if (!res.ok) throw new Error(`Site က ${res.status} ပြန်ပေးတယ်`);
    const html = (await res.text()).slice(0, 2_000_000);
    const info = parseProduct(html, res.url || url);
    if (!info.imageUrl) {
      return NextResponse.json(
        { error: "ဒီ page ကနေ အကျီပုံ ရှာမတွေ့ပါ။ ပုံ link ကို ကိုယ်တိုင် ထည့်ပေးပါ", partial: info },
        { status: 422 },
      );
    }
    return NextResponse.json({ ...info, url, category: guessCategory(`${info.title} ${url}`) });
  } catch (e) {
    return NextResponse.json(
      { error: `Page ကို ဖွင့်မရပါ: ${(e as Error).message}` },
      { status: 502 },
    );
  }
}

