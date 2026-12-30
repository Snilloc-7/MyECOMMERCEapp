-- Optional development seed data for Snilloc Store (Phase 3)
-- Safe to re-run (uses ON CONFLICT DO NOTHING).
-- Run after 20261230000002_phase3_catalog_inventory.sql.

insert into public.categories (name, slug, description, sort_order, is_active)
values
  ('Audio & Tech', 'audio-tech', 'Headphones, chargers, and everyday tech accessories.', 1, true),
  ('Home & Living', 'home-living', 'Minimalist home goods and desk essentials.', 2, true),
  ('Bags & Carry', 'bags-carry', 'Durable backpacks, totes, and travel organizers.', 3, true),
  ('Lifestyle', 'lifestyle', 'Curated daily essentials built to last.', 4, true)
on conflict (slug) do nothing;

insert into public.products (
  category_id, name, slug, sku, description, price_minor, compare_at_price_minor, stock_qty, low_stock_threshold, is_active, is_featured
)
values
  (
    (select id from public.categories where slug = 'audio-tech'),
    'Wireless Noise-Canceling Headphones',
    'wireless-noise-canceling-headphones',
    'SNL-AUD-001',
    'Over-ear wireless headphones with 30-hour battery life and crisp balanced sound.',
    85000,
    99000,
    18,
    5,
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'audio-tech'),
    '65W GaN Fast Charger',
    '65w-gan-fast-charger',
    'SNL-AUD-002',
    'Compact dual USB-C and USB-A wall charger suitable for laptops and phones.',
    26500,
    null,
    4,
    5,
    true,
    false
  ),
  (
    (select id from public.categories where slug = 'home-living'),
    'Ceramic Desk Mug',
    'ceramic-desk-mug',
    'SNL-HOM-001',
    'Matte stoneware mug holding 350ml, dishwasher and microwave safe.',
    9500,
    null,
    25,
    6,
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'bags-carry'),
    'Everyday Commuter Backpack',
    'everyday-commuter-backpack',
    'SNL-BAG-001',
    'Water-resistant 20L backpack with padded 16-inch laptop compartment.',
    42000,
    48000,
    0,
    4,
    true,
    true
  )
on conflict (slug) do nothing;
