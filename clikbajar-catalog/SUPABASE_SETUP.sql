-- ============================================
-- ClikBajar Catalog — Supabase Database Setup
-- Paste this in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  color text,
  color_hex text,
  size_w numeric,
  size_h numeric,
  size_gusset numeric,
  available boolean default true,
  image_url text,
  created_at timestamp with time zone default now()
);

create table if not exists product_materials (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  part text not null,
  value text not null,
  sort_order integer default 0
);

alter table products enable row level security;
alter table product_materials enable row level security;

create policy "Public read products" on products for select using (true);
create policy "Public read materials" on product_materials for select using (true);

create policy "Auth insert products" on products for insert with check (auth.role() = 'authenticated');
create policy "Auth update products" on products for update using (auth.role() = 'authenticated');
create policy "Auth delete products" on products for delete using (auth.role() = 'authenticated');

create policy "Auth insert materials" on product_materials for insert with check (auth.role() = 'authenticated');
create policy "Auth update materials" on product_materials for update using (auth.role() = 'authenticated');
create policy "Auth delete materials" on product_materials for delete using (auth.role() = 'authenticated');

-- ============================================
-- After running the above, also do this manually in the dashboard:
--
-- 1. Storage bucket:
--    Storage -> New Bucket -> name: product-images -> Public bucket: ON
--
-- 2. Admin user:
--    Authentication -> Users -> Add User -> enter your email + password
--    (this is the login you'll use at /admin/login)
-- ============================================
