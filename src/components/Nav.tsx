"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase, supabaseEnabled } from "@/lib/supabase";

const links = [
  { href: "/avatar", label: "① Avatar" },
  { href: "/closet", label: "② ဝယ်ချင်တဲ့ အကျီ" },
  { href: "/try-on", label: "③ ဝတ်ကြည့်" },
];

export default function Nav() {
  const path = usePathname();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data } = sb.auth.onAuthStateChange((_e, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <header className="border-b border-black/10 bg-white/80 backdrop-blur sticky top-0 z-10">
      <nav className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-3 text-sm">
        <Link href="/" className="mr-4 font-bold text-lg text-rose-600">상상 Fit</Link>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-full px-3 py-1.5 ${path === l.href ? "bg-rose-600 text-white" : "hover:bg-rose-50"}`}
          >
            {l.label}
          </Link>
        ))}
        <span className="ml-auto text-xs text-black/50">
          {supabaseEnabled ? (
            email ? (
              <button onClick={() => getSupabase()!.auth.signOut()} className="underline">
                {email} · ထွက်
              </button>
            ) : (
              <Link href="/login" className="underline">Login</Link>
            )
          ) : (
            "ဒီ browser ထဲမှာပဲ သိမ်းထားပါတယ်"
          )}
        </span>
      </nav>
    </header>
  );
}
