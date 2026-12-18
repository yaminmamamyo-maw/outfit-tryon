"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Avatar from "@/components/Avatar";
import { listItems, loadProfile } from "@/lib/store";
import type { Advice, BodyProfile, ClothingItem } from "@/lib/types";

const VERDICT = {
  buy: { label: "ဝယ်လို့ရပြီ 👍", cls: "bg-emerald-100 text-emerald-800" },
  consider: { label: "ထပ်စဉ်းစားပါ 🤔", cls: "bg-amber-100 text-amber-800" },
  skip: { label: "မဝယ်နဲ့ဦး ✋", cls: "bg-rose-100 text-rose-800" },
};

export default function TryOn() {
  const params = useSearchParams();
  const [profile, setProfile] = useState<BodyProfile | null>(null);
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [selected, setSelected] = useState<string | null>(params.get("item"));
  const [loaded, setLoaded] = useState(false);

  const [aiImage, setAiImage] = useState<string | null>(null);
  const [tryOnNote, setTryOnNote] = useState("");
  const [tryOnLoading, setTryOnLoading] = useState(false);

  const [advice, setAdvice] = useState<Advice | null>(null);
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([loadProfile(), listItems()]).then(([p, its]) => {
      setProfile(p);
      setItems(its);
      setSelected((s) => s ?? its[0]?.id ?? null);
      setLoaded(true);
    });
  }, []);

  const item = items.find((i) => i.id === selected) ?? null;

  function pick(id: string) {
    setSelected(id);
    setAiImage(null);
    setTryOnNote("");
    setAdvice(null);
    setError("");
  }

  async function runTryOn() {
    if (!item || !profile) return;
    setTryOnLoading(true);
    setError("");
    try {
      const res = await fetch("/api/tryon", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ personImage: profile.photoDataUrl, garmentImage: item.imageUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.mode === "ai") setAiImage(data.imageUrl);
      else setTryOnNote(`Avatar preview ပဲ ပြထားပါတယ် (${data.reason})`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setTryOnLoading(false);
    }
  }

  async function askAdvice() {
    if (!item || !profile) return;
    setAdviceLoading(true);
    setError("");
    try {
      const { photoDataUrl: _omit, ...profileNoPhoto } = profile;
      void _omit;
      const res = await fetch("/api/advice", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profile: profileNoPhoto, item, tryOnImage: aiImage ?? undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAdvice(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setAdviceLoading(false);
    }
  }

  if (!loaded) return <p className="text-sm text-black/50">Loading…</p>;
  if (!profile)
    return (
      <div className="card text-center space-y-3">
        <p>Avatar အရင် ဖန်တီးပါ</p>
        <Link href="/avatar" className="btn">Avatar ဖန်တီးမယ်</Link>
      </div>
    );
  if (items.length === 0)
    return (
      <div className="card text-center space-y-3">
        <p>ဝတ်ကြည့်ဖို့ အကျီ link အရင်ထည့်ပါ</p>
        <Link href="/closet" className="btn">အကျီ ထည့်မယ်</Link>
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex gap-3 overflow-x-auto pb-2">
        {items.map((i) => (
          <button
            key={i.id}
            onClick={() => pick(i.id)}
            className={`shrink-0 rounded-xl border-2 bg-white p-1 ${i.id === selected ? "border-rose-500" : "border-transparent"}`}
            title={i.title}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={i.imageUrl} alt={i.title} className="h-24 w-20 rounded-lg object-cover" />
          </button>
        ))}
      </div>

      {item && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card flex flex-col items-center gap-3">
            <div className="flex gap-4 items-end">
              <Avatar profile={profile} garment={item} className="h-[440px] w-auto" />
              {aiImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={aiImage} alt="AI try-on" className="h-[440px] rounded-xl object-cover" />
              )}
            </div>
            <p className="text-xs text-black/50 text-center">
              ဘယ်: avatar preview (အကြမ်း) {aiImage && "· ညာ: AI try-on ပုံ"}
            </p>
            {tryOnNote && <p className="text-xs text-amber-700">{tryOnNote}</p>}
            <button className="btn-ghost" onClick={runTryOn} disabled={tryOnLoading}>
              {tryOnLoading ? "AI ဝတ်ပေးနေတယ် (၃၀ စက္ကန့်လောက်)…" : "✨ AI နဲ့ ပုံအစစ် ဝတ်ကြည့်မယ်"}
            </button>
          </div>

          <div className="space-y-4">
            <div className="card space-y-1">
              <a href={item.url} target="_blank" rel="noreferrer" className="font-semibold hover:underline">{item.title}</a>
              <p className="text-sm text-black/50">{item.brand} {item.price && `· ${item.price} ${item.currency ?? ""}`}</p>
            </div>

            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">AI Stylist အကြံ</h2>
                <button className="btn" onClick={askAdvice} disabled={adviceLoading}>
                  {adviceLoading ? "စဉ်းစားနေတယ်…" : advice ? "ထပ်မေးမယ်" : "ကိုယ်နဲ့ လိုက်လား?"}
                </button>
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              {advice && (
                <div className="space-y-3">
                  {advice.mocked && (
                    <p className="text-xs rounded bg-amber-50 p-2 text-amber-800">
                      စမ်းသပ်အကြံ (mock) ဖြစ်ပါတယ် — ANTHROPIC_API_KEY ထည့်ရင် Claude က တကယ် ပုံကြည့်ပြီး အကြံပေးပါမယ်။
                    </p>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="text-4xl font-bold text-rose-600">{advice.suitScore}</div>
                    <div className="text-xs text-black/50">/ 100<br />လိုက်ဖက်မှု</div>
                    <span className={`ml-auto rounded-full px-3 py-1 text-sm font-medium ${VERDICT[advice.verdict].cls}`}>
                      {VERDICT[advice.verdict].label}
                    </span>
                  </div>
                  <p className="text-sm">{advice.summary}</p>
                  <Section title="အကြောင်းရင်း" list={advice.reasons} />
                  <Section title="တွဲဝတ်ဖို့ အကြံ" list={advice.stylingTips} />
                  <p className="text-sm"><span className="font-medium">Size:</span> {advice.sizeTip}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, list }: { title: string; list: string[] }) {
  return (
    <div>
      <p className="text-xs font-medium text-black/50 mb-1">{title}</p>
      <ul className="list-disc pl-5 text-sm space-y-0.5">
        {list.map((r, i) => <li key={i}>{r}</li>)}
      </ul>
    </div>
  );
}
