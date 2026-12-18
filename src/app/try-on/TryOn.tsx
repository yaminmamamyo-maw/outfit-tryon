"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Mannequin from "@/components/Mannequin";
import { postJson } from "@/lib/api";
import FreeModeNote from "@/components/FreeModeNote";
import { QuotaError, freeTryOn } from "@/lib/free-ai";
import SetupNotice from "@/components/SetupNotice";
import { formatPrice } from "@/lib/format";
import { listItems, listLooks, loadProfile, saveLook } from "@/lib/store";
import { useStatus } from "@/lib/useStatus";
import { avatarImage, type Advice, type BodyProfile, type ClothingItem, type Look } from "@/lib/types";

const VERDICT = {
  buy: { label: "Buy it", my: "ဝယ်လို့ရပါပြီ", cls: "bg-[#1f3d2b] text-white" },
  consider: { label: "Think twice", my: "ထပ်စဉ်းစားပါ", cls: "bg-[#c9a227] text-ink" },
  skip: { label: "Skip", my: "မဝယ်ပါနဲ့ဦး", cls: "bg-[#7a2e2e] text-white" },
};

export default function TryOn() {
  const params = useSearchParams();
  const status = useStatus();
  const [profile, setProfile] = useState<BodyProfile | null>(null);
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [looks, setLooks] = useState<Look[]>([]);
  const [selected, setSelected] = useState<string | null>(params.get("item"));
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<"look" | "me">("look");

  const [tryOnLoading, setTryOnLoading] = useState(false);
  const [advice, setAdvice] = useState<Advice | null>(null);
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([loadProfile(), listItems()]).then(([p, its]) => {
      setProfile(p);
      setItems(its);
      setLooks(listLooks());
      setSelected((s) => s ?? its[0]?.id ?? null);
      setLoaded(true);
    });
  }, []);

  const item = items.find((i) => i.id === selected) ?? null;
  const me = avatarImage(profile);
  const look = looks.find((l) => l.itemId === selected) ?? null;

  function pick(id: string) {
    setSelected(id);
    setAdvice(null);
    setError("");
    setView("look");
  }

  async function runTryOn() {
    if (!item || !me) return;
    setTryOnLoading(true);
    setError("");
    setAdvice(null);
    try {
      const image = status?.tryOn
        ? (await postJson<{ image: string }>("/api/tryon", { personImage: me, garmentImage: item.imageUrl })).image
        : await freeTryOn(me, item);
      const data = { image };
      saveLook(item.id, data.image);
      setLooks(listLooks());
      setView("look");
      askAdvice(data.image);
    } catch (e) {
      setError(
        e instanceof QuotaError
          ? "ဒီနေ့အတွက် free AI အသုံးပြုခွင့် ကုန်သွားပါပြီ။ နောက်မှ ပြန်စမ်းပါ၊ ဒါမှမဟုတ် My Body မှာ Hugging Face token ထည့်ပြီး ပိုသုံးပါ။"
          : `Try-on မအောင်မြင်ပါ: ${(e as Error).message}`,
      );
    } finally {
      setTryOnLoading(false);
    }
  }

  async function askAdvice(tryOnImage = look?.image) {
    if (!item || !profile) return;
    setAdviceLoading(true);
    try {
      const { photoDataUrl: _a, aiAvatar: _b, ...lean } = profile;
      void _a; void _b;
      const data = await postJson<Advice>("/api/advice", { profile: lean, item, tryOnImage });
      setAdvice(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setAdviceLoading(false);
    }
  }

  if (!loaded) return <div className="shimmer h-[600px]" />;
  if (!profile) return <Empty title="Set up your body first" body="Fitting room ကို သုံးဖို့ My Body မှာ အချက်အလက် အရင်ထည့်ပါ။" href="/avatar" cta="Go to My Body" />;
  if (items.length === 0) return <Empty title="Nothing to try on yet" body="Wishlist မှာ product link တစ်ခု အရင်ထည့်ပါ။" href="/closet" cta="Go to Wishlist" />;

  const stageImage = view === "me" ? me : look?.image;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="eyebrow">Step 3 of 3</p>
          <h1 className="font-display text-4xl md:text-5xl">Fitting Room</h1>
        </div>

      </header>

      {item && (
        <div className="grid gap-8 md:grid-cols-[1fr_1fr] lg:grid-cols-[1.1fr_0.9fr]">
          {/* Stage */}
          <div className="space-y-3">
            <div className="relative aspect-[3/4] overflow-hidden bg-sand">
              {tryOnLoading ? (
                <div className="shimmer absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <p className="font-display text-2xl">Dressing you…</p>
                  <p className="text-xs text-muted">AI က ဝတ်ပေးနေပါတယ် (၃၀ စက္ကန့် – ၁ မိနစ်)</p>
                </div>
              ) : stageImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={stageImage} alt="Try-on result" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-end">
                  {me ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={me} alt="You" className="h-full w-full object-cover opacity-60" />
                  ) : (
                    <Mannequin profile={profile} className="h-[92%] w-auto opacity-70" />
                  )}
                  <div className="absolute inset-x-6 bottom-6 bg-white/95 p-4 text-center text-sm">
                    {me ? "“Try it on” ကို နှိပ်ရင် ဒီပုံပေါ်မှာ ဝတ်ပေးပါမယ်" : (
                      <>Try-on အတွက် ကိုယ့်ပုံ ဒါမှမဟုတ် AI avatar လိုပါတယ်။ <Link href="/avatar" className="btn-link">My Body</Link></>
                    )}
                  </div>
                </div>
              )}
              {look && me && !tryOnLoading && (
                <div className="absolute left-3 top-3 flex bg-white/95 text-[11px] uppercase tracking-[0.12em]">
                  {(["look", "me"] as const).map((v) => (
                    <button key={v} onClick={() => setView(v)} className={`px-3 py-1.5 ${view === v ? "bg-ink text-white" : ""}`}>
                      {v === "look" ? "Wearing it" : "Before"}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div className="flex gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.imageUrl} alt="" className="h-28 w-21 shrink-0 object-cover bg-sand" />
              <div className="space-y-1">
                {item.brand && <p className="eyebrow">{item.brand}</p>}
                <h2 className="text-lg leading-snug">{item.title}</h2>
                {item.price && <p className="font-medium">{formatPrice(item.price, item.currency)}</p>}
                <a href={item.url} target="_blank" rel="noreferrer" className="btn-link text-muted">View on store ↗</a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button className="btn" onClick={runTryOn} disabled={tryOnLoading || !me}>
                {tryOnLoading ? "Trying on…" : look ? "Try again" : "Try it on"}
              </button>
              <button className="btn-outline" onClick={() => askAdvice()} disabled={adviceLoading}>
                {adviceLoading ? "Thinking…" : "Ask stylist"}
              </button>
            </div>
            {error && <p className="text-sm text-red-700">{error}</p>}
            {status && !status.tryOn && <FreeModeNote />}
            {status && !status.tryOn && (item.category === "bottom" || item.category === "dress") && (
              <p className="text-xs text-muted">Free mode မှာ ဘောင်းဘီ/ဂါဝန်က အပေါ်ပိုင်းထက် GPU ပိုသုံးလို့ တစ်ရက်ကို ၁ ကြိမ်လောက်ပဲ ရနိုင်ပါတယ်။</p>
            )}

            <section className="panel p-6 space-y-5">
              <p className="eyebrow">Stylist verdict</p>
              {adviceLoading ? (
                <div className="space-y-3">
                  <div className="shimmer h-10 w-32" />
                  <div className="shimmer h-4 w-full" />
                  <div className="shimmer h-4 w-4/5" />
                </div>
              ) : advice ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-6xl leading-none">{advice.suitScore}</span>
                      <span className="text-xs text-muted">/ 100 fit</span>
                    </div>
                    <span className={`px-3 py-1.5 text-[12px] font-medium uppercase tracking-[0.12em] ${VERDICT[advice.verdict].cls}`}>
                      {VERDICT[advice.verdict].label}
                    </span>
                  </div>
                  <p className="text-[15px] leading-relaxed">{advice.summary}</p>
                  <Detail title="Why" list={advice.reasons} />
                  <Detail title="How to style it" list={advice.stylingTips} />
                  <div>
                    <p className="label">Size</p>
                    <p className="text-sm leading-relaxed">{advice.sizeTip}</p>
                  </div>
                  {advice.mocked && <SetupNotice service="stylist" />}
                </div>
              ) : (
                <p className="text-sm text-muted">ဝတ်ကြည့်ပြီးရင် stylist က ကိုယ်နဲ့ လိုက်မလိုက်၊ ဝယ်သင့်မသင့်ကို အကြောင်းရင်းနဲ့တကွ ပြောပေးပါမယ်။</p>
              )}
            </section>
          </div>
        </div>
      )}

      <section className="space-y-3 border-t border-line pt-6">
        <p className="eyebrow">Your wishlist</p>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {items.map((i) => {
            const tried = looks.some((l) => l.itemId === i.id);
            return (
              <button key={i.id} onClick={() => pick(i.id)} className={`relative shrink-0 border-2 ${i.id === selected ? "border-ink" : "border-transparent"}`} title={i.title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.imageUrl} alt={i.title} className="h-32 w-24 object-cover bg-sand" />
                {tried && <span className="absolute bottom-1 left-1 bg-white px-1.5 text-[9px] uppercase tracking-wider">Tried</span>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Detail({ title, list }: { title: string; list: string[] }) {
  return (
    <div>
      <p className="label">{title}</p>
      <ul className="space-y-1.5 text-sm leading-relaxed">
        {list.map((r, i) => (
          <li key={i} className="flex gap-2"><span className="text-accent">—</span><span>{r}</span></li>
        ))}
      </ul>
    </div>
  );
}

function Empty({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
  return (
    <div className="border border-dashed border-line py-24 text-center space-y-3">
      <p className="font-display text-3xl">{title}</p>
      <p className="text-sm text-muted">{body}</p>
      <Link href={href} className="btn mt-2">{cta}</Link>
    </div>
  );
}
