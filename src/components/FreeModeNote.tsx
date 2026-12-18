"use client";
import { useState, useSyncExternalStore } from "react";
import { getHfToken, setHfToken, subscribeHfToken } from "@/lib/free-ai";

/** Explains free mode limits and lets the visitor add their own (free) Hugging Face token for more daily quota. */
export default function FreeModeNote() {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState("");
  const saved = useSyncExternalStore(subscribeHfToken, () => getHfToken() !== "", () => false);

  return (
    <div className="border border-line bg-white p-4 text-xs leading-relaxed text-muted space-y-2">
      <p>
        <span className="font-medium text-ink">Free mode</span> · Hugging Face ရဲ့ အခမဲ့ AI ကို သုံးထားလို့ ပိုက်ဆံ မကုန်ပါ။
        ဒါပေမယ့် တစ်ရက်ကို avatar/try-on အကြိမ်အနည်းငယ်ပဲ ရပါတယ်{saved ? " (သင့် token နဲ့ quota ပိုရထားပါတယ်)" : ""}။
      </p>
      {!open ? (
        <button className="btn-link" onClick={() => setOpen(true)}>
          {saved ? "Hugging Face token ပြောင်းမယ်" : "ပိုသုံးချင်ရင် free Hugging Face token ထည့်ပါ"}
        </button>
      ) : (
        <div className="space-y-2">
          <p>
            huggingface.co မှာ အခမဲ့ account ဖွင့်ပြီး Settings → Access Tokens မှာ <b>Read</b> token တစ်ခု ဖန်တီးပါ။
            Token ကို ဒီ browser ထဲမှာပဲ သိမ်းပြီး Hugging Face ကိုပဲ ပို့ပါတယ်။
          </p>
          <div className="flex">
            <input className="input h-9 border-r-0" type="password" placeholder="hf_…" value={token} onChange={(e) => setToken(e.target.value)} />
            <button
              className="btn h-9 px-4"
              onClick={() => {
                setHfToken(token);
                setToken("");
                setOpen(false);
              }}
            >
              Save
            </button>
          </div>
          {saved && (
            <button className="btn-link" onClick={() => { setHfToken(""); setOpen(false); }}>
              Token ဖျက်မယ်
            </button>
          )}
        </div>
      )}
    </div>
  );
}
