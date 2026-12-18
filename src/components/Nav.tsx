"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase, supabaseEnabled } from "@/lib/supabase";

const links = [
  { href: "/avatar", label: "My Body" },
  { href: "/closet", label: "Wishlist" },
  { href: "/try-on", label: "Fitting Room" },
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
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center px-5 md:px-8">
        <Link href="/" className="font-display text-2xl font-semibold tracking-[0.12em]">
          SANGSANG<span className="text-accent"> FIT</span>
        </Link>
        <div className="ml-10 hidden gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-[13px] tracking-wide transition ${
                path === l.href ? "text-ink underline underline-offset-[22px] decoration-2" : "text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="ml-auto text-[12px] text-muted">
          {supabaseEnabled &&
            (email ? (
              <button onClick={() => getSupabase()!.auth.signOut()} className="hover:text-ink">{email} · Sign out</button>
            ) : (
              <Link href="/login" className="hover:text-ink">Sign in</Link>
            ))}
        </div>
      </nav>
      <div className="flex justify-around border-t border-line md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={`py-3 text-[12px] ${path === l.href ? "text-ink font-medium" : "text-muted"}`}>
            {l.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
