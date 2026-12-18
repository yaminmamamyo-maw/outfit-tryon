import type { BodyProfile } from "./types";

/** Text prompt for a photo-realistic full-body model that matches the user's measurements. */
export function avatarPrompt(p: BodyProfile): string {
  const bmi = p.weightKg / (p.heightCm / 100) ** 2;
  const build =
    bmi < 18.5 ? "slim, slender build" :
    bmi < 23 ? "average, healthy build" :
    bmi < 27.5 ? "curvy, fuller build" : "plus-size build";
  const shape: Record<BodyProfile["shape"], string> = {
    hourglass: "hourglass figure with a defined waist, balanced bust and hips",
    pear: "pear-shaped body with hips wider than shoulders",
    apple: "apple-shaped body with a fuller midsection and slimmer legs",
    rectangle: "straight rectangle body shape, shoulders, waist and hips similar width",
    "inverted-triangle": "inverted-triangle body with broad shoulders and narrower hips",
  };
  const person = p.gender === "male" ? "Asian man" : p.gender === "female" ? "Asian woman" : "Asian person";
  const height = p.heightCm < 155 ? "petite" : p.heightCm > 175 ? "tall" : "medium height";
  return [
    `Full body e-commerce fashion photo of a ${height} ${person}, ${build}, ${shape[p.shape]}.`,
    `Approximately ${p.heightCm} cm tall and ${p.weightKg} kg.`,
    `Skin tone similar to ${p.skinTone}, hair colour similar to ${p.hairColor}.`,
    "Wearing a plain fitted white t-shirt and plain light grey leggings, white sneakers.",
    "Standing straight facing the camera, arms relaxed at the sides, neutral expression,",
    "head to toe in frame, plain light grey studio background, soft even lighting, photorealistic.",
  ].join(" ");
}
