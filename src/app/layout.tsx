import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Noto_Sans_Myanmar } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const myanmar = Noto_Sans_Myanmar({ subsets: ["myanmar"], weight: ["400", "500", "600"], variable: "--font-myanmar" });
const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display-serif" });

export const metadata: Metadata = {
  title: "SANGSANG FIT — Try before you buy",
  description: "Shopping site က အဝတ်တွေကို ကိုယ့်ခန္ဓာကိုယ်နဲ့ AI ဖြင့် ဝတ်ကြည့်ပြီးမှ ဝယ်ပါ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="my" className={`${inter.variable} ${myanmar.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 md:px-8">{children}</main>
        <footer className="border-t border-line py-6 text-center text-[11px] tracking-[0.14em] text-muted uppercase">
          Sangsang Fit · Imagine it first, buy it later
        </footer>
      </body>
    </html>
  );
}
