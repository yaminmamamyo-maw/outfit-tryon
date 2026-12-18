import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { fetchImageBase64 } from "@/lib/safe-fetch";
import type { Advice, BodyProfile, ClothingItem } from "@/lib/types";

const AdviceSchema = z.object({
  suitScore: z.number().int().describe("0-100: how well this item suits this person"),
  verdict: z.enum(["buy", "consider", "skip"]),
  summary: z.string().describe("One or two sentences, in Burmese"),
  reasons: z.array(z.string()).describe("3-4 short reasons, in Burmese"),
  stylingTips: z.array(z.string()).describe("2-3 styling tips, in Burmese"),
  sizeTip: z.string().describe("Fit / size suggestion, in Burmese"),
});

const SYSTEM = `You are a friendly, honest personal stylist for a "imagine buying" app: users try clothes from shopping sites on a virtual avatar before deciding whether to really buy.
Judge how well the garment suits the user's body shape, proportions, skin tone and stated style. Be honest: if it does not suit them, say "skip" and explain kindly. Do not comment on weight negatively; talk about fit, proportion, colour and style.
Write every text field in Burmese (Myanmar language), natural and casual. Brand/garment terms may stay in English.`;

export async function POST(req: Request) {
  const { profile, item, tryOnImage } = (await req.json()) as {
    profile: BodyProfile;
    item: ClothingItem;
    tryOnImage?: string;
  };

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(mockAdvice(profile, item));
  }

  const client = new Anthropic();
  const content: Anthropic.Beta.BetaContentBlockParam[] = [];

  const garment = await fetchImageBase64(item.imageUrl);
  if (garment) {
    content.push({ type: "text", text: "Garment photo:" });
    content.push({ type: "image", source: { type: "base64", media_type: garment.mediaType, data: garment.data } });
  }
  if (tryOnImage) {
    const t = await fetchImageBase64(tryOnImage);
    if (t) {
      content.push({ type: "text", text: "AI try-on result (the user wearing it):" });
      content.push({ type: "image", source: { type: "base64", media_type: t.mediaType, data: t.data } });
    }
  }
  const bmi = profile.weightKg / (profile.heightCm / 100) ** 2;
  content.push({
    type: "text",
    text: `User profile:
- gender: ${profile.gender}
- height: ${profile.heightCm} cm, weight: ${profile.weightKg} kg (BMI ${bmi.toFixed(1)})
- body shape: ${profile.shape}
- skin tone (hex): ${profile.skinTone}
- style preferences: ${profile.stylePrefs || "(not given)"}

Item: ${item.title}${item.brand ? ` by ${item.brand}` : ""}
Category: ${item.category}${item.price ? `\nPrice: ${item.price} ${item.currency ?? ""}` : ""}
${garment ? "" : "(Garment photo could not be loaded; judge from the title.)"}

Should this person buy it? Give your verdict.`,
  });

  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      // Refusal fallback: if the model declines, the API re-runs on a fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(AdviceSchema) },
      system: SYSTEM,
      messages: [{ role: "user", content }],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return NextResponse.json({ error: "AI က အကြံမပေးနိုင်ပါ၊ နောက်တစ်ခါ ထပ်စမ်းပါ" }, { status: 502 });
    }
    const advice: Advice = {
      ...response.parsed_output,
      suitScore: Math.max(0, Math.min(100, response.parsed_output.suitScore)),
    };
    return NextResponse.json(advice);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) {
      return NextResponse.json({ error: "ANTHROPIC_API_KEY မှားနေပါတယ်" }, { status: 500 });
    }
    if (e instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "ခဏစောင့်ပြီး ထပ်စမ်းပါ (rate limit)" }, { status: 429 });
    }
    if (e instanceof Anthropic.APIError) {
      return NextResponse.json({ error: `AI error: ${e.message}` }, { status: 502 });
    }
    throw e;
  }
}

/** Rule-based stand-in so the app is usable before an API key is added. */
function mockAdvice(p: BodyProfile, item: ClothingItem): Advice {
  const good: Record<string, string[]> = {
    hourglass: ["dress", "top", "bottom"],
    pear: ["top", "outer", "dress"],
    apple: ["outer", "dress", "bottom"],
    rectangle: ["dress", "outer", "top", "bottom"],
    "inverted-triangle": ["bottom", "dress"],
  };
  const fits = good[p.shape]?.includes(item.category);
  const score = fits ? 78 : 55;
  return {
    mocked: true,
    suitScore: score,
    verdict: score >= 75 ? "buy" : score >= 60 ? "consider" : "skip",
    summary: fits
      ? `${item.title} က ${p.shape} ခန္ဓာကိုယ်နဲ့ လိုက်ဖက်နိုင်ပါတယ်။ (စမ်းသပ်အကြံ — AI key ထည့်ရင် အစစ်အမှန် အကြံရပါမယ်)`
      : `ဒီ style က ${p.shape} ခန္ဓာကိုယ်အတွက် သေချာ ပြန်စဉ်းစားသင့်ပါတယ်။ (စမ်းသပ်အကြံ)`,
    reasons: [
      `ခန္ဓာကိုယ်ပုံစံ: ${p.shape}`,
      `အမျိုးအစား: ${item.category}`,
      "အရောင်နဲ့ အသားအရောင် ကိုက်ညီမှုကို AI က စစ်ပေးပါမယ်",
    ],
    stylingTips: ["ခါးပိုင်းကို ထင်ရှားအောင် ခါးပတ် သုံးကြည့်ပါ", "အရောင်ရိုးရိုး အောက်ပိုင်းနဲ့ တွဲပါ"],
    sizeTip: `အရပ် ${p.heightCm}cm အတွက် brand ရဲ့ size chart ကို စစ်ပါ`,
  };
}
