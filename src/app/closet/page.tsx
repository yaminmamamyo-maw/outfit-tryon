"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { addItem, listItems, removeItem, updateItem } from "@/lib/store";
import { CATEGORY_LABELS, guessCategory, type Category, type ClothingItem } from "@/lib/types";

export default function ClosetPage() {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [manual, setManual] = useState<{ title: string; imageUrl: string } | null>(null);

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
    const title = manual.title || "My item";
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

  return (
    <div className="space-y-6">
      <div className="card space-y-3">
        <h1 className="text-xl font-bold">ဝယ်ချင်တဲ့ အကျီ link ထည့်ပါ</h1>
        <p className="text-sm text-black/60">Shopping site ရဲ့ product page link ကို paste လုပ်ပါ။ ပုံ၊ နာမည်၊ ဈေးနှုန်းကို အလိုအလျောက် ယူပေးပါမယ်။</p>
        <div className="flex gap-2">
          <input
            className="input"
            placeholder="https://www.example-shop.com/product/123"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && url && fetchProduct()}
          />
          <button className="btn shrink-0" onClick={fetchProduct} disabled={!url || loading}>
            {loading ? "ယူနေတယ်…" : "ထည့်မယ်"}
          </button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {manual && (
          <div className="rounded-xl bg-amber-50 p-3 space-y-2 text-sm">
            <p>ပုံကို ကိုယ်တိုင်ထည့်ပါ (product ပုံပေါ် right-click → &quot;Copy image address&quot;)</p>
            <input className="input" placeholder="အကျီနာမည်" value={manual.title} onChange={(e) => setManual({ ...manual, title: e.target.value })} />
            <input className="input" placeholder="https://…/image.jpg" value={manual.imageUrl} onChange={(e) => setManual({ ...manual, imageUrl: e.target.value })} />
            <button className="btn" onClick={addManual} disabled={!manual.imageUrl}>ထည့်မယ်</button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-center text-sm text-black/50">အကျီ မထည့်ရသေးပါ</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {items.map((i) => (
            <div key={i.id} className="card p-3 space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.imageUrl} alt={i.title} className="aspect-[3/4] w-full rounded-lg object-cover bg-neutral-100" />
              <p className="text-sm font-medium line-clamp-2">{i.title}</p>
              <p className="text-xs text-black/50">
                {i.brand} {i.price && `· ${i.price} ${i.currency ?? ""}`}
              </p>
              <select className="input" value={i.category} onChange={(e) => changeCategory(i.id, e.target.value as Category)}>
                {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <Link href={`/try-on?item=${i.id}`} className="btn flex-1">ဝတ်ကြည့်မယ်</Link>
                <button className="btn-ghost" onClick={() => remove(i.id)}>ဖျက်</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
