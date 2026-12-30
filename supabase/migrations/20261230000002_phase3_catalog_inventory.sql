-- Snilloc Store — Phase 3 Migration
-- Creates: categories, products, product_images, inventory_logs,
--          atomic adjust_product_stock() RPC, and strict RLS policies.
--
-- Prerequisites: Phase 2 migration (set_updated_at(), is_admin(), profiles, product-images bucket).
-- Run in Supabase Dashboard -> SQL Editor (project: hhlgqbnyxygbegznywxr).

-- 1. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_categories_active_sort
  on public.categories (is_active, sort_order, name);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- 2. Standalone Products (prices stored in integer pesewas: 1 GHS = 100 pesewas)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  sku text not null unique check (char_length(trim(sku)) >= 2),
  description text not null default '',
  price_minor integer not null check (price_minor >= 0),
  compare_at_price_minor integer check (compare_at_price_minor is null or compare_at_price_minor >= 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_products_category_active
  on public.products (category_id, is_active);

create index if not exists idx_products_active_featured
  on public.products (is_active, is_featured, created_at desc);

create index if not exists idx_products_stock
  on public.products (stock_qty, low_stock_threshold);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 3. Product Images (metadata referencing files in Storage bucket 'product-images')
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_product_images_product_sort
  on public.product_images (product_id, is_primary desc, sort_order asc);

-- 4. Inventory Logs (append-only audit trail for stock movements)
create table if not exists public.inventory_logs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  adjusted_by uuid references public.profiles (id) on delete set null,
  delta integer not null check (delta <> 0),
  previous_qty integer not null check (previous_qty >= 0),
  new_qty integer not null check (new_qty >= 0),
  reason text not null default 'manual_adjustment'
    check (reason in ('restock', 'manual_adjustment', 'damaged', 'correction', 'return', 'order_sale')),
  note text not null default '',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_inventory_logs_product_created
  on public.inventory_logs (product_id, created_at desc);

create index if not exists idx_inventory_logs_created
  on public.inventory_logs (created_at desc);

-- 5. Atomic admin stock adjustment RPC (prevents race conditions & enforces audit logging)
create or replace function public.adjust_product_stock(
  p_product_id uuid,
  p_delta integer,
  p_reason text default 'manual_adjustment',
  p_note text default ''
)
returns public.products
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product public.products;
  v_new_qty integer;
begin
  if not public.is_admin() then
    raise exception 'Only administrators can adjust inventory stock.';
  end if;

  if p_delta is null or p_delta = 0 then
    raise exception 'Stock adjustment delta must be a non-zero integer.';
  end if;

  select *
  into v_product
  from public.products
  where id = p_product_id
  for update;

  if not found then
    raise exception 'Product not found.';
  end if;

  v_new_qty := v_product.stock_qty + p_delta;

  if v_new_qty < 0 then
    raise exception 'Stock cannot go below zero (current: %, delta: %).', v_product.stock_qty, p_delta;
  end if;

  update public.products
  set stock_qty = v_new_qty
  where id = p_product_id
  returning * into v_product;

  insert into public.inventory_logs (
    product_id,
    adjusted_by,
    delta,
    previous_qty,
    new_qty,
    reason,
    note
  )
  values (
    p_product_id,
    auth.uid(),
    p_delta,
    v_new_qty - p_delta,
    v_new_qty,
    coalesce(nullif(trim(p_reason), ''), 'manual_adjustment'),
    coalesce(trim(p_note), '')
  );

  return v_product;
end;
$$;

revoke all on function public.adjust_product_stock(uuid, integer, text, text) from public;
grant execute on function public.adjust_product_stock(uuid, integer, text, text) to authenticated, service_role;

-- 6. Enable Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.inventory_logs enable row level security;

-- Categories policies
drop policy if exists "Public can view active categories" on public.categories;
create policy "Public can view active categories"
  on public.categories for select
  to public
  using (is_active = true);

drop policy if exists "Admins can view all categories" on public.categories;
create policy "Admins can view all categories"
  on public.categories for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories for delete
  to authenticated
  using (public.is_admin());

-- Products policies
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products for select
  to public
  using (is_active = true);

drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products"
  on public.products for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- Product images policies
drop policy if exists "Public can view images of active products" on public.product_images;
create policy "Public can view images of active products"
  on public.product_images for select
  to public
  using (
    exists (
      select 1
      from public.products
      where products.id = product_images.product_id
        and products.is_active = true
    )
  );

drop policy if exists "Admins can view all product images" on public.product_images;
create policy "Admins can view all product images"
  on public.product_images for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert product images" on public.product_images;
create policy "Admins can insert product images"
  on public.product_images for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update product images" on public.product_images;
create policy "Admins can update product images"
  on public.product_images for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete product images" on public.product_images;
create policy "Admins can delete product images"
  on public.product_images for delete
  to authenticated
  using (public.is_admin());

-- Inventory logs policies (admin-only, append-only)
drop policy if exists "Admins can view inventory logs" on public.inventory_logs;
create policy "Admins can view inventory logs"
  on public.inventory_logs for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert inventory logs" on public.inventory_logs;
create policy "Admins can insert inventory logs"
  on public.inventory_logs for insert
  to authenticated
  with check (public.is_admin());

-- Refresh PostgREST schema cache
notify pgrst, 'reload schema';
