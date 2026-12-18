"use client";
import { useState } from "react";
import { getSupabase, supabaseEnabled } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  if (!supabaseEnabled) {
    return (
      <div className="panel max-w-md mx-auto p-8 text-sm space-y-2">
        <h1 className="font-display text-3xl">Login</h1>
        <p>Supabase မချိတ်ရသေးလို့ data ကို ဒီ browser ထဲမှာပဲ သိမ်းထားပါတယ်။</p>
        <p className="text-muted">.env.local မှာ NEXT_PUBLIC_SUPABASE_URL နဲ့ NEXT_PUBLIC_SUPABASE_ANON_KEY ထည့်ရင် login ဖွင့်ပါမယ်။</p>
      </div>
    );
  }

  async function send() {
    setError("");
    const { error } = await getSupabase()!.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/avatar` },
    });
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <div className="panel max-w-md mx-auto p-8 space-y-3">
      <h1 className="font-display text-3xl">Login</h1>
      {sent ? (
        <p className="text-sm">{email} ကို login link ပို့ထားပါတယ်။ Email ထဲက link ကို နှိပ်ပါ။</p>
      ) : (
        <>
          <input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn w-full" onClick={send} disabled={!email}>Login link ပို့မယ်</button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </>
      )}
    </div>
  );
}
