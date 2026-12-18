import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "상상 Fit · Outfit try-on",
  description: "Shopping site က အကျီတွေကို ကိုယ့် avatar မှာ ဝတ်ကြည့်ပြီး ဝယ်သင့်မသင့် ဆုံးဖြတ်ပါ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="my" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-rose-50/40 text-neutral-900">
        <Nav />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
