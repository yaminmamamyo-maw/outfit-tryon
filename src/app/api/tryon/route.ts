import { NextResponse } from "next/server";
import { FashnError, fashnEnabled, runFashn } from "@/lib/fashn";

export const maxDuration = 120;

/** POST { personImage, garmentImage } -> { image } using FASHN tryon-max. */
export async function POST(req: Request) {
  const { personImage, garmentImage } = (await req.json()) as { personImage?: string; garmentImage?: string };
  if (!fashnEnabled()) return NextResponse.json({ error: "NO_KEY" }, { status: 503 });
  if (!personImage) return NextResponse.json({ error: "NO_AVATAR" }, { status: 400 });
  if (!garmentImage) return NextResponse.json({ error: "Garment image missing" }, { status: 400 });
  try {
    const image = await runFashn(process.env.FASHN_MODEL ?? "tryon-max", {
      model_image: personImage,
      product_image: garmentImage,
      generation_mode: "balanced",
    });
    return NextResponse.json({ image });
  } catch (e) {
    const msg = e instanceof FashnError ? e.message : "Try-on failed";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
