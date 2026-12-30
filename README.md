# Snilloc Store

A modern, responsive, single-vendor e-commerce application built incrementally using Agile sprints. Customers can browse standalone products, manage accounts and carts, pay securely in **GHS** via **Paystack**, and track orders. Store owners manage products, categories, inventory, orders, customers, and sales through a role-protected Admin Dashboard.

## Key Decisions

| Area | Decision |
| :--- | :--- |
| **Currency & Market** | **GHS** (Ghana Cedis — stored as integer **pesewas**, `1 GHS = 100 pesewas`) |
| **Product Model** | **Standalone products** (no variants in MVP) |
| **Checkout Policy** | **Login required** for checkout (authenticated customer account) |
| **Payments** | **Paystack** (server-side initialization, verification, and webhooks in Supabase Edge Functions) |
| **Access Control** | PostgreSQL **Row Level Security (RLS)** + `public.is_admin()` + role-escalation trigger + React route guards |
| **Deployment** | **Vercel** (SPA routing via `vercel.json`) |

## Tech Stack

- **Frontend:** React 19 + Vite 8 (JavaScript)
- **Styling:** Tailwind CSS v4
- **Routing:** React Router 7
- **Icons:** `lucide-react`
- **Backend / Database:** Supabase (PostgreSQL + Row Level Security)
- **Authentication:** Supabase Auth
- **Image Storage:** Supabase Storage (`product-images` bucket)
- **Payments:** Paystack (Phase 6)
- **Code Quality & Testing:** ESLint 10, Vitest 5, React Testing Library
- **Deployment:** Vercel

## Project Structure

```text
snilloc-store/
├── src/
│   ├── app/             # App root, ErrorBoundary, router configuration
│   ├── components/
│   │   ├── layout/      # StoreHeader, StoreFooter, RootLayout
│   │   └── ui/          # Button, FormField, SelectField, TextareaField, Badge, Modal, Alert, Spinner, EmptyState
│   ├── features/
│   │   ├── admin/       # AdminLayout, catalogService, catalogUtils, ProductImageManager, ConfirmDeleteModal
│   │   └── auth/        # AuthContext, authService, validation, AuthCard, ProtectedRoute, AdminRoute
│   ├── lib/             # Store config, GHS formatters, Supabase client (with secret-key guardrail)
│   ├── pages/           # Home, Auth, Account, NotFound, and admin/ (Overview, Products, Categories, Inventory)
│   ├── test/            # Vitest setup
│   ├── index.css        # Tailwind v4 entry and design tokens
│   └── main.jsx         # Application entry point
├── supabase/
│   ├── migrations/      # Ordered SQL schema, triggers, RLS, and Storage policies
│   └── README.md        # Supabase setup, migration, redirect URLs & first-admin guide
├── .env.example         # Safe public VITE_* environment variable template
├── eslint.config.js     # ESLint flat config
├── vercel.json          # Vercel SPA rewrite rules
└── vite.config.js       # Vite + Tailwind + Vitest config
```

## Current Routes & Access Control

| Route | Access | Status |
| :--- | :--- | :--- |
| `/` | Public | Phase 1 layout & storefront preview |
| `/shop` | Public | Placeholder (Phase 4) |
| `/cart` | Public | Placeholder (Phase 5) |
| `/login` | Public | Implemented (Phase 2) |
| `/register` | Public | Implemented (Phase 2) |
| `/forgot-password` | Public | Implemented (Phase 2) |
| `/reset-password` | Public (email link session) | Implemented (Phase 2) |
| `/account` | Authenticated (`ProtectedRoute`) | Implemented (Phase 2 — profile view/edit) |
| `/checkout` | Authenticated (`ProtectedRoute`) | Placeholder (Phase 5 & 6) |
| `/orders` | Authenticated (`ProtectedRoute`) | Placeholder (Phase 7) |
| `/admin` | Admin only (`AdminRoute`) | Implemented (Phase 3 — catalog overview & low-stock alerts) |
| `/admin/products` | Admin only (`AdminRoute`) | Implemented (Phase 3 — CRUD, GHS pricing, Storage image manager) |
| `/admin/categories` | Admin only (`AdminRoute`) | Implemented (Phase 3 — CRUD, auto-slug, sort order) |
| `/admin/inventory` | Admin only (`AdminRoute`) | Implemented (Phase 3 — atomic stock adjustments & audit logs) |
| `*` | Public | Implemented (404 Not Found page) |

## Getting Started

### 1. Prerequisites

- Node.js LTS (v20+)
- npm
- Git
- A Supabase project

### 2. Install Dependencies

```bash
npm install
```

> **Windows PowerShell note:** If `npm.ps1` is blocked by execution policy, use **`npm.cmd`** instead (for example, `npm.cmd run dev`).

### 3. Configure Environment Variables

Copy `.env.example` to `.env` (never edit `.env.example` with real keys — `.env` is gitignored):

```powershell
Copy-Item .env.example .env
```

Fill in your public Supabase credentials:

```env
VITE_APP_URL=http://localhost:5173
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
VITE_PAYSTACK_PUBLIC_KEY=pk_test_your_paystack_public_key
```

- Use the **base Project URL** (do **not** append `/rest/v1/`).
- Use the **Publishable key** (`sb_publishable_...`) or legacy `anon` key.
- **Security rule:** Vite exposes every `VITE_*` variable to the browser. Never place `sb_secret_*`, `SUPABASE_SERVICE_ROLE_KEY`, or `PAYSTACK_SECRET_KEY` in `.env`, `.env.example`, or any frontend file. Server-side secrets belong exclusively in **Supabase Edge Function secrets** (Phase 6). As an extra safeguard, `src/lib/supabaseClient.js` refuses to initialize if an `sb_secret_` key is mistakenly supplied.

### 4. Set Up Supabase (Database, RLS & Auth)

Follow [`supabase/README.md`](supabase/README.md) to:

1. Run `supabase/migrations/20261230000001_phase2_profiles_addresses_auth.sql` in **Supabase Dashboard → SQL Editor** (creates `profiles`, `addresses`, `is_admin()`, anti-escalation & auto-profile triggers, RLS policies, and the `product-images` Storage bucket).
2. Configure **Auth Redirect URLs** (`/reset-password` and `/account`).
3. Backfill existing users (if any) and promote your first `admin` account.

### 5. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server (`http://localhost:5173`) |
| `npm run build` | Build the production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |
| `npm run test:run` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |

## Current Status & Verification

- **Completed through Phase 3** *(awaiting live verification & sign-off before Phase 4)*
  - `npm run lint` — **0 errors, 0 warnings**
  - `npm run test:run` — **10 test files, 34 tests passing** (tests are decoupled from local `.env`)
  - `npm run build` — **passing** (`dist/`)
  - Live Supabase Auth and `public.profiles` verified locally; run Phase 3 SQL migration before testing `/admin`

## Development Roadmap (Agile Phases)

- [x] **Phase 0:** Requirements analysis, architecture, and sprint plan
- [x] **Phase 1:** Project foundation, tooling, layout shell, routing, tests, and README
- [x] **Phase 2:** Database schema (`profiles`, `addresses`), RLS policies, `product-images` Storage bucket, and Supabase Auth
- [x] **Phase 3:** Admin catalog & inventory management (`categories`, `products`, `product_images`, `inventory_logs`, Storage uploads)
- [ ] **Phase 4:** Public storefront, search, filters, and product details
- [ ] **Phase 5:** Shopping cart & checkout preparation
- [ ] **Phase 6:** Paystack payments & order creation (Supabase Edge Functions)
- [ ] **Phase 7:** Order tracking, customer account hub & admin fulfillment
- [ ] **Phase 8:** Admin sales analytics, hardening, E2E tests, and Vercel launch

## License

Private / Unlicensed (update as needed).
