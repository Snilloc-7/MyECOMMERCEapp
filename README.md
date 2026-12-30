# Snilloc Store

A modern, responsive, single-vendor e-commerce application built incrementally using Agile sprints. Customers can browse standalone products, manage accounts and carts, pay securely in **GHS** via **Paystack**, and track orders. Store owners manage products, categories, inventory, orders, customers, and sales through a role-protected Admin Dashboard.

## Tech Stack

- **Frontend:** React + Vite (JavaScript)
- **Styling:** Tailwind CSS v4
- **Routing:** React Router
- **Backend / Database:** Supabase (PostgreSQL + Row Level Security)
- **Authentication:** Supabase Auth
- **Image Storage:** Supabase Storage
- **Payments:** Paystack (server-side initialization, verification, and webhooks via Supabase Edge Functions)
- **Testing:** Vitest + React Testing Library
- **Deployment:** Vercel (SPA routing via `vercel.json`)

## Project Structure

```text
snilloc-store/
├── src/
│   ├── app/             # App root, ErrorBoundary, router configuration
│   ├── components/
│   │   ├── layout/      # StoreHeader, StoreFooter, RootLayout
│   │   └── ui/          # Reusable UI primitives (Button, FormField, Alert, Spinner, etc.)
│   ├── features/
│   │   └── auth/        # AuthContext, authService, validation, ProtectedRoute, AdminRoute
│   ├── lib/             # Store config, currency formatters, Supabase client
│   ├── pages/           # Route-level pages (Home, Auth, Account, NotFound)
│   ├── test/            # Vitest setup
│   ├── index.css        # Tailwind v4 entry and design tokens
│   └── main.jsx         # Application entry point
├── supabase/
│   ├── migrations/      # Ordered SQL schema, triggers, RLS, and Storage policies
│   └── README.md        # Supabase setup & first-admin guide
├── .env.example         # Public VITE_* environment variable template
├── eslint.config.js     # ESLint flat config
├── vercel.json          # Vercel SPA rewrite rules
└── vite.config.js       # Vite + Tailwind + Vitest config
```

## Getting Started

### 1. Prerequisites

- Node.js LTS (v20+)
- npm
- Git

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

> **Security rule:** Vite exposes every `VITE_*` variable to the browser. Never place `PAYSTACK_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in `.env` or any frontend file. Those secrets will live exclusively in **Supabase Edge Function secrets** when payment functions are added in Phase 6.

### 4. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Build the production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |
| `npm run test:run` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |

## Development Roadmap (Agile Phases)

- [x] **Phase 0:** Requirements analysis, architecture, and sprint plan
- [x] **Phase 1:** Project foundation, tooling, layout shell, routing, tests, and README
- [x] **Phase 2:** Database schema, RLS policies, Storage setup, and Supabase Auth
- [ ] **Phase 3:** Admin catalog & inventory management
- [ ] **Phase 4:** Public storefront, search, filters, and product details
- [ ] **Phase 5:** Shopping cart & checkout preparation
- [ ] **Phase 6:** Paystack payments & order creation (Supabase Edge Functions)
- [ ] **Phase 7:** Order tracking, customer account hub & admin fulfillment
- [ ] **Phase 8:** Admin sales analytics, hardening, E2E tests, and Vercel launch

## License

Private / Unlicensed (update as needed).
