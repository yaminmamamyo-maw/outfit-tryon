import { NextResponse } from "next/server";
import { FashnError, fashnEnabled, runFashn } from "@/lib/fashn";
import { avatarPrompt } from "@/lib/prompts";
import type { BodyProfile } from "@/lib/types";

export const maxDuration = 120;

/** Generate a photo-realistic full-body model that matches the user's measurements (FASHN model-create). */
export async function POST(req: Request) {
  const { profile, seed } = (await req.json()) as { profile: BodyProfile; seed?: number };
  if (!fashnEnabled()) {
    return NextResponse.json({ error: "NO_KEY" }, { status: 503 });
  }
  try {
    const image = await runFashn("model-create", {
      prompt: avatarPrompt(profile),
      aspect_ratio: "3:4",
      seed: seed ?? 42,
    });
    return NextResponse.json({ image });
  } catch (e) {
    const msg = e instanceof FashnError ? e.message : "Avatar generation failed";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
