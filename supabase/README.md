# Supabase Setup Guide (Snilloc Store)

## 1. Run Phase 2 Database Migration

1. Open your Supabase project dashboard.
2. Go to **SQL Editor** → **New query**.
3. Paste the contents of [`supabase/migrations/20261230000001_phase2_profiles_addresses_auth.sql`](./migrations/20261230000001_phase2_profiles_addresses_auth.sql).
4. Click **Run**.

This creates:
- `public.profiles` (linked to `auth.users`)
- `public.addresses` (owner-scoped saved addresses)
- `public.is_admin()` helper (`SECURITY DEFINER`, avoids recursive RLS checks)
- `public.prevent_role_escalation()` trigger (blocks clients from promoting themselves to `admin`)
- `public.handle_new_user()` trigger (auto-creates a `customer` profile on signup)
- Strict Row Level Security (RLS) policies on both tables
- `product-images` Storage bucket (public read, admin-only upload/update/delete, 5 MB limit, JPEG/PNG/WebP)

## 2. Configure Auth Redirect URLs

In Supabase Dashboard → **Authentication** → **URL Configuration**:

- **Site URL:** `http://localhost:5173` (update to your Vercel URL in production)
- **Additional Redirect URLs:**
  - `http://localhost:5173/reset-password`
  - `http://localhost:5173/account`

*(Optional for local dev)*: Under **Authentication** → **Sign In / Providers** → **Email**, you can temporarily disable **Confirm email** while testing locally, then turn it back on before launch.

## 3. Configure Frontend Environment Variables

Copy `.env.example` to `.env` in the project root and paste your **base Project URL** (no `/rest/v1/` suffix) and **Publishable key** (`sb_publishable_...` or legacy `anon` key) from **Project Settings** → **API / API Keys**:

```env
VITE_APP_URL=http://localhost:5173
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
VITE_PAYSTACK_PUBLIC_KEY=pk_test_your_paystack_public_key
```

> **Never** place `sb_secret_*`, `SUPABASE_SERVICE_ROLE_KEY`, or `PAYSTACK_SECRET_KEY` in `.env`, `.env.example`, or any frontend code.

## 4. Promote Your First Admin Account

1. Register a normal account in the app (at `/register`).
2. In Supabase Dashboard → **SQL Editor**, run:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

3. Refresh the app and sign in — you will now see the **Admin** link in the navigation bar and can open `/admin`.

## 5. Backfill Existing Auth Users (if any existed before the migration)

If you created a test user before running the migration:

```sql
insert into public.profiles (id, email, full_name, role)
select id, email, coalesce(raw_user_meta_data ->> 'full_name', ''), 'customer'
from auth.users
on conflict (id) do nothing;
```
