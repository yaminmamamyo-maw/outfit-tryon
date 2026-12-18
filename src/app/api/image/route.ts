import { safeFetch } from "@/lib/safe-fetch";

/**
 * GET /api/image?url=… — same-origin proxy for product photos, so the browser can read
 * the image bytes (shop CDNs usually don't send CORS headers) and pass them to the try-on model.
 */
export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url");
  if (!url) return new Response("Missing url", { status: 400 });
  try {
    const res = await safeFetch(url, { headers: { accept: "image/*" } });
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!res.ok || !type.startsWith("image/")) return new Response("Not an image", { status: 422 });
    const buf = await res.arrayBuffer();
    if (buf.byteLength > 10 * 1024 * 1024) return new Response("Image too large", { status: 413 });
    return new Response(buf, { headers: { "content-type": type, "cache-control": "private, max-age=3600" } });
  } catch (e) {
    return new Response(`Could not load image: ${(e as Error).message}`, { status: 502 });
  }
}
