"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import { loadProfile, saveProfile } from "@/lib/store";
import { DEFAULT_PROFILE, SHAPE_LABELS, type BodyProfile, type BodyShape, type Gender } from "@/lib/types";

const SKIN_TONES = ["#f6d7c3", "#e8b896", "#d9a77f", "#c08a5f", "#9a6643", "#6b4429"];
const HAIR = ["#1a1310", "#4a2f22", "#8a5a3b", "#c9a26a", "#8b8b8b", "#7b2e3a"];

export default function AvatarPage() {
  const router = useRouter();
  const [p, setP] = useState<BodyProfile>(DEFAULT_PROFILE);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadProfile().then((saved) => saved && setP(saved));
  }, []);

  const set = <K extends keyof BodyProfile>(k: K, v: BodyProfile[K]) => setP((prev) => ({ ...prev, [k]: v }));

  async function onPhoto(file?: File) {
    if (!file) return;
    const dataUrl = await resizeToDataUrl(file, 1024);
    set("photoDataUrl", dataUrl);
  }

  async function save() {
    setSaving(true);
    setMsg("");
    try {
      await saveProfile(p);
      router.push("/closet");
    } catch (e) {
      setMsg(`သိမ်းမရပါ: ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  const bmi = p.weightKg / (p.heightCm / 100) ** 2;

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <div className="card space-y-5">
        <div>
          <h1 className="text-xl font-bold">ကိုယ့် Avatar ဖန်တီးမယ်</h1>
          <p className="text-sm text-black/60">တန်ဖိုးပြောင်းတာနဲ့ ညာဘက်က avatar ပြောင်းသွားပါမယ်။</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">နာမည် (ချန်ထားလို့ရ)</label>
            <input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div>
            <label className="label">Avatar ပုံစံ</label>
            <select className="input" value={p.gender} onChange={(e) => set("gender", e.target.value as Gender)}>
              <option value="female">အမျိုးသမီး</option>
              <option value="male">အမျိုးသား</option>
              <option value="neutral">မသတ်မှတ်</option>
            </select>
          </div>
          <div>
            <label className="label">အရပ်: {p.heightCm} cm</label>
            <input type="range" min={140} max={200} value={p.heightCm} onChange={(e) => set("heightCm", +e.target.value)} className="w-full accent-rose-600" />
          </div>
          <div>
            <label className="label">ကိုယ်အလေးချိန်: {p.weightKg} kg <span className="text-black/40">(BMI {bmi.toFixed(1)})</span></label>
            <input type="range" min={35} max={130} value={p.weightKg} onChange={(e) => set("weightKg", +e.target.value)} className="w-full accent-rose-600" />
          </div>
        </div>

        <div>
          <label className="label">ခန္ဓာကိုယ်ပုံစံ</label>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(SHAPE_LABELS) as BodyShape[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => set("shape", s)}
                className={`rounded-lg border px-3 py-2 text-left text-sm ${p.shape === s ? "border-rose-500 bg-rose-50" : "border-black/10"}`}
              >
                {SHAPE_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Swatches label="အသားအရောင်" colors={SKIN_TONES} value={p.skinTone} onChange={(c) => set("skinTone", c)} />
          <Swatches label="ဆံပင်အရောင်" colors={HAIR} value={p.hairColor} onChange={(c) => set("hairColor", c)} />
        </div>

        <div>
          <label className="label">ကြိုက်တဲ့ style (ဥပမာ minimal, office, street, pastel)</label>
          <input className="input" value={p.stylePrefs} onChange={(e) => set("stylePrefs", e.target.value)} />
        </div>

        <div className="rounded-xl bg-rose-50 p-4 text-sm space-y-2">
          <p className="font-medium">ကိုယ်လုံးပုံ (optional) — AI try-on အစစ်အတွက်</p>
          <p className="text-black/60 text-xs">
            ရှေ့တည့်တည့်ရိုက်ထားတဲ့ ကိုယ်လုံးပုံ တင်ထားရင် AI က ဒီပုံပေါ်မှာ အကျီကို ဝတ်ပေးပါမယ်။ မတင်ရင် avatar preview ပဲ ပြပါမယ်။
          </p>
          <input type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} className="text-xs" />
          {p.photoDataUrl && (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.photoDataUrl} alt="" className="h-24 rounded-lg object-cover" />
              <button className="btn-ghost" onClick={() => set("photoDataUrl", undefined)}>ဖယ်မယ်</button>
            </div>
          )}
        </div>

        {msg && <p className="text-sm text-red-600">{msg}</p>}
        <button className="btn" onClick={save} disabled={saving}>
          {saving ? "သိမ်းနေတယ်…" : "သိမ်းပြီး ရှေ့ဆက်မယ် →"}
        </button>
      </div>

      <div className="card md:sticky md:top-20 h-fit flex flex-col items-center">
        <Avatar profile={p} className="h-[460px] w-auto" />
        <p className="text-xs text-black/50 mt-2">{p.heightCm} cm · {p.weightKg} kg · {p.shape}</p>
      </div>
    </div>
  );
}

function Swatches({ label, colors, value, onChange }: { label: string; colors: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-wrap gap-2 items-center">
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c}
            onClick={() => onChange(c)}
            className={`h-7 w-7 rounded-full border-2 ${value === c ? "border-rose-600" : "border-white"} shadow`}
            style={{ background: c }}
          />
        ))}
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-7 w-7" />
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
  return canvas.toDataURL("image/jpeg", 0.85);
}
