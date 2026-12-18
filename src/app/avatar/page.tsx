"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Mannequin from "@/components/Mannequin";
import SetupNotice from "@/components/SetupNotice";
import { loadProfile, saveProfile } from "@/lib/store";
import { useStatus } from "@/lib/useStatus";
import { DEFAULT_PROFILE, SHAPE_HINTS, SHAPE_LABELS, avatarImage, type BodyProfile, type BodyShape, type Gender } from "@/lib/types";

const SKIN_TONES = ["#f3d9c6", "#e6bd9c", "#d4a27c", "#b9845c", "#8e5f3e", "#5e3d27"];
const HAIR = ["#16110e", "#3b261b", "#6e4a33", "#a98458", "#7d7a76", "#5c2630"];

export default function AvatarPage() {
  const router = useRouter();
  const status = useStatus();
  const [p, setP] = useState<BodyProfile>(DEFAULT_PROFILE);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile().then((saved) => saved && setP(saved));
  }, []);

  const set = <K extends keyof BodyProfile>(k: K, v: BodyProfile[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const me = avatarImage(p);

  async function onPhoto(file?: File) {
    if (!file) return;
    const dataUrl = await resizeToDataUrl(file, 1024);
    setP((prev) => ({ ...prev, photoDataUrl: dataUrl, avatarSource: "photo" }));
  }

  async function generate() {
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/avatar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profile: { ...p, photoDataUrl: undefined, aiAvatar: undefined }, seed: Math.floor(Math.random() * 1e6) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error === "NO_KEY" ? "FASHN_API_KEY မထည့်ရသေးပါ" : data.error);
      const next = { ...p, aiAvatar: data.image, avatarSource: "ai" as const };
      setP(next);
      await saveProfile(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setGenerating(false);
    }
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      await saveProfile(p);
      router.push("/closet");
    } catch (e) {
      setError(`သိမ်းမရပါ: ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  const bmi = p.weightKg / (p.heightCm / 100) ** 2;

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="eyebrow">Step 1 of 3</p>
        <h1 className="font-display text-4xl md:text-5xl">My Body</h1>
        <p className="text-sm text-muted">ဒီအချက်အလက်တွေနဲ့ ကိုယ်နဲ့တူတဲ့ avatar ကို ဖန်တီးပြီး fitting room မှာ သုံးပါမယ်။</p>
      </header>

      <div className="grid gap-10 md:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          <section className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="label">Fit</label>
              <div className="grid grid-cols-3 border border-line bg-white">
                {(["female", "male", "neutral"] as Gender[]).map((g) => (
                  <button key={g} onClick={() => set("gender", g)} className={`h-11 text-[13px] ${p.gender === g ? "bg-ink text-white" : "hover:bg-sand"}`}>
                    {g === "female" ? "Women" : g === "male" ? "Men" : "Unisex"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Style (optional)</label>
              <input className="input" placeholder="minimal, office, street…" value={p.stylePrefs} onChange={(e) => set("stylePrefs", e.target.value)} />
            </div>
            <Slider label="Height" unit="cm" min={140} max={200} value={p.heightCm} onChange={(v) => set("heightCm", v)} />
            <Slider label="Weight" unit="kg" min={35} max={130} value={p.weightKg} onChange={(v) => set("weightKg", v)} note={`BMI ${bmi.toFixed(1)}`} />
          </section>

          <section>
            <label className="label">Body shape</label>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(SHAPE_LABELS) as BodyShape[]).map((s) => (
                <button
                  key={s}
                  onClick={() => set("shape", s)}
                  className={`border p-3 text-left transition ${p.shape === s ? "border-ink bg-white" : "border-line hover:border-black/40"}`}
                >
                  <span className="block text-[13px] font-medium">{SHAPE_LABELS[s]}</span>
                  <span className="block text-xs text-muted mt-0.5">{SHAPE_HINTS[s]}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <Swatches label="Skin tone" colors={SKIN_TONES} value={p.skinTone} onChange={(c) => set("skinTone", c)} />
            <Swatches label="Hair" colors={HAIR} value={p.hairColor} onChange={(c) => set("hairColor", c)} />
          </section>

          {error && <p className="text-sm text-red-700">{error}</p>}
          <div className="flex gap-3 border-t border-line pt-6">
            <button className="btn" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save & continue"}</button>
          </div>
        </div>

        <aside className="space-y-4 md:sticky md:top-24 h-fit">
          <div className="relative aspect-[3/4] overflow-hidden bg-sand">
            {generating ? (
              <div className="shimmer absolute inset-0 flex items-end justify-center p-6">
                <p className="text-xs text-muted">ကိုယ်နဲ့တူတဲ့ model ကို ဖန်တီးနေပါတယ် (၁၅–၃၀ စက္ကန့်)…</p>
              </div>
            ) : me ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={me} alt="Your avatar" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-end justify-center">
                <Mannequin profile={p} className="h-[92%] w-auto" />
              </div>
            )}
            <span className="absolute left-3 top-3 bg-white/90 px-2 py-1 text-[10px] uppercase tracking-[0.14em]">
              {me ? (p.avatarSource === "photo" ? "Your photo" : "AI avatar") : "Preview"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button className="btn" onClick={generate} disabled={generating || status?.tryOn === false}>
              {p.aiAvatar ? "Regenerate" : "Create AI avatar"}
            </button>
            <label className="btn-outline cursor-pointer">
              Upload photo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
          </div>
          {p.aiAvatar && p.photoDataUrl && (
            <div className="flex gap-4 text-[13px]">
              <span className="text-muted">Use:</span>
              {(["ai", "photo"] as const).map((src) => (
                <button key={src} onClick={() => set("avatarSource", src)} className={p.avatarSource === src ? "font-medium underline underline-offset-4" : "text-muted"}>
                  {src === "ai" ? "AI avatar" : "My photo"}
                </button>
              ))}
            </div>
          )}
          <p className="text-xs leading-relaxed text-muted">
            အကောင်းဆုံးရလဒ်အတွက် ရှေ့တည့်တည့်၊ ခေါင်းကနေ ခြေထိ ပါတဲ့ ကိုယ်ပုံကို တင်ပါ။ ပုံကို try-on လုပ်ဖို့ပဲ သုံးပါတယ်။
          </p>
          {status && !status.tryOn && <SetupNotice service="tryOn" />}
        </aside>
      </div>
    </div>
  );
}

function Slider({ label, unit, min, max, value, onChange, note }: { label: string; unit: string; min: number; max: number; value: number; onChange: (v: number) => void; note?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="label">{label}</label>
        <span className="text-sm">
          <span className="font-display text-2xl">{value}</span> <span className="text-muted text-xs">{unit}</span>
          {note && <span className="ml-2 text-xs text-muted">{note}</span>}
        </span>
      </div>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-[#141414]" />
    </div>
  );
}

function Swatches({ label, colors, value, onChange }: { label: string; colors: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        {colors.map((c) => (
          <button
            key={c}
            aria-label={c}
            onClick={() => onChange(c)}
            className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-paper transition ${value === c ? "ring-1 ring-ink" : ""}`}
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  );
}

async function resizeToDataUrl(file: File, max: number): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.88);
}
