-- Run this once in the Supabase SQL Editor (Dashboard > SQL Editor > New query > Run).
-- Creates the two tables the app needs and locks every row to its owner,
-- so each couple can only ever see their own data.

create table if not exists app_data (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  collection text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists app_data_user_collection_idx on app_data(user_id, collection);

create table if not exists app_settings (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table app_data enable row level security;
alter table app_settings enable row level security;

create policy "app_data: owner can select" on app_data for select using (auth.uid() = user_id);
create policy "app_data: owner can insert" on app_data for insert with check (auth.uid() = user_id);
create policy "app_data: owner can update" on app_data for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "app_data: owner can delete" on app_data for delete using (auth.uid() = user_id);

create policy "app_settings: owner can select" on app_settings for select using (auth.uid() = user_id);
create policy "app_settings: owner can insert" on app_settings for insert with check (auth.uid() = user_id);
create policy "app_settings: owner can update" on app_settings for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "app_settings: owner can delete" on app_settings for delete using (auth.uid() = user_id);
