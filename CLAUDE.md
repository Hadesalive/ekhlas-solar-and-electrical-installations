# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (Next.js + Turbopack)
npm run build    # Production build (Turbopack)
npm start        # Serve production build
npm run lint     # ESLint (flat config in eslint.config.js)
```

There is no test suite in this repo (no test runner configured, no test files). ESLint errors are also **ignored during `npm run build`** (`eslint.ignoreDuringBuilds: true` in [next.config.ts](next.config.ts)), so `npm run lint` must be run separately to catch issues — the build will not fail on lint errors. There is no standalone typecheck script; use `npx tsc --noEmit` to check types.

### Environment variables

Client-side (`NEXT_PUBLIC_*`, required for the app to boot — see [env.example](env.example)):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Server-only (not in `env.example`, required for specific routes — must be set manually in `.env.local`/Vercel):
- `SUPABASE_SERVICE_ROLE_KEY` — used by admin API routes ([src/app/api/admin/create-user/route.ts](src/app/api/admin/create-user/route.ts)) that need to bypass RLS.
- `BLOB_READ_WRITE_TOKEN` — consumed implicitly by the `@vercel/blob` SDK in [src/lib/blob.ts](src/lib/blob.ts) for media uploads.

## Architecture

Next.js 15 App Router + React 19 + TypeScript, styled with Tailwind CSS 3 and shadcn/ui ("new-york" style, see [components.json](components.json)). Path alias `@/*` → `src/*`.

### Three route realms under `src/app/`

- **Public marketing/e-commerce**: `/`, `/portfolio`, `/shop` (+ `/shop/cart`, `/shop/checkout`, `/shop/track-order`).
- **`/dashboard`** — internal admin/staff app (products, orders, customers, tickets, maintenance, settings). [src/app/dashboard/settings/page.tsx](src/app/dashboard/settings/page.tsx) is the canonical styling reference (see Design system below).
- **`/customer-portal`** — self-service portal for customers (solar systems, tickets, order history). Gated in [src/app/customer-portal/layout.tsx](src/app/customer-portal/layout.tsx), which allows roles `customer`, `admin`, and `manager`, and redirects `staff` back to `/dashboard`.
- **`/auth`** — login/signup/forgot-password, shared by all roles (role is passed as a query param).

### Auth & authorization — important gotcha

[middleware.ts](middleware.ts) has `STRICT_SECURITY_MODE = false`. With it off, the middleware only checks for the *presence* of any cookie and does not verify a real Supabase session, so it is not the actual access-control boundary. Real authorization happens client-side:
- [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx) wraps Supabase Auth (`supabase.auth.*`) and exposes `user`/`session`.
- [src/hooks/useUserRole.ts](src/hooks/useUserRole.ts) separately queries the `users` table for the app-level role (`admin` | `staff` | `customer`, sometimes `manager`) — this is distinct from the Supabase Auth user itself.
- Route protection is done per-layout/page (e.g. `customer-portal/layout.tsx`) or via [src/components/auth/ProtectedRoute.tsx](src/components/auth/ProtectedRoute.tsx), which only checks "is there a Supabase session," not role.

When adding new protected pages/routes, follow the existing pattern of checking `user` + `role` together client-side rather than relying on the middleware.

### Data layer

- [src/lib/supabase.ts](src/lib/supabase.ts) creates the browser Supabase client from the anon key. Admin-only server routes create their own client with the service role key inline (see `api/admin/create-user`).
- [src/services/api.ts](src/services/api.ts) is a large file of static service classes (`ProductService`, `CustomerService`, `OrderService`, `SolarSystemService`, `AnalyticsService`, etc.) that wrap Supabase queries — this is the data-access layer; components should not call `supabase.from(...)` directly outside of contexts/hooks.
- [src/hooks/useQueries.ts](src/hooks/useQueries.ts) wraps those services in TanStack Query hooks (`useProducts`, `useCreateProduct`, etc.), with mutations invalidating the relevant query keys. Feature-specific data hooks (`useCustomerPortal`, `usePortfolio`, `useAdvancedFeatures`, `useSearch`, `useNotifications`) follow the same service → hook layering.
- [src/types/database.ts](src/types/database.ts) mirrors the Postgres schema. Tables with joined/related data used in detail views have a parallel `DatabaseX` type (e.g. `DatabaseOrder extends Order` adds `customers`/`order_items`).
- [src/schemas/](src/schemas/) holds Zod schemas used with `react-hook-form` via `@hookform/resolvers`.

### Database

[database/schema.sql](database/schema.sql) is the base schema (~20 tables: users/auth, products/inventory, customers/solar_systems/maintenance_records, orders/order_items, analytics tables, notifications/alerts, activity/system logs). There is **no migration framework/CLI** — schema changes ship as standalone `.sql` files in `database/` (e.g. `product_media_migration.sql`, `customer_portal_migration.sql`, `sierra_leone_migration.sql`) that must be pasted into the Supabase SQL editor manually and applied in the order they were introduced. When changing the schema, add a new dated/descriptive `.sql` file rather than editing `schema.sql` in place, unless you are also updating a fresh-install path.

### Media uploads

[src/lib/blob.ts](src/lib/blob.ts) wraps `@vercel/blob` (`put`/`del`/`list`) for product images/videos, used via [src/hooks/useFileUpload.ts](src/hooks/useFileUpload.ts) and the `FileUpload`/`ProductMediaUpload` components. Uploads go through [src/app/api/upload/route.ts](src/app/api/upload/route.ts).

### Design system conventions

The dashboard/customer-portal UI follows strict conventions documented in [DESIGN_SYSTEM_MEMORY.md](DESIGN_SYSTEM_MEMORY.md). Key points when writing or editing dashboard-style UI:
- Cards: `bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200` — never plain `border border-gray-200`.
- Outline buttons: hover state fills with the button's own color (e.g. `hover:bg-blue-600 hover:text-white`), **not** `hover:bg-gray-50` (causes a white-background flash) and not the older `hover:text-gray-900` pattern.
- Every color/background class needs a `dark:` counterpart; theme must be read from `useTheme()` ([src/contexts/ThemeContext.tsx](src/contexts/ThemeContext.tsx)) and never hard-forced.
- [src/app/dashboard/settings/page.tsx](src/app/dashboard/settings/page.tsx) is the source of truth to copy patterns from when in doubt.
