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
- Node.js 18+
- A Supabase project (see `env.example` for required variables)

### Installation

```bash
npm install
cp env.example .env.local   # fill in your Supabase project URL/anon key
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Database

Run `database/schema.sql` in the Supabase SQL editor for a fresh install,
or `database/retire_legacy_tables.sql` if migrating from the old
multi-feature version of this template.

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
