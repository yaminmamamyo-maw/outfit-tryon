export default function SetupNotice({ service }: { service: "tryOn" | "stylist" }) {
  const info = {
    tryOn: {
      title: "AI try-on ကို မဖွင့်ရသေးပါ",
      body: "AI avatar နဲ့ try-on အတွက် FASHN API key လိုပါတယ်။ fashn.ai မှာ key ယူပြီး Vercel project ရဲ့ Settings → Environment Variables မှာ ထည့်ပါ (Production နဲ့ Preview နှစ်ခုလုံး ရွေးပါ)။ ပြီးရင် Redeploy လုပ်ပါ။ Local မှာဆိုရင် .env.local ထဲ ထည့်ပါ။",
      env: "FASHN_API_KEY=fa-...",
    },
    stylist: {
      title: "AI stylist ကို မဖွင့်ရသေးပါ",
      body: "Claude ရဲ့ အကြံ ရဖို့ Anthropic API key ကို Vercel ရဲ့ Environment Variables (local မှာဆို .env.local) ထဲ ထည့်ပြီး Redeploy လုပ်ပါ။ အခု ပြနေတာက နမူနာအကြံ ဖြစ်ပါတယ်။",
      env: "ANTHROPIC_API_KEY=sk-ant-...",
    },
  }[service];
  return (
    <div className="border border-dashed border-accent/50 bg-sand/50 p-4 text-sm">
      <p className="font-medium">{info.title}</p>
      <p className="mt-1 text-muted leading-relaxed">{info.body}</p>
      <code className="mt-2 inline-block bg-white px-2 py-1 text-[12px]">{info.env}</code>
    </div>
  );
}
