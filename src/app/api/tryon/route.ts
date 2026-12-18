import { NextResponse } from "next/server";

/**
 * POST { personImage, garmentImage } -> { mode, imageUrl? }
 *
 * With FASHN_API_KEY set and a body photo provided, calls the FASHN virtual try-on API
 * (https://docs.fashn.ai). Otherwise returns mode "mock" and the browser shows the
 * avatar-overlay preview instead.
 */
const FASHN_BASE = "https://api.fashn.ai/v1";

export async function POST(req: Request) {
  const { personImage, garmentImage } = (await req.json()) as {
    personImage?: string;
    garmentImage?: string;
  };
  const key = process.env.FASHN_API_KEY;

  if (!key) {
    return NextResponse.json({ mode: "mock", reason: "FASHN_API_KEY မထည့်ရသေးပါ" });
  }
  if (!personImage || !garmentImage) {
    return NextResponse.json({ mode: "mock", reason: "Avatar စာမျက်နှာမှာ ကိုယ်လုံးပုံ မတင်ရသေးပါ" });
  }

  const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const run = await fetch(`${FASHN_BASE}/run`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model_name: process.env.FASHN_MODEL ?? "tryon-max",
      inputs: { model_image: personImage, product_image: garmentImage, generation_mode: "fast" },
    }),
  });
  if (!run.ok) {
    return NextResponse.json({ error: `Try-on API error ${run.status}: ${await run.text()}` }, { status: 502 });
  }
  const { id } = (await run.json()) as { id: string };

  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 3000));
    const st = await fetch(`${FASHN_BASE}/status/${encodeURIComponent(id)}`, { headers });
    const body = (await st.json()) as { status: string; output?: string[]; error?: unknown };
    if (body.status === "completed") {
      return NextResponse.json({ mode: "ai", imageUrl: body.output?.[0] });
    }
    if (!["starting", "in_queue", "processing"].includes(body.status)) {
      return NextResponse.json({ error: `Try-on မအောင်မြင်ပါ: ${JSON.stringify(body.error)}` }, { status: 502 });
    }
  }
  return NextResponse.json({ error: "Try-on အချိန်ကြာလွန်းပါတယ်" }, { status: 504 });
}
