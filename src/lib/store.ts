"use client";
/**
 * Data layer. Uses Supabase when configured and the user is signed in,
 * otherwise falls back to localStorage so the app works with zero setup.
 */
import { getSupabase } from "./supabase";
import { DEFAULT_PROFILE, type BodyProfile, type ClothingItem } from "./types";

const PROFILE_KEY = "ot.profile";
const ITEMS_KEY = "ot.items";

async function currentUserId(): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user?.id ?? null;
}

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export async function loadProfile(): Promise<BodyProfile | null> {
  const uid = await currentUserId();
  if (uid) {
    const { data } = await getSupabase()!
      .from("profiles")
      .select("data")
      .eq("id", uid)
      .maybeSingle();
    if (data?.data) return { ...DEFAULT_PROFILE, ...(data.data as BodyProfile) };
    return null;
  }
  return readLocal<BodyProfile | null>(PROFILE_KEY, null);
}

export async function saveProfile(profile: BodyProfile): Promise<void> {
  const uid = await currentUserId();
  if (uid) {
    const { error } = await getSupabase()!
      .from("profiles")
      .upsert({ id: uid, data: profile, updated_at: new Date().toISOString() });
    if (error) throw error;
    return;
  }
  writeLocal(PROFILE_KEY, profile);
}

export async function listItems(): Promise<ClothingItem[]> {
  const uid = await currentUserId();
  if (uid) {
    const { data, error } = await getSupabase()!
      .from("clothing_items")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r) => ({
      id: r.id,
      url: r.url,
      title: r.title,
      imageUrl: r.image_url,
      price: r.price ?? undefined,
      currency: r.currency ?? undefined,
      brand: r.brand ?? undefined,
      category: r.category,
      createdAt: r.created_at,
    }));
  }
  return readLocal<ClothingItem[]>(ITEMS_KEY, []);
}

export async function addItem(item: Omit<ClothingItem, "id" | "createdAt">): Promise<ClothingItem> {
  const uid = await currentUserId();
  if (uid) {
    const { data, error } = await getSupabase()!
      .from("clothing_items")
      .insert({
        user_id: uid,
        url: item.url,
        title: item.title,
        image_url: item.imageUrl,
        price: item.price,
        currency: item.currency,
        brand: item.brand,
        category: item.category,
      })
      .select("*")
      .single();
    if (error) throw error;
    return { ...item, id: data.id, createdAt: data.created_at };
  }
  const full: ClothingItem = { ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  writeLocal(ITEMS_KEY, [full, ...readLocal<ClothingItem[]>(ITEMS_KEY, [])]);
  return full;
}

export async function updateItem(id: string, patch: Partial<ClothingItem>): Promise<void> {
  const uid = await currentUserId();
  if (uid) {
    const row: Record<string, unknown> = {};
    if (patch.category) row.category = patch.category;
    if (patch.title) row.title = patch.title;
    const { error } = await getSupabase()!.from("clothing_items").update(row).eq("id", id);
    if (error) throw error;
    return;
  }
  writeLocal(
    ITEMS_KEY,
    readLocal<ClothingItem[]>(ITEMS_KEY, []).map((i) => (i.id === id ? { ...i, ...patch } : i)),
  );
}

export async function removeItem(id: string): Promise<void> {
  const uid = await currentUserId();
  if (uid) {
    const { error } = await getSupabase()!.from("clothing_items").delete().eq("id", id);
    if (error) throw error;
    return;
  }
  writeLocal(ITEMS_KEY, readLocal<ClothingItem[]>(ITEMS_KEY, []).filter((i) => i.id !== id));
}
