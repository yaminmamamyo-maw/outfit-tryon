import Link from "next/link";
import Mannequin from "@/components/Mannequin";
import { DEFAULT_PROFILE } from "@/lib/types";

const steps = [
  ["01", "My Body", "အရပ်၊ ကိုယ်အလေးချိန်နဲ့ ခန္ဓာကိုယ်ပုံစံ ထည့်ပါ။ ကိုယ့်ပုံ တင်လို့ရသလို AI ကလည်း ကိုယ်နဲ့တူတဲ့ model ပုံ ဖန်တီးပေးပါတယ်။"],
  ["02", "Wishlist", "ကြိုက်တဲ့ shopping site ရဲ့ product link ကို paste လုပ်ရုံပါပဲ။ ပုံ၊ နာမည်၊ ဈေးနှုန်းကို ကိုယ်တိုင် ဆွဲယူပေးပါတယ်။"],
  ["03", "Fitting Room", "AI က အဲ့ဒီ အဝတ်ကို ကိုယ့်ပုံပေါ်မှာ ဝတ်ပေးပြီး stylist က ဝယ်သင့်မသင့် ပြောပေးပါတယ်။"],
];

export default function Home() {
  return (
    <div className="space-y-24">
      <section className="grid items-center gap-12 pt-4 md:grid-cols-[1.1fr_1fr]">
        <div className="space-y-7">
          <p className="eyebrow">Virtual fitting room</p>
          <h1 className="font-display text-5xl leading-[1.05] font-medium md:text-7xl">
            Imagine it on you.<br />
            <em className="text-accent">Then</em> decide.
          </h1>
          <p className="max-w-md text-[15px] leading-relaxed text-muted">
            တကယ်မဝယ်ခင် ကိုယ့်ခန္ဓာကိုယ်ပေါ်မှာ အရင်ဝတ်ကြည့်ပါ။ Shopping site က အဝတ်တွေကို AI နဲ့ ဝတ်ကြည့်ပြီး ကိုယ်နဲ့ လိုက်မလိုက်၊ ဝယ်သင့်မသင့် ဆုံးဖြတ်ပါ။
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/avatar" className="btn">Get started</Link>
            <Link href="/try-on" className="btn-outline">Fitting room</Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm">
          <div className="aspect-[3/4] bg-sand flex items-end justify-center overflow-hidden">
            <Mannequin profile={DEFAULT_PROFILE} className="h-[92%] w-auto" />
          </div>
          <div className="panel absolute -left-6 bottom-10 w-56 p-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
            <p className="eyebrow">Stylist verdict</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-4xl">86</span>
              <span className="text-xs text-muted">/ 100 fit</span>
            </div>
            <p className="mt-1 text-sm">ဝယ်လို့ရပါပြီ — ခါးပိုင်းကို လှလှလေး ပေါ်စေတယ်။</p>
          </div>
          <div className="panel absolute -right-4 top-8 px-3 py-2 text-[11px] tracking-[0.14em] uppercase">
            Linen midi dress · ₩59,000
          </div>
        </div>
      </section>

      <section className="grid gap-px bg-line md:grid-cols-3 border border-line">
        {steps.map(([n, t, d]) => (
          <div key={n} className="bg-paper p-8 space-y-3">
            <p className="font-display text-3xl text-accent">{n}</p>
            <h3 className="text-[13px] font-medium uppercase tracking-[0.16em]">{t}</h3>
            <p className="text-sm leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
