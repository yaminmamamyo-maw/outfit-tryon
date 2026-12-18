export default function SetupNotice({ service }: { service: "tryOn" | "stylist" }) {
  const info = {
    tryOn: {
      title: "AI try-on ကို မဖွင့်ရသေးပါ",
      body: "လူပုံအစစ်နဲ့ ဝတ်ကြည့်ဖို့ FASHN API key လိုပါတယ်။ fashn.ai မှာ account ဖွင့်ပြီး key ကို .env.local ထဲ ထည့်ပြီး server ကို restart လုပ်ပါ။",
      env: "FASHN_API_KEY=fa-...",
    },
    stylist: {
      title: "AI stylist ကို မဖွင့်ရသေးပါ",
      body: "Claude ရဲ့ အကြံ ရဖို့ Anthropic API key ကို .env.local ထဲ ထည့်ပါ။ အခု ပြနေတာက နမူနာအကြံ ဖြစ်ပါတယ်။",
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
