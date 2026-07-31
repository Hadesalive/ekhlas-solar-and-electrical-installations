# Ekhlas Solar

Marketing site, product catalog, and portfolio gallery for Ekhlas Solar &
Electrical Installations Company (Freetown, Sierra Leone). Built with
Next.js, TypeScript, Tailwind CSS, and shadcn/ui, backed by Supabase.

## Features

- **Landing page** — hero, services, about, contact
- **Portfolio gallery** — project showcase, filterable by category
- **Shop** — product catalog (browsing only, no cart/checkout)
- **Admin dashboard** (`/dashboard`, single login) — manage products/stock
  and portfolio projects

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (Postgres + Auth), Vercel Blob for media uploads
- **Data fetching**: TanStack Query

## Getting Started

### Prerequisites
- Node.js 22+
- A Supabase project (see `env.example` for required variables)

### Installation

```bash
npm install
cp env.example .env.local   # fill in your Supabase project URL/anon key
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Database

There's no migration framework/CLI — schema changes are standalone `.sql`
files in `database/` that you paste into the Supabase SQL editor by hand,
in order.

**Fresh install** — run these four files in order:
1. `database/schema.sql` — base schema. Note this predates the rebrand and
   still defines ~19 unused legacy tables (multi-role auth, orders,
   maintenance, analytics, etc.) alongside `products`/`product_categories`;
   it does **not** define the `portfolio_*` tables or the product media
   columns the app actually needs, which is why the next two files are
   required too.
2. `database/product_media_migration.sql` — adds the media columns the
   app reads/writes on `products` (`primary_image_url`, `video_urls`,
   `media_metadata`) plus a trigger to keep them in sync.
3. `database/seed_portfolio_data.sql` — creates `portfolio_projects`,
   `portfolio_features`, and `portfolio_testimonials`, and seeds them
   with sample data.
4. `database/retire_legacy_tables.sql` — drops the ~19 legacy tables from
   `schema.sql` plus the tables added by the old
   `database/advanced_features_migration.sql`, leaving only the 5 tables
   this app uses. **Destructive/irreversible** — read the warning at the
   top of the file (take a backup first) before running it.

**Migrating an existing installation** created from the old multi-feature
template: just run `database/retire_legacy_tables.sql` (step 4 above).

### Admin access

There's a single shared admin account, created directly in the Supabase
dashboard (Authentication → Users → Add user) — there's no in-app signup.

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── page.tsx            # Landing page
│   ├── shop/                # Product catalog
│   ├── portfolio/           # Portfolio gallery
│   ├── auth/                 # Login / forgot-password
│   └── dashboard/            # Admin: Products + Portfolio
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── sections/             # Landing page sections
│   └── dashboard/            # ProductsTab, PortfolioTab, ProductFormModal
└── lib/                      # Supabase client, currency formatting, utils
```
