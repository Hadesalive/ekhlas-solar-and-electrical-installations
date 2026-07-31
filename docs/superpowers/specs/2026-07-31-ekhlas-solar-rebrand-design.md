# Ekhlas Solar Rebrand & Dashboard Retirement — Design

## Goal

Cut this template down from a full multi-role SaaS-style admin system (customers, orders, tickets, maintenance, analytics, customer portal) to a small marketing site + product catalog + portfolio gallery for **Ekhlas Solar & Electrical Installation** (Waterloo, Sierra Leone), with a minimal single-admin dashboard for managing products/stock and portfolio projects only.

## Non-goals

- No cart/checkout/payment processing, no order tracking, no customer accounts.
- No multi-role permissions (admin/staff/customer/manager) — one shared admin login.
- No analytics, maintenance scheduling, service tickets, notifications, or activity logging.
- Not migrating to a different backend — Supabase (Postgres + Auth) and Vercel Blob stay, just with a much smaller schema and surface area.

## Final route map

| Route | Status |
|---|---|
| `/` (Hero/Services/About/Contact) | Kept, rebranded |
| `/portfolio`, `/portfolio/[id]` | Kept, rebranded |
| `/shop` | Kept as catalog browsing only |
| `/shop/cart`, `/shop/checkout`, `/shop/track-order` | **Deleted** |
| `/auth/login`, `/auth/forgot-password` | Kept, simplified (no role param/redirect logic) |
| `/auth/signup` | **Deleted** (admin account is provisioned directly in Supabase, not self-serve) |
| `/dashboard` | Rebuilt: single login gate, two sections — Products, Portfolio |
| `/dashboard/customers/[id]`, `/dashboard/orders/[id]`, `/dashboard/products/[id]`, `/dashboard/tickets`, `/dashboard/settings` | **Deleted** |
| `/customer-portal/*` (all pages) | **Deleted** |
| `/api/upload` | Kept (product/portfolio image uploads) |
| `/api/admin/create-user`, `/api/test-admin` | **Deleted** |
| `/api/customer-portal/*`, `/api/shop/orders/*` | **Deleted** |

## Deletion inventory (verified by dependency check — nothing below is imported by anything kept)

**Pages:** `app/customer-portal/**`, `app/dashboard/customers/**`, `app/dashboard/orders/**`, `app/dashboard/products/[id]/**`, `app/dashboard/tickets/**`, `app/dashboard/settings/**`, `app/shop/cart/**`, `app/shop/checkout/**`, `app/shop/track-order/**`, `app/auth/signup/**`.

**API routes:** `app/api/customer-portal/**`, `app/api/shop/orders/**`, `app/api/admin/create-user/**`, `app/api/test-admin/**`.

**Dashboard components:** `OverviewTab`, `CustomersTab`, `OrdersTab`, `InvoicesTab`, `ServiceTicketsTab`, `MaintenanceTab`, `MaintenanceManagement`, `MaintenanceRecords`, `CustomerChart`, `ProductChart`, `RevenueChart`, `NotificationPanel`, `SearchModal`, `DashboardModals`, `FloatingActionButton`, `QuickActionsPanel`, `RecentActivityFeed`, `Breadcrumbs`, `EmptyState` (already dead/unreferenced).

**Hooks:** `useCustomerPortal`, `useAdvancedFeatures`, `useNotifications`, `useSearch`, `useUserRole`.

**Services:** `notificationService`, `searchService`, `currencyService` (unused wrapper — `lib/currency.ts` is what's actually called everywhere and is kept). `services/api.ts` shrinks from 13 exported service classes to just `ProductService`.

**Types/schemas:** `types/notifications.ts`, `schemas/forms.ts` (already dead), `components/ui/icons.tsx` (already dead, zero imports).

**Kept because still used by `ProductsTab`/`PortfolioTab`:** `LoadingSkeleton`, `product-media-upload.tsx`, `components/ui/toast.tsx`, `schemas/portfolio.ts`, `hooks/usePortfolio.ts`, `hooks/useQueries.ts` (trimmed to just the 9 product/category hooks), `MobileMenu`/`tubelight-navbar` (main site nav).

## New/rebuilt pieces

**`/dashboard` shell:** new `DashboardHeader` (site brand mark + sign-out, no breadcrumbs/quick-actions/search), two tabs — Products (existing `ProductsTab`, unchanged logic) and Portfolio (existing `PortfolioTab`, unchanged logic). Auth check becomes: redirect to `/auth/login` if there's no Supabase session — no role lookup, no `users` table.

**Auth simplification:** `AuthContext` drops `signUp`; keeps `signIn`/`signOut`/`resetPassword`. The one admin account is created once via the Supabase dashboard (Authentication → Users → Add user), not through app code.

**`middleware.ts`:** currently `STRICT_SECURITY_MODE = false` means it doesn't really check anything — it just looks for the *presence* of any cookie. Since there's only one protected route (`/dashboard`) left, I'll rewrite it to properly verify the Supabase session server-side (using `@supabase/ssr`) instead of a cookie-presence heuristic, and simplify the route matcher to only cover `/dashboard` (dropping the now-nonexistent `/customer-portal` and auth-loop handling).

## Database

New SQL file `database/retire_legacy_tables.sql` (applied manually in the Supabase SQL editor, matching this repo's existing convention — no migration framework exists) that drops:
`customers`, `customer_portal_accounts`, `solar_systems`, `maintenance_records`, `orders`, `order_items`, `order_status_history`, `revenue_tracking`, `customer_analytics`, `product_performance`, `notifications`, `system_alerts`, `activity_logs`, `system_logs`, `user_sessions`, `user_preferences`, `company_settings`, `users`.

Kept, untouched: `products`, `product_categories`, `product_stock_movements`, `portfolio_projects`, `portfolio_features`, `portfolio_testimonials`.

This only drops tables — it does not touch data in the kept tables, in case the Supabase project already has real product/portfolio rows.

## Rebrand

- **Identity:** "Ekhlas Solar" as the short mark (nav/logo/page titles), "Ekhlas Solar & Electrical Installation" as the full name (footer/metadata). Address: 44A Banga Farm, Waterloo, Sierra Leone. Phones: 077 588 528, 079 088 995.
- **Every occurrence of "UPS Systems Rescue" / "UPS Systems"** across layout metadata, auth pages, footer, navbar, and dashboard header gets replaced.
- **Colors:** there's no central color-token file to edit — `tailwind.config.ts` only has shadcn's default HSL-variable palette, and all "solar yellow/orange/blue" branding is just inline Tailwind utility classes (`orange-500`, `blue-600`, etc.) in components. Keep the existing orange-gradient button/card/tab conventions from `DESIGN_SYSTEM_MEMORY.md` as-is (still fits the logo's sun accent). For brand-blue elements (nav/logo/hero accents), standardize on Tailwind `blue-800`/`blue-900` (deep royal blue, matching the logo's "EKHLAS" wordmark) instead of the current lighter `blue-600`/`#0080FF`-style references.
- **Logo:** the provided circular badge logo needs to be exported as an image file and placed at `public/logo.png` — I can't materialize a pasted image into a file myself. Until provided, I'll wire up the image `<Image>` tag pointing at that path with the existing icon-based mark as a fallback.
- **Docs:** `DESIGN_SYSTEM_MEMORY.md`'s reference to `dashboard/settings/page.tsx` as the "source of truth" gets updated to point at `ProductsTab`/`PortfolioTab` instead, since settings page is deleted. `MAINTENANCE_INTEGRATION.md`, `NEXT_STEPS.md`, `IMPLEMENTATION_STATUS.md`, `INTEGRATION_STATUS.md` describe now-retired features — move to `docs/archive/` rather than delete. `README.md` gets rewritten for the new scope/brand.

## Open items requiring your input during implementation

1. You'll need to export the Ekhlas Solar logo as an image file for `public/logo.png` (transparent PNG ideally).
2. You'll create the one admin login in the Supabase dashboard once schema changes are applied (email + password of your choice).
