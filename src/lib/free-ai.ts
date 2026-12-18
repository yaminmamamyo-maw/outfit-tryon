"use client";
/**
 * Free AI mode: calls public Hugging Face Spaces straight from the visitor's browser,
 * so no API key or payment is needed. Each visitor gets Hugging Face's free daily GPU quota
 * (about 2 minutes anonymously, 5 minutes with a free Hugging Face token).
 *
 *  - Avatar:  black-forest-labs/FLUX.1-schnell  (/infer)
 *  - Tops:    yisol/IDM-VTON                     (/tryon)
 *  - Bottoms & dresses: levihsu/OOTDiffusion     (/process_dc)
 */
import { avatarPrompt } from "./prompts";
import type { BodyProfile, ClothingItem } from "./types";

const FLUX = "https://black-forest-labs-flux-1-schnell.hf.space/gradio_api";
const IDM = "https://yisol-idm-vton.hf.space";
const OOTD = "https://levihsu-ootdiffusion.hf.space/gradio_api";

const TOKEN_KEY = "ot.hfToken";

export class QuotaError extends Error {}

type FileData = { path: string; url?: string; meta: { _type: "gradio.FileData" } };

export function getHfToken(): string {
  return typeof window === "undefined" ? "" : window.localStorage.getItem(TOKEN_KEY) ?? "";
}
export function setHfToken(token: string) {
  if (token.trim()) window.localStorage.setItem(TOKEN_KEY, token.trim());
  else window.localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event("ot-hf-token"));
}
export function subscribeHfToken(cb: () => void) {
  window.addEventListener("ot-hf-token", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("ot-hf-token", cb);
    window.removeEventListener("storage", cb);
  };
}

function auth(): Record<string, string> {
  const t = getHfToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

async function upload(host: string, blob: Blob, name: string): Promise<FileData> {
  const form = new FormData();
  form.append("files", blob, name);
  const res = await fetch(`${host}/upload`, { method: "POST", body: form, headers: auth() });
  if (!res.ok) throw new Error(`Upload failed (${res.status})`);
  const [path] = (await res.json()) as string[];
  return { path, meta: { _type: "gradio.FileData" } };
}

async function call(host: string, endpoint: string, data: unknown[]): Promise<unknown[]> {
  const start = await fetch(`${host}/call/${endpoint}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...auth() },
    body: JSON.stringify({ data }),
  });
  if (!start.ok) throw new Error(`AI service busy (${start.status})`);
  const { event_id } = (await start.json()) as { event_id: string };
  const stream = await fetch(`${host}/call/${endpoint}/${event_id}`, { headers: auth() });
  const text = await stream.text();
  const events = [...text.matchAll(/event: (complete|error)\ndata: (.*)/g)];
  const last = events.at(-1);
  if (!last) throw new Error("AI service did not answer");
  const payload = last[2] === "null" ? null : JSON.parse(last[2]);
  if (last[1] === "error") {
    const msg = typeof payload?.error === "string" ? payload.error : "AI service error";
    if (/quota/i.test(msg)) throw new QuotaError(msg);
    throw new Error(msg);
  }
  return payload as unknown[];
}

/** Gallery items come back as {image: FileData}, [FileData, caption] or FileData depending on the Gradio version. */
function firstFile(x: unknown): { url?: string } | undefined {
  if (!x || typeof x !== "object") return undefined;
  if (Array.isArray(x)) return firstFile(x[0]);
  const o = x as { image?: unknown; url?: string };
  if (o.url) return o;
  return firstFile(o.image);
}

async function fileUrlToDataUrl(file: { url?: string } | undefined, max = 1024): Promise<string> {
  if (!file?.url) throw new Error("AI service returned no image");
  const blob = await (await fetch(file.url)).blob();
  return blobToJpegDataUrl(blob, max);
}

export async function blobToJpegDataUrl(blob: Blob, max = 1024): Promise<string> {
  const bmp = await createImageBitmap(blob);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.88);
}

/** Load any image (data URL, or remote URL via our same-origin proxy) as a Blob. */
async function loadImage(src: string): Promise<Blob> {
  const url = src.startsWith("data:") ? src : `/api/image?url=${encodeURIComponent(src)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("အဝတ်ပုံကို ဖွင့်မရပါ");
  return res.blob();
}

export async function freeAvatar(profile: BodyProfile): Promise<string> {
  const seed = Math.floor(Math.random() * 2_000_000_000);
  const [image] = (await call(FLUX, "infer", [avatarPrompt(profile), seed, false, 768, 1024, 4])) as [{ url?: string }];
  return fileUrlToDataUrl(image);
}

export async function freeTryOn(personImage: string, item: ClothingItem): Promise<string> {
  const [person, garment] = await Promise.all([loadImage(personImage), loadImage(item.imageUrl)]);
  const seed = Math.floor(Math.random() * 1_000_000);

  if (item.category === "bottom" || item.category === "dress") {
    const [p, g] = await Promise.all([upload(OOTD, person, "person.jpg"), upload(OOTD, garment, "garment.jpg")]);
    const category = item.category === "dress" ? "Dress" : "Lower-body";
    const [gallery] = (await call(OOTD, "process_dc", [p, g, category, 1, 20, 2, seed])) as [unknown[]];
    return fileUrlToDataUrl(firstFile(gallery?.[0]));
  }

  const [p, g] = await Promise.all([upload(IDM, person, "person.jpg"), upload(IDM, garment, "garment.jpg")]);
  const [result] = (await call(IDM, "tryon", [
    { background: p, layers: [], composite: null },
    g,
    item.title.slice(0, 120),
    true, // auto-mask
    true, // auto-crop & resize (handles non 3:4 photos)
    30,
    seed,
  ])) as [{ url?: string }];
  return fileUrlToDataUrl(result);
}
