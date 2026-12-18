import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="text-center space-y-4 pt-6">
        <p className="text-sm font-medium text-rose-600">상상배달 ပုံစံ — တကယ်မဝယ်ခင် &ldquo;စိတ်ကူးနဲ့ ဝယ်ကြည့်&rdquo;</p>
        <h1 className="text-3xl md:text-4xl font-bold leading-snug">
          ဒီအကျီ ကိုယ်နဲ့ လိုက်လား?<br />ဝယ်ခင် avatar ပေါ်မှာ အရင်ဝတ်ကြည့်ပါ
        </h1>
        <p className="text-black/60 max-w-xl mx-auto">
          ကိုယ့်ခန္ဓာကိုယ်အတိုင်း avatar ဖန်တီးပါ၊ shopping site link ထည့်ပါ၊ ဝတ်ကြည့်ပါ — AI stylist က ဝယ်သင့်မသင့် ပြောပေးပါမယ်။
        </p>
        <Link href="/avatar" className="btn">စတင်မယ် →</Link>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["① Avatar ဖန်တီး", "အရပ်၊ ကိုယ်အလေးချိန်၊ ခန္ဓာကိုယ်ပုံစံ၊ အသားအရောင် ထည့်ပါ"],
          ["② အကျီ link ထည့်", "Zara, Uniqlo, Musinsa စတဲ့ site တွေက product link ကို paste လုပ်ပါ"],
          ["③ ဝတ်ကြည့် + AI အကြံ", "Avatar မှာ ဝတ်ကြည့်ပြီး ဝယ် / စဉ်းစား / မဝယ်နဲ့ ဆိုတဲ့ အကြံ ရပါမယ်"],
        ].map(([t, d]) => (
          <div key={t} className="card">
            <h3 className="font-semibold mb-1">{t}</h3>
            <p className="text-sm text-black/60">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
