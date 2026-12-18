export type Gender = "female" | "male" | "neutral";
export type BodyShape = "hourglass" | "pear" | "apple" | "rectangle" | "inverted-triangle";
export type Category = "top" | "bottom" | "dress" | "outer" | "other";

export interface BodyProfile {
  name: string;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  shape: BodyShape;
  skinTone: string; // hex
  hairColor: string; // hex
  stylePrefs: string; // free text, e.g. "minimal, office, pastel"
  /** Optional full-body photo (data URL) used only by the AI try-on API. */
  photoDataUrl?: string;
}

export interface ClothingItem {
  id: string;
  url: string;
  title: string;
  imageUrl: string;
  price?: string;
  currency?: string;
  brand?: string;
  category: Category;
  createdAt: string;
}

export interface Advice {
  suitScore: number; // 0-100
  verdict: "buy" | "consider" | "skip";
  summary: string;
  reasons: string[];
  stylingTips: string[];
  sizeTip: string;
  mocked?: boolean;
}

export const DEFAULT_PROFILE: BodyProfile = {
  name: "",
  gender: "female",
  heightCm: 160,
  weightKg: 52,
  shape: "rectangle",
  skinTone: "#d9a77f",
  hairColor: "#2b1b14",
  stylePrefs: "",
};

export const SHAPE_LABELS: Record<BodyShape, string> = {
  hourglass: "Hourglass (ရင်/တင်ပါး တူ၊ ခါးသေး)",
  pear: "Pear (တင်ပါးကျယ်)",
  apple: "Apple (ဗိုက်/ခါးပိုင်း ပြည့်)",
  rectangle: "Rectangle (တည့်တည့်)",
  "inverted-triangle": "Inverted triangle (ပခုံးကျယ်)",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  top: "အပေါ်ပိုင်း (Top)",
  bottom: "အောက်ပိုင်း (Bottom)",
  dress: "ဂါဝန် (Dress)",
  outer: "အပေါ်ထပ် (Jacket/Outer)",
  other: "အခြား",
};

export function guessCategory(text: string): Category {
  const t = text.toLowerCase();
  if (/(dress|gown|ဂါဝန်|원피스)/.test(t)) return "dress";
  if (/(jacket|coat|blazer|cardigan|hoodie|outer|자켓|코트)/.test(t)) return "outer";
  if (/(pants|jeans|trouser|skirt|shorts|slacks|longyi|ထမီ|လုံချည်|바지|치마)/.test(t)) return "bottom";
  if (/(shirt|tee|t-shirt|top|blouse|sweater|knit|polo|tank|셔츠|티|블라우스|니트)/.test(t)) return "top";
  return "other";
}
