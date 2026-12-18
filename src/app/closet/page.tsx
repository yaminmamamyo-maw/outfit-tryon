"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { addItem, listItems, removeItem, updateItem } from "@/lib/store";
import { formatPrice } from "@/lib/format";
import { CATEGORY_LABELS, guessCategory, type Category, type ClothingItem } from "@/lib/types";

export default function ClosetPage() {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [manual, setManual] = useState<{ title: string; imageUrl: string } | null>(null);
  const [filter, setFilter] = useState<Category | "all">("all");

  useEffect(() => {
    listItems().then(setItems).catch((e) => setError(e.message));
  }, []);

  async function fetchProduct() {
    setLoading(true);
    setError("");
    setManual(null);
    try {
      const res = await fetch("/api/product", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        setManual({ title: data.partial?.title ?? "", imageUrl: "" });
        return;
      }
      const item = await addItem(data);
      setItems((prev) => [item, ...prev]);
      setUrl("");
    } finally {
      setLoading(false);
    }
  }

  async function addManual() {
    if (!manual?.imageUrl) return;
    const title = manual.title || "Untitled item";
    const item = await addItem({ url: url || manual.imageUrl, title, imageUrl: manual.imageUrl, category: guessCategory(title) });
    setItems((prev) => [item, ...prev]);
    setManual(null);
    setUrl("");
    setError("");
  }

  async function changeCategory(id: string, category: Category) {
    await updateItem(id, { category });
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, category } : i)));
  }

  async function remove(id: string) {
    await removeItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  const shown = filter === "all" ? items : items.filter((i) => i.category === filter);

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="eyebrow">Step 2 of 3</p>
        <h1 className="font-display text-4xl md:text-5xl">Wishlist</h1>
        <p className="text-sm text-muted">ဝယ်ဖို့ စဉ်းစားနေတဲ့ product link ကို ထည့်ပါ။ Zara, Uniqlo, Musinsa, H&amp;M စတဲ့ site အများစုမှာ ရပါတယ်။</p>
      </header>

      <div className="space-y-3">
        <div className="flex">
          <input
            className="input border-r-0"
            placeholder="Paste a product link — https://…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && url && fetchProduct()}
          />
          <button className="btn shrink-0" onClick={fetchProduct} disabled={!url || loading}>
            {loading ? "Adding…" : "Add item"}
          </button>
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        {manual && (
          <div className="panel grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto]">
            <p className="sm:col-span-3 text-sm text-muted">
              Product ပုံပေါ်မှာ right-click နှိပ်ပြီး &ldquo;Copy image address&rdquo; ကို ယူပြီး ထည့်ပါ။
            </p>
            <input className="input" placeholder="Item name" value={manual.title} onChange={(e) => setManual({ ...manual, title: e.target.value })} />
            <input className="input" placeholder="Image URL" value={manual.imageUrl} onChange={(e) => setManual({ ...manual, imageUrl: e.target.value })} />
            <button className="btn" onClick={addManual} disabled={!manual.imageUrl}>Add</button>
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="flex gap-6 border-b border-line text-[13px]">
          {(["all", ...Object.keys(CATEGORY_LABELS)] as (Category | "all")[]).map((c) => (
            <button key={c} onClick={() => setFilter(c)} className={`-mb-px pb-3 ${filter === c ? "border-b-2 border-ink" : "text-muted hover:text-ink"}`}>
              {c === "all" ? `All (${items.length})` : CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="border border-dashed border-line py-20 text-center">
          <p className="font-display text-2xl">Your wishlist is empty</p>
          <p className="mt-2 text-sm text-muted">အပေါ်မှာ product link တစ်ခု ထည့်ကြည့်ပါ</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {shown.map((i) => (
            <article key={i.id} className="group">
              <div className="relative aspect-[3/4] overflow-hidden bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.imageUrl} alt={i.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                <button
                  onClick={() => remove(i.id)}
                  className="absolute right-2 top-2 bg-white/90 px-2 py-1 text-[11px] opacity-0 transition group-hover:opacity-100"
                >
                  Remove
                </button>
                <Link
                  href={`/try-on?item=${i.id}`}
                  className="absolute inset-x-0 bottom-0 bg-ink py-3 text-center text-[12px] font-medium uppercase tracking-[0.14em] text-white opacity-0 transition group-hover:opacity-100 max-md:opacity-100"
                >
                  Try it on
                </Link>
              </div>
              <div className="mt-3 space-y-1">
                {i.brand && <p className="eyebrow">{i.brand}</p>}
                <a href={i.url} target="_blank" rel="noreferrer" className="block text-sm line-clamp-2 hover:underline">{i.title}</a>
                {i.price && <p className="text-sm font-medium">{formatPrice(i.price, i.currency)}</p>}
                <select
                  value={i.category}
                  onChange={(e) => changeCategory(i.id, e.target.value as Category)}
                  className="mt-1 bg-transparent text-xs text-muted outline-none"
                >
                  {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                    <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
