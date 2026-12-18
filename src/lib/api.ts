"use client";

const CODES: Record<string, string> = {
  NO_KEY: "FASHN_API_KEY ကို server မှာ မထည့်ရသေးပါ",
  NO_AVATAR: "My Body မှာ ကိုယ့်ပုံ ဒါမှမဟုတ် AI avatar အရင်လုပ်ပါ",
};

/** POST JSON and return the parsed body, with readable errors even when the server returns HTML (e.g. a timeout page). */
export async function postJson<T>(url: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("Server ကို ဆက်သွယ်မရပါ။ Internet ကို စစ်ပါ");
  }
  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(text);
  } catch {
    if (res.status === 504 || res.status === 408) throw new Error("Server အချိန်ကုန်သွားပါတယ် (timeout)။ ထပ်စမ်းကြည့်ပါ");
    if (res.status === 413) throw new Error("ပုံ အရမ်းကြီးနေပါတယ်");
    throw new Error(`Server error ${res.status}`);
  }
  if (!res.ok) {
    const code = String(data.error ?? `HTTP ${res.status}`);
    throw new Error(CODES[code] ?? code);
  }
  return data as T;
}
