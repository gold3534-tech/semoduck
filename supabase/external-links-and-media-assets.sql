create extension if not exists pgcrypto;

create table if not exists public.external_links (
  id uuid primary key default uuid_generate_v4(),
  short_code text not null unique,
  original_url text not null,
  url_hash text not null unique,
  created_at timestamptz not null default now(),
  last_visited_at timestamptz,
  visit_count bigint not null default 0
);

alter table public.product_offers
  add column if not exists external_link_id uuid references public.external_links(id) on delete set null;

create index if not exists idx_product_offers_external_link_id
  on public.product_offers(external_link_id);

insert into public.external_links (short_code, original_url, url_hash)
select substring(encode(digest(url, 'sha256'), 'hex') from 1 for 16), url, encode(digest(url, 'sha256'), 'hex')
from public.product_offers
where url is not null and url <> ''
on conflict (url_hash) do nothing;

update public.product_offers offers
set external_link_id = links.id
from public.external_links links
where offers.external_link_id is null and links.url_hash = encode(digest(offers.url, 'sha256'), 'hex');

create table if not exists public.media_assets (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references public.profiles(id) on delete set null,
  bucket text not null,
  object_path text not null,
  public_url text not null,
  original_name text,
  mime_type text not null,
  byte_size bigint not null check (byte_size >= 0),
  width integer,
  height integer,
  linked_type text check (linked_type in ('post', 'market_item', 'product', 'gallery')),
  linked_id uuid,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (bucket, object_path)
);

alter table public.posts
  add column if not exists image_asset_id uuid references public.media_assets(id) on delete set null;

alter table public.market_items
  add column if not exists image_asset_id uuid references public.media_assets(id) on delete set null;

create index if not exists idx_media_assets_owner_created_at
  on public.media_assets(owner_id, created_at desc)
  where deleted_at is null;

create index if not exists idx_media_assets_linked_entity
  on public.media_assets(linked_type, linked_id)
  where linked_type is not null and deleted_at is null;

alter table public.external_links enable row level security;
alter table public.media_assets enable row level security;

drop policy if exists "public external links read" on public.external_links;
create policy "public external links read"
  on public.external_links for select using (true);

drop policy if exists "owners read media assets" on public.media_assets;
create policy "owners read media assets"
  on public.media_assets for select using (auth.uid() = owner_id);

drop policy if exists "owners create media assets" on public.media_assets;
create policy "owners create media assets"
  on public.media_assets for insert with check (auth.uid() = owner_id);

drop policy if exists "owners update media assets" on public.media_assets;
create policy "owners update media assets"
  on public.media_assets for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

notify pgrst, 'reload schema';
