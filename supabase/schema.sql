-- =====================================================================
--  Twisoom - database, security and storage setup
--  Run this ONCE in Supabase: SQL Editor -> New query -> paste -> Run
-- =====================================================================

-- ---------- Categories (the admin can add more in the dashboard) -----
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique check (char_length(btrim(name)) between 1 and 60),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

insert into public.categories (name, sort_order) values
  ('Roses', 1), ('Sunflowers', 2), ('Graduation', 3), ('Birthday', 4),
  ('Anniversary', 5), ('Baby''s Breath', 6), ('Custom Bouquets', 7)
on conflict (name) do nothing;

-- ---------- Bouquets --------------------------------------------------
create table if not exists public.bouquets (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(btrim(name)) between 1 and 120),
  price         numeric(10,2) not null check (price >= 0 and price <= 100000),
  category      text not null references public.categories(name)
                  on update cascade on delete restrict,
  description   text not null default '' check (char_length(description) <= 2000),
  image_url     text,
  image_path    text,
  availability  text not null default 'available'
                  check (availability in ('available', 'sold_out')),
  featured      boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists bouquets_category_idx     on public.bouquets (category);
create index if not exists bouquets_availability_idx on public.bouquets (availability);
create index if not exists bouquets_created_idx      on public.bouquets (created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists bouquets_set_updated_at on public.bouquets;
create trigger bouquets_set_updated_at
  before update on public.bouquets
  for each row execute function public.set_updated_at();

-- ---------- Admin accounts -------------------------------------------
-- Only users listed here can manage the shop. Add them with SQL (see README).
create table if not exists public.admin_users (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Row Level Security ---------------------------------------
alter table public.categories  enable row level security;
alter table public.bouquets    enable row level security;
alter table public.admin_users enable row level security;

-- Public visitors can READ the catalogue
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "Public can read bouquets" on public.bouquets;
create policy "Public can read bouquets" on public.bouquets
  for select to anon, authenticated using (true);

-- Only admins can change anything
drop policy if exists "Admins insert categories" on public.categories;
create policy "Admins insert categories" on public.categories
  for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins update categories" on public.categories;
create policy "Admins update categories" on public.categories
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins delete categories" on public.categories;
create policy "Admins delete categories" on public.categories
  for delete to authenticated using (public.is_admin());

drop policy if exists "Admins insert bouquets" on public.bouquets;
create policy "Admins insert bouquets" on public.bouquets
  for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins update bouquets" on public.bouquets;
create policy "Admins update bouquets" on public.bouquets
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins delete bouquets" on public.bouquets;
create policy "Admins delete bouquets" on public.bouquets
  for delete to authenticated using (public.is_admin());

-- A logged-in user may only see their own row in admin_users (no insert/update/delete from the app)
drop policy if exists "Users read own admin row" on public.admin_users;
create policy "Users read own admin row" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- ---------- Storage bucket for photographs ---------------------------
-- Photos are public to VIEW (the shop needs to show them) but only admins can upload/replace/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bouquet-images', 'bouquet-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Admins upload bouquet images" on storage.objects;
create policy "Admins upload bouquet images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'bouquet-images' and public.is_admin());

drop policy if exists "Admins update bouquet images" on storage.objects;
create policy "Admins update bouquet images" on storage.objects
  for update to authenticated
  using (bucket_id = 'bouquet-images' and public.is_admin());

drop policy if exists "Admins delete bouquet images" on storage.objects;
create policy "Admins delete bouquet images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'bouquet-images' and public.is_admin());

drop policy if exists "Admins list bouquet images" on storage.objects;
create policy "Admins list bouquet images" on storage.objects
  for select to authenticated
  using (bucket_id = 'bouquet-images' and public.is_admin());
