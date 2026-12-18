# SANGSANG FIT — Outfit try-on MVP

Shopping site က အကျီတွေကို ကိုယ့်ခန္ဓာကိုယ်အတိုင်း ဖန်တီးထားတဲ့ avatar ပေါ်မှာ ဝတ်ကြည့်ပြီး
"ကိုယ်နဲ့ လိုက်လား / ဝယ်သင့်လား" ကို AI stylist က ပြောပေးတဲ့ website (상상배달 concept)။

## Run လုပ်နည်း

```bash
npm install
cp .env.example .env.local   # key တွေ ထည့်ချင်ရင် (မထည့်လည်း run လို့ရ)
npm run dev                  # http://localhost:3000
```

Key မထည့်ဘဲ run ရင်: data ကို browser localStorage ထဲ သိမ်း၊ AI stylist က နမူနာအကြံ (rule-based) ပြပြီး
AI avatar နဲ့ try-on က **Free mode** (Hugging Face ရဲ့ အခမဲ့ Spaces ကို browser ကနေ တိုက်ရိုက်ခေါ်) နဲ့ အလုပ်လုပ်ပါတယ်။

### Free mode (key မလို၊ ပိုက်ဆံမကုန်)
| အလုပ် | Hugging Face Space |
|---|---|
| AI avatar | `black-forest-labs/FLUX.1-schnell` |
| Try-on (tops/outerwear) | `yisol/IDM-VTON` |
| Try-on (bottoms/dresses) | `levihsu/OOTDiffusion` |

- Visitor တစ်ယောက်ချင်းစီရဲ့ Hugging Face free GPU quota ကို သုံးပါတယ် (login မဝင်ရင် တစ်ရက် ~၂ မိနစ်၊ free account token နဲ့ ~၅ မိနစ်)။ Try-on ၁ ကြိမ် ≈ ၂၀–၆၀ စက္ကန့်။
- Quota ကုန်ရင် app က ပြောပြပါတယ်။ My Body / Fitting Room မှာ ကိုယ်ပိုင် Hugging Face token ထည့်ပြီး quota တိုးလို့ရပါတယ် (browser ထဲမှာပဲ သိမ်း)။
- Public Spaces ဖြစ်လို့ တခါတလေ queue ရှည်တာ၊ ပိတ်ထားတာ ဖြစ်နိုင်ပါတယ်။
- `FASHN_API_KEY` ထည့်ရင် FASHN (paid, ပိုမြန်၊ ပိုတည်ငြိမ်) ကို အလိုအလျောက် ပြောင်းသုံးပါတယ်။

## Features (scope 1–6)

| # | Feature | ဘယ်မှာလဲ | Key |
|---|---------|----------|-----|
| 1 | Body avatar — အရပ်/ကိုယ်အလေးချိန်/body shape/အသားအရောင်အလိုက် AI က လူပုံအစစ် model ဖန်တီး (FASHN `model-create`) ဒါမှမဟုတ် ကိုယ့်ပုံ တင် | `/api/avatar`, `/avatar` | `FASHN_API_KEY` |
| 2 | Virtual try-on — avatar/ကိုယ့်ပုံပေါ်မှာ product ကို AI နဲ့ ဝတ်ပေး (FASHN `tryon-max`) | `/api/tryon`, `/try-on` | `FASHN_API_KEY` |
| 4 | Shopping link ထည့်ရင် ပုံ/နာမည်/ဈေး ဆွဲယူ (Open Graph + JSON-LD) | `/api/product`, `/closet` | – |
| 5 | Claude AI stylist — လိုက်ဖက်မှု score, ဝယ်/စဉ်းစား/မဝယ်နဲ့, အကြောင်းရင်း, တွဲဝတ်နည်း (မြန်မာလို) | `/api/advice` | `ANTHROPIC_API_KEY` |
| 6 | Next.js + Supabase (magic-link login, RLS tables) | `src/lib/store.ts`, `supabase/schema.sql`, `/login` | `NEXT_PUBLIC_SUPABASE_*` |

Feature 3 (ကိုယ့်အကျီကို camera နဲ့ ရိုက်တာ) က နောက် version အတွက် ချန်ထားပါတယ်။

## လိုအပ်တဲ့ accounts / keys

- **Anthropic (Claude)** — platform.claude.com မှာ API key ယူပြီး `ANTHROPIC_API_KEY` ထည့်ပါ။ Model: `claude-opus-5-5`, refusal fallback ဖွင့်ထားတယ်။
- **FASHN** — fashn.ai Developer API key → `FASHN_API_KEY`။ AI avatar ၁ ပုံ ≈ 1 credit၊ try-on ၁ ကြိမ် ≈ 1 credit (`tryon-max`, balanced)။
- **Supabase** — project အသစ်ဖွင့်ပြီး `supabase/schema.sql` ကို SQL editor မှာ run၊ URL + anon key ကို `.env.local` ထည့်ပါ။ Auth > URL configuration မှာ site URL ထည့်ပါ။
- **Hosting** — Vercel မှာ deploy လုပ်ရင် အလွယ်ဆုံး (env vars ကို Vercel project settings ထဲ ထည့်)။

## သိထားရမယ့် ကန့်သတ်ချက်

- Shopping site အချို့ (bot ပိတ်ထားတာ၊ JavaScript နဲ့ပဲ render လုပ်တာ) က link ကနေ ပုံ မရနိုင်ပါ — ဒီအခါ ပုံ link ကို ကိုယ်တိုင် ထည့်လို့ရအောင် လုပ်ထားပါတယ်။ Production မှာ affiliate/product API သုံးသင့်ပါတယ်။
- Try-on ရလဒ်တွေ (Looks) ကို browser ထဲမှာပဲ နောက်ဆုံး ၈ ခု သိမ်းပါတယ်။
- Testing: `FASHN_BASE_URL` ကို mock server ဆီ ညွှန်ပြီး key မသုံးဘဲ flow ကို စမ်းလို့ရပါတယ်။
- Supabase ချိတ်ထားရင် ကိုယ်လုံးပုံကို profile JSON ထဲ data URL နဲ့ သိမ်းပါတယ်။ Production မှာ Supabase Storage (private bucket) ကို ပြောင်းသုံးသင့်ပါတယ်။
