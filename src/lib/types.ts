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
  /** Full-body photo uploaded by the user (data URL). */
  photoDataUrl?: string;
  /** AI-generated realistic model matching the measurements (data URL). */
  aiAvatar?: string;
  /** Which image to use as "me" in the fitting room. */
  avatarSource?: "photo" | "ai";
}

export interface Look {
  id: string;
  itemId: string;
  image: string; // data URL of the try-on result
  createdAt: string;
}

export function avatarImage(p: BodyProfile | null): string | undefined {
  if (!p) return undefined;
  if (p.avatarSource === "photo" && p.photoDataUrl) return p.photoDataUrl;
  if (p.avatarSource === "ai" && p.aiAvatar) return p.aiAvatar;
  return p.photoDataUrl ?? p.aiAvatar;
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
  hourglass: "Hourglass",
  pear: "Pear",
  apple: "Apple",
  rectangle: "Rectangle",
  "inverted-triangle": "Inverted triangle",
};

export const SHAPE_HINTS: Record<BodyShape, string> = {
  hourglass: "ရင်နဲ့တင်ပါး တူပြီး ခါးသေး",
  pear: "တင်ပါးက ပခုံးထက် ကျယ်",
  apple: "ခါးပိုင်း ပြည့်",
  rectangle: "ပခုံး၊ ခါး၊ တင်ပါး အတူတူ",
  "inverted-triangle": "ပခုံးက တင်ပါးထက် ကျယ်",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  top: "Tops",
  bottom: "Bottoms",
  dress: "Dresses",
  outer: "Outerwear",
  other: "Other",
};

export function guessCategory(text: string): Category {
  const t = text.toLowerCase();
  if (/(dress|gown|ဂါဝန်|원피스)/.test(t)) return "dress";
  if (/(jacket|coat|blazer|cardigan|hoodie|outer|자켓|코트)/.test(t)) return "outer";
  if (/(pants|jeans|trouser|skirt|shorts|slacks|longyi|ထမီ|လုံချည်|바지|치마)/.test(t)) return "bottom";
  if (/(shirt|tee|t-shirt|top|blouse|sweater|knit|polo|tank|셔츠|티|블라우스|니트)/.test(t)) return "top";
  return "other";
}
