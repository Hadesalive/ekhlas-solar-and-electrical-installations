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
- `BLOB_READ_WRITE_TOKEN` — consumed implicitly by the `@vercel/blob` SDK in [src/lib/blob.ts](src/lib/blob.ts) for media uploads.

## Architecture

Next.js 15 App Router + React 19 + TypeScript, styled with Tailwind CSS 3 and shadcn/ui ("new-york" style, see [components.json](components.json)). Path alias `@/*` → `src/*`.

### Two route realms under `src/app/`

- **Public site**: `/` (landing page), `/portfolio` (+ `/portfolio/[id]`), `/shop` (product catalog — browsing only, no cart/checkout), and `/auth` (login + forgot-password for the single admin account; there is no signup route).
- **`/dashboard`** — single-admin app, gated by both the middleware (below) and a client-side redirect in [src/app/dashboard/page.tsx](src/app/dashboard/page.tsx) (`useAuth()` → redirect to `/auth/login` if no user). It has exactly two tabs, toggled by local `useState` rather than sub-routes: [src/components/dashboard/ProductsTab.tsx](src/components/dashboard/ProductsTab.tsx) and [src/components/dashboard/PortfolioTab.tsx](src/components/dashboard/PortfolioTab.tsx), plus a shared [src/components/dashboard/ProductFormModal.tsx](src/components/dashboard/ProductFormModal.tsx) for create/edit.

There is no `/customer-portal`, no multi-role system, and no signup flow — those were removed. The single admin user is created directly in the Supabase dashboard (Authentication → Users), not through the app.

### Auth & authorization

[src/middleware.ts](src/middleware.ts) (note: under `src/`, not the project root — required by Next.js because the app router lives at `src/app`; a stale copy at the project root would never execute) does a real check: for any request under `/dashboard/:path*`, it builds a `createServerClient` from `@supabase/ssr` and calls `supabase.auth.getUser()`; if there's no authenticated user it redirects to `/auth/login`. All other paths pass through untouched. This is the actual access-control boundary for `/dashboard`.

Client-side, [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx) wraps Supabase Auth (`supabase.auth.*`) and exposes `user`/`session`/`signIn`/`signOut`/`resetPassword`; the dashboard page also checks `user` itself (see above) as a second layer, mainly to drive its own loading/redirect UI. There is only one account type — no `role` column, no `users` table, no `useUserRole` hook, no `ProtectedRoute` component. When adding new protected pages, just gate them on `useAuth()`'s `user`; the middleware matcher already covers everything under `/dashboard`.

### Data layer

- [src/lib/supabase.ts](src/lib/supabase.ts) creates the browser Supabase client from the anon key. There are no server-only Supabase clients or service-role usage anywhere in the app.
- [src/services/api.ts](src/services/api.ts) now contains a single static service class, `ProductService` (CRUD for `products` plus `getCategories`/`createCategory`/`updateCategory`/`deleteCategory` for `product_categories`) — this is the data-access layer for products; components should not call `supabase.from(...)` directly outside of contexts/hooks.
- [src/hooks/useQueries.ts](src/hooks/useQueries.ts) wraps `ProductService` in 9 TanStack Query hooks (`useProducts`, `useProduct`, `useProductCategories`, `useCreateCategory`, `useUpdateCategory`, `useDeleteCategory`, `useCreateProduct`, `useUpdateProduct`, `useDeleteProduct`), with mutations invalidating the relevant query keys. Portfolio data has its own hook file, [src/hooks/usePortfolio.ts](src/hooks/usePortfolio.ts), which calls `supabase.from('portfolio_projects'|'portfolio_features'|'portfolio_testimonials')` directly inside TanStack Query hooks rather than going through a service class in `api.ts` — follow that existing pattern for portfolio-specific queries rather than adding portfolio methods to `ProductService`.
- [src/types/database.ts](src/types/database.ts) now only defines `Product` and `ProductCategory` (mirroring the `products`/`product_categories` tables). Portfolio types (`PortfolioProject`, `PortfolioFeature`, `PortfolioTestimonial`) live alongside their hooks in `usePortfolio.ts` instead.
- [src/schemas/](src/schemas/) holds Zod schemas used with `react-hook-form` via `@hookform/resolvers` (currently just `portfolio.ts`).

### Database

[database/schema.sql](database/schema.sql) is the original base schema from the pre-rebrand template — it still defines all ~20 tables of the old multi-role, multi-feature system (`users`, `customers`, `solar_systems`, `orders`, `maintenance_records`, analytics/notification/log tables, etc.), plus `products`/`product_categories`. It predates this plan and was not rewritten, so **run it only for a from-scratch install** — for an existing installation created from the old schema, run [database/retire_legacy_tables.sql](database/retire_legacy_tables.sql) instead, which `DROP TABLE ... CASCADE`s the 19 now-unused tables and leaves exactly 5: `products`, `product_categories`, `portfolio_projects`, `portfolio_features`, `portfolio_testimonials`. Note that `schema.sql` itself does not define the three `portfolio_*` tables or the product media columns (`primary_image_url`, `video_urls`, `media_metadata`) the app actually uses — those come from separate standalone files, [database/seed_portfolio_data.sql](database/seed_portfolio_data.sql) and [database/product_media_migration.sql](database/product_media_migration.sql) respectively. There is **no migration framework/CLI** — schema changes ship as standalone `.sql` files in `database/` that must be pasted into the Supabase SQL editor manually and applied in the order they were introduced.

### Media uploads

[src/lib/blob.ts](src/lib/blob.ts) wraps `@vercel/blob` (`put`/`del`/`list`) for product images/videos, used via [src/hooks/useFileUpload.ts](src/hooks/useFileUpload.ts) and the `FileUpload`/`ProductMediaUpload` components. Uploads go through [src/app/api/upload/route.ts](src/app/api/upload/route.ts).

### Design system conventions

The dashboard UI follows strict conventions documented in [DESIGN_SYSTEM_MEMORY.md](DESIGN_SYSTEM_MEMORY.md). Key points when writing or editing dashboard-style UI:
- Cards: `bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200` — never plain `border border-gray-200`.
- Outline buttons: hover state fills with the button's own color (e.g. `hover:bg-blue-600 hover:text-white`), **not** `hover:bg-gray-50` (causes a white-background flash) and not the older `hover:text-gray-900` pattern.
- Every color/background class needs a `dark:` counterpart; theme must be read from `useTheme()` ([src/contexts/ThemeContext.tsx](src/contexts/ThemeContext.tsx)) and never hard-forced.
- [src/components/dashboard/ProductsTab.tsx](src/components/dashboard/ProductsTab.tsx), [src/components/dashboard/PortfolioTab.tsx](src/components/dashboard/PortfolioTab.tsx), and [src/components/dashboard/ProductFormModal.tsx](src/components/dashboard/ProductFormModal.tsx) are the source of truth to copy patterns from when in doubt.
