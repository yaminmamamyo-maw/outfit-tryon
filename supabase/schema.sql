-- Run in Supabase SQL editor. Each user only sees their own rows (Row Level Security).
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  url text not null,
  title text not null,
  image_url text not null,
  price text,
  currency text,
  brand text,
  category text not null default 'other',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.clothing_items enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own items" on public.clothing_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
