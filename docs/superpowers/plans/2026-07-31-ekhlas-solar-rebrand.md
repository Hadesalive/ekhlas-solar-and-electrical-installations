# Ekhlas Solar Rebrand & Dashboard Retirement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cut this Next.js template down from a full multi-role admin system to a small marketing site + product catalog + portfolio gallery for Ekhlas Solar & Electrical Installations Company, with a minimal single-admin dashboard for managing products/stock and portfolio projects only.

**Architecture:** Keep the existing Next.js 15 (App Router) + Supabase (Postgres + Auth) + TanStack Query stack. Delete every route/component/hook/service tied to customers, orders, tickets, maintenance, analytics, notifications, and the customer portal. Rebuild `/dashboard` around the two features that already work (`ProductsTab`, `PortfolioTab`, and a product add/edit form extracted from `DashboardModals`). Simplify auth to a single shared admin session (no roles table). Rebrand all remaining UI to Ekhlas Solar.

**Tech Stack:** Next.js 15 / React 19 / TypeScript, Tailwind CSS 3, Supabase (`@supabase/supabase-js`, adding `@supabase/ssr` for middleware), TanStack Query 5, Vercel Blob.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-07-31-ekhlas-solar-rebrand-design.md` — every task below implements part of it.
- **No test framework exists in this repo** (confirmed: no test runner in `package.json`, zero `*.test.*`/`*.spec.*` files) and adding one is out of scope. Every task substitutes: (a) `npx tsc --noEmit` to catch broken imports/types, (b) a targeted `grep -r` to confirm zero remaining references to what was deleted, and (c) for tasks that change visible behavior, a manual check via `npm run dev`. Do not add a test framework as part of this plan.
- Brand facts (confirmed with the client, do not deviate): short mark **"Ekhlas Solar"**, full/legal name **"Ekhlas Solar & Electrical Installations Company"**, tagline **"Solar & Electrical Installations"**. Address: **13A Sander Street, Middle Floor, Freetown, Sierra Leone**. Phone/WhatsApp: **+232 77 593 479**. No email is published (client confirmed phone/WhatsApp only).
- Color system: keep the existing orange-accent dark theme (`orange-400`/`orange-500` etc.) exactly as-is — it already echoes the logo's sun icon. Do not introduce a new blue brand color; this was considered during design but the logo's blue is only in its wordmark text, which isn't being reproduced pixel-for-pixel without the actual logo file, so retrofitting a blue accent across an already-cohesive theme is unnecessary risk. Only brand *text* changes in this plan.
- No logo image file has been provided (only pasted images in conversation, which can't be materialized into a file from here). This plan does **not** wire up an `<Image>` logo anywhere — it keeps the existing icon-based Sun mark (already used in the nav/footer/dashboard header as a decorative gradient box) as the logomark. If the client later provides an actual logo file at `public/logo.png`, swapping the Sun-icon boxes for `<Image src="/logo.png" .../>` in `tubelight-navbar.tsx`, `stacked-circular-footer.tsx`, and `DashboardHeader.tsx` is a small follow-up, not part of this plan.
- Every deletion in this plan was verified via `grep` to have zero consumers among the files that remain after the plan completes. If you find a reference this plan didn't account for, stop and re-check rather than deleting anyway.
- Commit after every task (small, working commits — this repo's git history starts from this plan).
- Never run destructive git commands (`reset --hard`, `push --force`) without explicit confirmation — not needed anywhere in this plan.

## Execution Corrections

Gaps found and resolved during implementation (not anticipated when this plan was written):

- **Task 5:** `src/components/ui/tubelight-navbar.tsx` (the main site nav, out of every task's file list) turned out to import `useUserRole` and display the role as a cosmetic label in its user-menu dropdown. Task 5's implementer caught this via the brief's own verification grep before deleting `useUserRole.ts`, and the fix — stripping the import, the hook call, and the conditional role-label JSX block (3 lines total, nothing else in the file touched) — was authorized and folded into Task 5's commit.
- **Task 6:** the original root-level `middleware.ts` turned out to be dead code — Next.js never executed it at all, for either the old cookie-presence check or this task's replacement, because this project's app router lives at `src/app` with no root-level `app`/`pages` directory, and Next.js requires `middleware.ts` to live inside `src/` in that situation. This predates the whole plan (the original "weak" `STRICT_SECURITY_MODE=false` check never actually ran either). Verified independently (twice, with clean build caches, on isolated ports): middleware at project root → unauthenticated `/dashboard` returns 200 (unprotected); middleware at `src/middleware.ts` → same request returns 307 to `/auth/login` (protected). The file was relocated to `src/middleware.ts` as part of Task 6's commit — required for the task's stated goal to have any effect.
- **Task 8:** `src/app/portfolio/[id]/page.tsx` (not in Task 8's file list) has its own separate "Get a Quote" contact modal with placeholder contact info the plan's research never found (a different fake phone number than the one searched for, so the original grep missed it). Fixed as an authorized follow-up commit within Task 8: real phone/WhatsApp number substituted, email line and its icon import removed — consistent with every other contact block in this codebase.

---

### Task 1: Delete the customer portal

**Files:**
- Delete: `src/app/customer-portal/` (entire directory: `layout.tsx`, `page.tsx`, `orders/page.tsx`, `report-issue/page.tsx`, `solar-systems/page.tsx`, `tickets/page.tsx`, `tickets/[id]/page.tsx`)
- Delete: `src/app/api/customer-portal/` (entire directory: `tickets/route.ts`, `tickets/[id]/route.ts`)
- Delete: `src/hooks/useCustomerPortal.ts`

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: nothing later tasks depend on — this whole subtree is a dead end with no external consumers (verified: nothing under `src/components`, `src/app/(non-customer-portal)`, or `src/hooks` outside this set imports from `customer-portal` or `useCustomerPortal`).

- [ ] **Step 1: Delete the customer portal pages and API routes**

```bash
rm -rf src/app/customer-portal
rm -rf src/app/api/customer-portal
rm src/hooks/useCustomerPortal.ts
```

- [ ] **Step 2: Verify nothing else references the deleted paths**

Run: `grep -rn "customer-portal\|useCustomerPortal" src --include="*.tsx" --include="*.ts"`
Expected: no output (the remaining hits, if any, would only be inside files this task already deleted — there should be none left to match).

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: no new errors caused by this deletion (pre-existing unrelated errors, if any, are not this task's concern — but there should be none, since nothing outside the deleted tree imported these files).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Delete the customer portal (pages, API routes, hook)

Retiring the multi-role customer-facing portal — the new scope is a
marketing site + catalog + admin-only product/portfolio management."
```

---

### Task 2: Retire the shop purchasing flow (catalog-only)

**Files:**
- Delete: `src/app/shop/cart/page.tsx`, `src/app/shop/checkout/page.tsx`, `src/app/shop/track-order/page.tsx`
- Delete: `src/app/api/shop/orders/route.ts`, `src/app/api/shop/orders/track/route.ts` (and the now-empty `src/app/api/shop/` directory tree)
- Modify: `src/app/shop/page.tsx` (remove all cart/checkout/track-order functionality, keep browsing/search/filter/product-modal)

**Interfaces:**
- Consumes: `useProducts` from `@/hooks/useQueries` (unchanged), `formatCurrency` from `@/lib/currency` (unchanged), `Product` from `@/types/database` (unchanged).
- Produces: nothing later tasks depend on.

- [ ] **Step 1: Delete the cart/checkout/track-order pages and order API routes**

```bash
rm -rf src/app/shop/cart src/app/shop/checkout src/app/shop/track-order
rm -rf src/app/api/shop
```

- [ ] **Step 2: Rewrite `src/app/shop/page.tsx` to drop cart state and purchase actions**

Remove:
- The `CartItem` interface and all cart state: `cart`, `showCart`, `showCartFeedback`, and the `addToCart`, `removeFromCart`, `updateCartQuantity`, `cartTotal`, `cartItemCount` functions/values, plus the two `useEffect`s that persist `cart` to `localStorage`.
- The "Track Order" button and the "Cart" button (with its badge) from the controls row.
- The "Add to Cart" button on each product card (grid view and list view) and inside the product detail modal's "Quick Actions" block.
- The entire "Cart Modal" block and the entire "Cart Feedback Toast" block at the end of the file.
- The `ShoppingCart` and `CheckCircle` icon imports (no longer used); replace the empty-state icon (currently `<ShoppingCart className="w-20 h-20 ...` in the "No products found" block) with `<Package className="w-20 h-20 ...` (the `Package` icon is already imported and used elsewhere in this file).

Keep everything else unchanged: hero section, search bar, filters panel, category tabs, grid/list view toggle, pagination, results summary, the product detail modal (view-only — just drop its "Add to Cart" button), and the `favorites`/wishlist heart toggle (client-side only, unrelated to purchasing).

After edits, `useRouter`'s only remaining use should be the existing "View Services" button (`router.push('/')`) — keep that import.

- [ ] **Step 3: Verify no cart/order references remain in the shop page**

Run: `grep -n "cart\|Cart\|checkout\|track-order" src/app/shop/page.tsx`
Expected: no output (case-sensitive — if this matches, something was missed).

- [ ] **Step 4: Verify nothing references the deleted order API routes**

Run: `grep -rn "api/shop/orders" src`
Expected: no output.

- [ ] **Step 5: Typecheck and manually verify the shop page**

Run: `npx tsc --noEmit` — expected: no errors.
Run: `npm run dev`, visit `/shop` — confirm the page loads, search/filter/pagination work, clicking a product opens the detail modal with no "Add to Cart" button, and there is no cart icon/button anywhere on the page.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Retire shop purchasing flow — catalog browsing only

Removes cart, checkout, order tracking, and the orders API. The shop
is now a read-only product catalog, matching the new minimal scope."
```

---

### Task 3: Retire self-serve signup & admin user creation; simplify login

**Files:**
- Delete: `src/app/auth/signup/page.tsx`
- Delete: `src/app/api/admin/create-user/route.ts`, `src/app/api/test-admin/route.ts` (and now-empty `src/app/api/admin/` and `src/app/api/test-admin/` directories)
- Modify: `src/contexts/AuthContext.tsx` (drop `signUp`)
- Modify: `src/app/auth/login/page.tsx` (drop role toggle, drop signup link, simplify post-login redirect and loading checks to not depend on `useUserRole`)

**Interfaces:**
- Consumes: `useAuth()` from `@/contexts/AuthContext` — after this task, `useAuth()` returns `{ user, session, loading, signIn, signOut, resetPassword }` (no `signUp`).
- Produces: the login page after this task depends only on `useAuth()` — no `useUserRole` — so `useUserRole.ts` (deleted in Task 5) has one fewer consumer after this task.

- [ ] **Step 1: Delete signup page and admin/test API routes**

```bash
rm -rf src/app/auth/signup
rm -rf src/app/api/admin
rm -rf src/app/api/test-admin
```

- [ ] **Step 2: Remove `signUp` from `AuthContext.tsx`**

In `src/contexts/AuthContext.tsx`:
- Remove `signUp: (email: string, password: string, metadata?: any) => Promise<{ error: AuthError | null }>;` from the `AuthContextType` interface.
- Remove the entire `signUp` function body (the `const signUp = async (email, password, metadata) => { ... }` block, including its `users` table insert).
- Remove `signUp` from the `useMemo` dependency array and from the returned `value` object.

- [ ] **Step 3: Simplify `src/app/auth/login/page.tsx`**

Replace the file's content with:

```tsx
"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sun, Mail, Lock, Eye, EyeOff } from 'lucide-react';

function LoginContent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { signIn, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await signIn(email, password);

      if (error) {
        setError(error.message);
      }
      // Success - the useEffect above handles the redirect.
    } catch {
      setError('An unexpected error occurred. Please try again.');
    }

    setIsLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full animate-pulse"></div>
          <span className="text-white/80">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900/50 via-black to-black"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-2xl">
              <Sun className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-extralight text-white mb-2">Welcome Back</h1>
          <p className="text-white/70 font-light">
            Sign in to your Ekhlas Solar admin account
          </p>
        </div>

        <Card className="bg-gray-900/80 backdrop-blur-md border border-gray-800/50 shadow-2xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-light text-center text-white">
              Sign In
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-gradient-to-r from-red-900/20 to-red-800/20 border border-red-700/50 text-red-200 p-3 rounded-lg backdrop-blur-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✕</span>
                    </div>
                    <span className="text-sm font-medium">{error}</span>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-white/80">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="pl-10 bg-gray-800/50 border-gray-700 focus:border-orange-500 focus:ring-orange-500/20 text-white placeholder-gray-500 backdrop-blur-sm"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-white/80">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-10 bg-gray-800/50 border-gray-700 focus:border-orange-500 focus:ring-orange-500/20 text-white placeholder-gray-500 backdrop-blur-sm"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-400"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="text-right">
                <Link
                  href="/auth/forgot-password"
                  className="text-sm text-orange-400 hover:text-orange-300 font-medium transition-colors"
                >
                  Forgot your password?
                </Link>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-2xl hover:shadow-3xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing in...</span>
                  </div>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            © 2026 Ekhlas Solar & Electrical Installations Company. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full animate-pulse"></div>
          <span className="text-white/80">Loading...</span>
        </div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
```

- [ ] **Step 4: Verify no dangling references to signup/role params/admin-user API**

Run: `grep -rn "auth/signup\|api/admin/create-user\|api/test-admin\|useUserRole" src/app/auth/login/page.tsx src/contexts/AuthContext.tsx`
Expected: no output.

- [ ] **Step 5: Typecheck and manually verify login**

Run: `npx tsc --noEmit` — expected: no errors.
Run: `npm run dev`, visit `/auth/login` — confirm there's no role toggle and no "Sign up here" link, and that submitting invalid credentials shows the error state.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Retire self-serve signup and admin user-creation API; simplify login

Single shared admin account is provisioned directly in the Supabase
dashboard going forward — no in-app signup or role selection."
```

---

### Task 4: Rebuild `/dashboard` around Products + Portfolio only

**Files:**
- Create: `src/components/dashboard/ProductFormModal.tsx` (Add/Edit Product modal, extracted and trimmed from `DashboardModals.tsx`)
- Modify: `src/app/dashboard/page.tsx` (rewrite: two tabs, plain session check, no role lookup)
- Modify: `src/components/dashboard/DashboardHeader.tsx` (rewrite: brand mark + two tabs + sign out, no breadcrumbs/search/quick-actions)
- Delete: `src/components/dashboard/DashboardModals.tsx`, `OverviewTab.tsx`, `CustomersTab.tsx`, `OrdersTab.tsx`, `InvoicesTab.tsx`, `ServiceTicketsTab.tsx`, `MaintenanceTab.tsx`, `MaintenanceManagement.tsx`, `MaintenanceRecords.tsx`, `CustomerChart.tsx`, `ProductChart.tsx`, `RevenueChart.tsx`, `NotificationPanel.tsx`, `SearchModal.tsx`, `FloatingActionButton.tsx`, `QuickActionsPanel.tsx`, `RecentActivityFeed.tsx`, `Breadcrumbs.tsx`, `EmptyState.tsx`
- Delete: `src/app/dashboard/customers/`, `src/app/dashboard/orders/`, `src/app/dashboard/products/[id]/`, `src/app/dashboard/tickets/`, `src/app/dashboard/settings/`
- Delete: `src/components/auth/ProtectedRoute.tsx`

**Interfaces:**
- Consumes: `useCreateProduct`, `useUpdateProduct`, `useProductCategories` from `@/hooks/useQueries` (kept, trimmed further in Task 5); `ProductMediaUpload`, `ProductMedia` from `@/components/ui/product-media-upload` (kept); `useAuth` from `@/contexts/AuthContext`.
- Produces: `ProductFormModal` exports `default function ProductFormModal({ open, editingProduct, onClose }: { open: boolean; editingProduct: Product | null; onClose: () => void })` where `Product` is imported from `@/types/database`. `ProductsTab` (unchanged) still receives `onAddProduct: () => void` and `onEditProduct: (product) => void` props, now wired to open/close `ProductFormModal` state in `dashboard/page.tsx`.

- [ ] **Step 1: Create `ProductFormModal.tsx` — the Add/Edit Product form only**

This is `DashboardModals.tsx`'s product modal (lines 460-662 of the original), with the Customer and Service Ticket modals dropped, `useCreateCustomer`/`useCreateServiceTicket` dropped, and the `company_settings` query replaced by a hardcoded `'SLE'` currency (that table is dropped in Task 7).

```tsx
"use client";

import { useState, useEffect } from "react";
import { X, Add, Edit } from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProductMediaUpload, ProductMedia } from "@/components/ui/product-media-upload";
import { useCreateProduct, useUpdateProduct, useProductCategories } from "@/hooks/useQueries";
import { Product } from "@/types/database";

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
}

export default function ProductFormModal({ open, editingProduct, onClose }: ProductFormModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category_id: "",
    price: "",
    cost_price: "",
    stock_quantity: "",
    min_stock_level: "",
    description: ""
  });

  const [productMedia, setProductMedia] = useState<ProductMedia[]>([]);

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const { data: categories = [] } = useProductCategories();

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        sku: editingProduct.sku || "",
        category_id: editingProduct.category_id,
        price: editingProduct.price.toString(),
        cost_price: editingProduct.cost_price?.toString() || "",
        stock_quantity: editingProduct.stock_quantity.toString(),
        min_stock_level: editingProduct.min_stock_level.toString(),
        description: editingProduct.description || ""
      });

      if (editingProduct.image_urls && editingProduct.image_urls.length > 0) {
        setProductMedia(editingProduct.image_urls.map((url, index) => ({
          id: `existing-${index}`,
          url,
          type: 'image' as const,
          alt: `${editingProduct.name} image ${index + 1}`,
          isPrimary: url === editingProduct.primary_image_url || index === 0
        })));
      } else {
        setProductMedia([]);
      }
    } else {
      setFormData({
        name: "",
        sku: "",
        category_id: "",
        price: "",
        cost_price: "",
        stock_quantity: "",
        min_stock_level: "",
        description: ""
      });
      setProductMedia([]);
    }
  }, [editingProduct]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleClose = () => {
    setProductMedia([]);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      sku: formData.sku,
      category_id: formData.category_id,
      price: parseFloat(formData.price),
      cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null,
      stock_quantity: parseInt(formData.stock_quantity),
      min_stock_level: parseInt(formData.min_stock_level),
      description: formData.description || null,
      status: 'active' as const,
      weight_kg: null,
      dimensions_cm: null,
      warranty_months: null,
      supplier_info: null,
      image_urls: productMedia.filter(m => m.type === 'image').map(m => m.url),
      primary_image_url: productMedia.find(m => m.type === 'image')?.url || null,
      video_urls: productMedia.filter(m => m.type === 'video').map(m => m.url),
      media_metadata: null,
    };

    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({ id: editingProduct.id, updates: payload });
      } else {
        await createProduct.mutateAsync(payload);
      }
      handleClose();
    } catch {
      // Handle error silently — mirrors existing repo convention.
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
              {editingProduct ? (
                <Edit className="w-4 h-4 text-orange-600" />
              ) : (
                <Add className="w-4 h-4 text-orange-600" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {editingProduct ? "Update product information" : "Create a new product listing"}
              </p>
            </div>
          </div>
          <Button variant="ghost" onClick={handleClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="e.g., Solar Panel X1-500W"
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => handleInputChange("sku", e.target.value)}
                placeholder="e.g., SP-X1-500W"
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category_id">Category</Label>
              <select
                id="category_id"
                value={formData.category_id}
                onChange={(e) => handleInputChange("category_id", e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                required
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price (NLe)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">NLe</span>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleInputChange("price", e.target.value)}
                  placeholder="0.00"
                  className="pl-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cost_price">Cost Price (NLe)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">NLe</span>
                <Input
                  id="cost_price"
                  type="number"
                  step="0.01"
                  value={formData.cost_price}
                  onChange={(e) => handleInputChange("cost_price", e.target.value)}
                  placeholder="0.00"
                  className="pl-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stock_quantity">Stock Quantity</Label>
              <Input
                id="stock_quantity"
                type="number"
                value={formData.stock_quantity}
                onChange={(e) => handleInputChange("stock_quantity", e.target.value)}
                placeholder="0"
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="min_stock_level">Min Stock Level</Label>
              <Input
                id="min_stock_level"
                type="number"
                value={formData.min_stock_level}
                onChange={(e) => handleInputChange("min_stock_level", e.target.value)}
                placeholder="0"
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Describe the product features, specifications, and benefits..."
              rows={4}
              className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
            />
          </div>

          <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="space-y-2">
              <Label className="text-lg font-medium">Product Media</Label>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Upload images and videos for your product. First image will be the primary image.
              </p>
            </div>

            <ProductMediaUpload
              onMediaChange={setProductMedia}
              initialMedia={editingProduct ?
                (editingProduct.image_urls?.map((url, index) => ({
                  id: `existing-${index}`,
                  url,
                  type: 'image' as const,
                  alt: `${editingProduct.name} image ${index + 1}`,
                  isPrimary: url === editingProduct.primary_image_url || index === 0
                })) || []) : []
              }
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="outline" onClick={handleClose} className="border-gray-200 dark:border-gray-700">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createProduct.isPending || updateProduct.isPending}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              {createProduct.isPending || updateProduct.isPending
                ? (editingProduct ? "Updating..." : "Adding...")
                : (editingProduct ? "Update Product" : "Add Product")
              }
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Rewrite `src/components/dashboard/DashboardHeader.tsx`**

```tsx
"use client";

import { Sun, Package, Image as ImageIcon, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface DashboardHeaderProps {
  activeTab: 'products' | 'portfolio';
  onTabChange: (tabId: 'products' | 'portfolio') => void;
}

const tabs = [
  { id: 'products' as const, label: 'Products', icon: Package },
  { id: 'portfolio' as const, label: 'Portfolio', icon: ImageIcon },
];

export default function DashboardHeader({ activeTab, onTabChange }: DashboardHeaderProps) {
  const { signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/auth/login');
  };

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-sm">
          <Sun className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight">
            Ekhlas <span className="text-orange-500">Solar</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">Admin</p>
        </div>
      </div>

      <div className="flex items-center space-x-1 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl p-1.5 backdrop-blur-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`relative px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? "text-orange-600 bg-white dark:bg-gray-700 shadow-sm"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700/50"
            }`}
          >
            <div className="flex items-center space-x-2">
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </div>
          </button>
        ))}
      </div>

      <button
        onClick={handleSignOut}
        className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm"
        title="Sign out"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Rewrite `src/app/dashboard/page.tsx`**

```tsx
"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

import DashboardHeader from '@/components/dashboard/DashboardHeader';
import ProductsTab from '@/components/dashboard/ProductsTab';
import PortfolioTab from '@/components/dashboard/PortfolioTab';
import ProductFormModal from '@/components/dashboard/ProductFormModal';
import { Product } from '@/types/database';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'products' | 'portfolio'>('products');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Checking authentication...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardHeader activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="mt-8">
          {activeTab === 'products' ? (
            <ProductsTab
              onAddProduct={() => setShowProductForm(true)}
              onEditProduct={(product) => {
                setEditingProduct(product);
                setShowProductForm(true);
              }}
            />
          ) : (
            <PortfolioTab />
          )}
        </div>

        <ProductFormModal
          open={showProductForm}
          editingProduct={editingProduct}
          onClose={() => {
            setShowProductForm(false);
            setEditingProduct(null);
          }}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Delete the retired dashboard components, sub-pages, and `ProtectedRoute`**

```bash
rm src/components/dashboard/DashboardModals.tsx
rm src/components/dashboard/OverviewTab.tsx
rm src/components/dashboard/CustomersTab.tsx
rm src/components/dashboard/OrdersTab.tsx
rm src/components/dashboard/InvoicesTab.tsx
rm src/components/dashboard/ServiceTicketsTab.tsx
rm src/components/dashboard/MaintenanceTab.tsx
rm src/components/dashboard/MaintenanceManagement.tsx
rm src/components/dashboard/MaintenanceRecords.tsx
rm src/components/dashboard/CustomerChart.tsx
rm src/components/dashboard/ProductChart.tsx
rm src/components/dashboard/RevenueChart.tsx
rm src/components/dashboard/NotificationPanel.tsx
rm src/components/dashboard/SearchModal.tsx
rm src/components/dashboard/FloatingActionButton.tsx
rm src/components/dashboard/QuickActionsPanel.tsx
rm src/components/dashboard/RecentActivityFeed.tsx
rm src/components/dashboard/Breadcrumbs.tsx
rm src/components/dashboard/EmptyState.tsx
rm -rf src/app/dashboard/customers src/app/dashboard/orders "src/app/dashboard/products/[id]" src/app/dashboard/tickets src/app/dashboard/settings
rm src/components/auth/ProtectedRoute.tsx
```

- [ ] **Step 5: Verify nothing still imports the deleted components**

Run: `grep -rln "OverviewTab\|CustomersTab\|OrdersTab\|InvoicesTab\|ServiceTicketsTab\|MaintenanceTab\|MaintenanceManagement\|MaintenanceRecords\|CustomerChart\|ProductChart\|RevenueChart\|NotificationPanel\|SearchModal\|FloatingActionButton\|QuickActionsPanel\|RecentActivityFeed\|Breadcrumbs\|EmptyState\|DashboardModals\|ProtectedRoute" src --include="*.tsx" --include="*.ts"`
Expected: no output.

- [ ] **Step 6: Typecheck and manually verify the new dashboard**

Run: `npx tsc --noEmit` — expected: no errors.
Run: `npm run dev`, log in, visit `/dashboard` — confirm two tabs (Products, Portfolio), the Products tab's "Add Product" button opens `ProductFormModal`, saving a product works end-to-end, and Portfolio tab renders `PortfolioTab` unchanged.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Rebuild /dashboard around Products + Portfolio only

Extracts the Add/Edit Product form out of DashboardModals into its
own ProductFormModal, rewrites the dashboard shell to two tabs with a
plain session check, and deletes every retired admin feature."
```

---

### Task 5: Delete orphaned hooks/services/types and trim shared files

**Files:**
- Delete: `src/hooks/useAdvancedFeatures.ts`, `src/hooks/useNotifications.ts`, `src/hooks/useSearch.ts`, `src/hooks/useUserRole.ts`
- Delete: `src/services/notificationService.ts`, `src/services/searchService.ts`, `src/services/currencyService.ts`
- Delete: `src/types/notifications.ts`, `src/schemas/forms.ts`, `src/components/ui/icons.tsx`
- Modify: `src/services/api.ts` (trim to `ProductService` only, drop the two unused methods `getStockMovements`/`getLowStockProducts`)
- Modify: `src/hooks/useQueries.ts` (trim to the 9 product/category hooks)
- Modify: `src/types/database.ts` (trim to `Product`/`ProductCategory` only)

**Interfaces:**
- Consumes: nothing new.
- Produces: `services/api.ts` exports only `ProductService` with `getAll`, `getById`, `create`, `update`, `delete`, `getCategories`, `createCategory`, `updateCategory`, `deleteCategory`. `hooks/useQueries.ts` exports only `useProducts`, `useProduct`, `useProductCategories`, `useCreateCategory`, `useUpdateCategory`, `useDeleteCategory`, `useCreateProduct`, `useUpdateProduct`, `useDeleteProduct`. `types/database.ts` exports only `Product`, `ProductCategory`.

- [ ] **Step 1: Delete the now-orphaned hooks, services, and types**

By this point in the plan, none of these has any remaining consumer (verified below).

```bash
rm src/hooks/useAdvancedFeatures.ts src/hooks/useNotifications.ts src/hooks/useSearch.ts src/hooks/useUserRole.ts
rm src/services/notificationService.ts src/services/searchService.ts src/services/currencyService.ts
rm src/types/notifications.ts src/schemas/forms.ts src/components/ui/icons.tsx
```

- [ ] **Step 2: Trim `src/services/api.ts` to just `ProductService`**

Replace the import block (currently lines 1-32) with:

```ts
import { supabase } from '@/lib/supabase'
import { Product, ProductCategory } from '@/types/database'
```

Then delete everything from the blank line right after `deleteCategory`'s closing brace (originally line 129, right before the `// Get stock movements for a specific product` comment) through the end of the file, and close the class immediately after `deleteCategory`. The two dropped methods (`getStockMovements`, `getLowStockProducts`) and all twelve other service classes (`CustomerService` through `NotificationService`) have zero remaining consumers, confirmed by grep during planning.

The file should end with:

```ts
  static async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase
      .from('product_categories')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}
```

- [ ] **Step 3: Trim `src/hooks/useQueries.ts` to the product/category hooks**

Delete everything from the `// Customer Queries` comment (originally line 98) through the end of the file — this removes `useCustomers`, `useCustomer`, `useCreateCustomer`, `useUpdateCustomer`, `useDeleteCustomer`, `useOrders`, `useOrder`, `useCreateOrder`, `useUpdateOrder`, `useDeleteOrder`, `useDashboardOverview`, `useRevenueData`, `useCustomerAnalytics`, `useProductPerformance`. Keep lines 1-96 (imports through `useDeleteProduct`) unchanged, and update the top import line to drop now-unused types:

```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ProductService } from '@/services/api'
import { Product, ProductCategory } from '@/types/database'
```

- [ ] **Step 4: Trim `src/types/database.ts` to `Product`/`ProductCategory`**

Keep only the `Product` interface (originally lines 3-24) and `ProductCategory` interface (originally lines 26-32). Delete everything from `Customer` (originally line 34) through the end of the file (`ActivityLog`).

- [ ] **Step 5: Verify nothing still references the deleted/removed symbols**

Run: `grep -rn "useAdvancedFeatures\|useNotifications\|useSearch\b\|useUserRole\|notificationService\|searchService\|currencyService\|types/notifications\|schemas/forms\|components/ui/icons" src --include="*.tsx" --include="*.ts"`
Expected: no output.

Run: `grep -rn "CustomerService\|OrderService\|SolarSystemService\|AnalyticsService\|ServiceTicketService\|CustomerPortalService\|CustomerAnalyticsService\|MaintenanceService\|MonitoringService\|BillingService\|UserService\|NotificationService" src --include="*.tsx" --include="*.ts"`
Expected: no output (these are the deleted service classes' names).

Run: `grep -rn "import.*from '@/types/database'" src --include="*.tsx" --include="*.ts"`
Expected: only imports of `Product`, `ProductCategory`, and `DatabaseProduct` (a local alias) — confirm none import `Customer`, `Order`, `SolarSystem`, etc.

- [ ] **Step 6: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors. This is the strongest signal this trim was done correctly, since any leftover reference to a deleted type/service/hook will surface as a type error here.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Delete orphaned hooks/services/types; trim api.ts, useQueries.ts, database.ts to products only

services/api.ts drops from 13 service classes to just ProductService
(also removing two already-dead methods, getStockMovements and
getLowStockProducts — nothing called them). useQueries.ts and
types/database.ts are trimmed to match."
```

---

### Task 6: Harden `middleware.ts` with real session verification

**Files:**
- Modify: `middleware.ts` (project root)
- Modify: `package.json` (add `@supabase/ssr`)

**Interfaces:**
- Consumes: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` env vars (already required elsewhere in the app).
- Produces: nothing later tasks depend on.

- [ ] **Step 1: Install `@supabase/ssr`**

```bash
npm install @supabase/ssr
```

- [ ] **Step 2: Replace `middleware.ts` with real session verification**

The current file's `STRICT_SECURITY_MODE = false` means it only checks for the *presence* of some cookie, not a real session — and its matcher still references the now-deleted `/customer-portal`. Replace the whole file:

```ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith('/dashboard')) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    const url = new URL('/auth/login', request.url);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
```

- [ ] **Step 3: Verify the matcher no longer references deleted routes**

Run: `grep -n "customer-portal\|STRICT_SECURITY_MODE" middleware.ts`
Expected: no output.

- [ ] **Step 4: Typecheck and manually verify session gating**

Run: `npx tsc --noEmit` — expected: no errors.
Run: `npm run dev` in one terminal. In a private/incognito browser window (no session), visit `/dashboard` directly — confirm it redirects to `/auth/login`. Then log in and visit `/dashboard` — confirm it loads normally.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Harden middleware to verify real Supabase sessions for /dashboard

Replaces the cookie-presence heuristic (STRICT_SECURITY_MODE=false,
which didn't actually check anything) with a real server-side session
check via @supabase/ssr, and narrows the matcher to /dashboard only."
```

---

### Task 7: Database migration to drop retired tables

**Files:**
- Create: `database/retire_legacy_tables.sql`

**Interfaces:**
- Consumes: nothing (standalone SQL file).
- Produces: nothing later tasks depend on. This file is **not executed automatically** — per this repo's existing convention (no migration framework), it must be run manually in the Supabase SQL editor.

- [ ] **Step 1: Write the migration file**

```sql
-- =====================================================
-- Retire Legacy Tables Migration
-- Drops every table tied to the retired customer portal,
-- order/checkout flow, maintenance, analytics, tickets,
-- notifications, and multi-role auth system.
--
-- Run this manually in the Supabase SQL editor. CASCADE is
-- used because these tables have foreign-key relationships
-- to each other (e.g. orders -> customers) — CASCADE also
-- drops any dependent views/constraints on them, which is
-- intended here since the whole subsystem is being removed.
--
-- Kept, untouched: products, product_categories,
-- portfolio_projects, portfolio_features, portfolio_testimonials.
-- =====================================================

DROP TABLE IF EXISTS order_status_history CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS maintenance_records CASCADE;
DROP TABLE IF EXISTS customer_portal_accounts CASCADE;
DROP TABLE IF EXISTS solar_systems CASCADE;
DROP TABLE IF EXISTS customer_analytics CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS revenue_tracking CASCADE;
DROP TABLE IF EXISTS product_performance CASCADE;
DROP TABLE IF EXISTS product_stock_movements CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS system_alerts CASCADE;
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS system_logs CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;
DROP TABLE IF EXISTS user_preferences CASCADE;
DROP TABLE IF EXISTS company_settings CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Verify: these should all return 0 rows (table no longer exists).
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN (
  'order_status_history', 'order_items', 'orders', 'maintenance_records',
  'customer_portal_accounts', 'solar_systems', 'customer_analytics', 'customers',
  'revenue_tracking', 'product_performance', 'product_stock_movements',
  'notifications', 'system_alerts', 'activity_logs', 'system_logs',
  'user_sessions', 'user_preferences', 'company_settings', 'users'
);

-- Verify these five remain untouched:
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN (
  'products', 'product_categories', 'portfolio_projects',
  'portfolio_features', 'portfolio_testimonials'
);
```

- [ ] **Step 2: Note this requires manual execution**

This step has no automated verification — running it against a live Supabase project is the user's action to take (per this repo's existing convention: SQL files are applied manually in the Supabase SQL editor, confirmed by `database/README.md`'s own setup instructions). Do not attempt to execute this against any database from within this plan.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add migration to drop tables for retired features

Manual SQL file (matching this repo's existing convention) that drops
the 18 tables tied to customers/orders/maintenance/analytics/tickets/
notifications/multi-role auth, keeping only products, product
categories, and the three portfolio tables."
```

---

### Task 8: Rebrand to Ekhlas Solar

**Files:**
- Modify: `src/app/layout.tsx` (metadata)
- Modify: `src/components/ui/stacked-circular-footer.tsx` (brand name, phone, address, remove email card, copyright)
- Modify: `src/components/ui/tubelight-navbar.tsx` (brand name)
- Modify: `src/components/sections/ContactSection.tsx` (brand-adjacent contact details: phone, WhatsApp links, address, remove email card)
- Modify: `src/app/auth/forgot-password/page.tsx` (copyright line)

**Interfaces:**
- Consumes: nothing.
- Produces: nothing later tasks depend on.

- [ ] **Step 1: Update page metadata in `src/app/layout.tsx`**

```tsx
export const metadata: Metadata = {
  title: "Ekhlas Solar",
  description: "Solar & electrical installation services in Freetown, Sierra Leone.",
};
```

- [ ] **Step 2: Rebrand `src/components/ui/stacked-circular-footer.tsx`**

Replace the brand heading (currently `UPS Systems <span className="text-orange-400">Rescue</span>`):

```tsx
Ekhlas <span className="text-orange-400">Solar</span>
```

Replace the company description paragraph directly below it (currently "Leading solar energy solutions with over 25 years of experience...") with:

```tsx
Solar & electrical installations in Freetown, Sierra Leone — professional,
reliable service from Ekhlas Solar & Electrical Installations Company.
```

Replace the Phone contact card's number (`+232 74 762 243`) with `+232 77 593 479`.

Delete the entire Email contact card block (the `<div>` containing the `Email` icon, "Email" label, and the two email address lines) — no email is published.

Replace the Address contact card's two lines (`3 Benjamin Lane` / `Freetown, Sierra Leone`) with:

```tsx
<div className="text-xs sm:text-sm text-white/70">13A Sander Street, Middle Floor</div>
<div className="text-xs sm:text-sm text-white/70">Freetown, Sierra Leone</div>
```

Replace the copyright line:

```tsx
© 2026 Ekhlas Solar & Electrical Installations Company. All rights reserved.
```

Note the footer's contact grid is `lg:grid-cols-4` (four cards); after removing the Email card, three cards (Phone, Address, Hours) remain — leave the grid class as-is, it reflows fine with three items.

- [ ] **Step 3: Rebrand `src/components/ui/tubelight-navbar.tsx`**

Replace the brand heading (currently `UPS Systems <span className="text-orange-400">Rescue</span>`):

```tsx
Ekhlas <span className="text-orange-400">Solar</span>
```

- [ ] **Step 4: Update contact details in `src/components/sections/ContactSection.tsx`**

Replace both WhatsApp API URLs (`https://wa.me/23274762243?text=...`) with `https://wa.me/23277593479?text=...` — there are two occurrences: the form-submit handler and the "Chat on WhatsApp" button's `onClick`.

Replace the displayed phone number `+232 74 762 243` — there are two occurrences: the "Phone" contact-info card and the "Emergency Service" card.

Delete the entire "Email" contact-info block (the `<div>` containing the `Email` icon, "Email" label, and the two email address lines).

Replace the Address card's two lines (`3 Benjamin Lane` / `Freetown, Sierra Leone`) with:

```tsx
<div className="text-sm sm:text-base text-white/70">13A Sander Street, Middle Floor</div>
<div className="text-sm sm:text-base text-white/70">Freetown, Sierra Leone</div>
```

- [ ] **Step 5: Update the copyright line in `src/app/auth/forgot-password/page.tsx`**

Replace `© 2024 UPS Systems Rescue. All rights reserved.` with `© 2026 Ekhlas Solar & Electrical Installations Company. All rights reserved.`

- [ ] **Step 6: Verify no old brand name or placeholder contact info remains**

Run: `grep -rn "UPS Systems\|upssystemsrescue\|74 762 243\|74762243\|3 Benjamin Lane" src`
Expected: no output.

- [ ] **Step 7: Typecheck and manually verify the rebrand**

Run: `npx tsc --noEmit` — expected: no errors.
Run: `npm run dev`, visit `/` and `/portfolio` and `/shop` — confirm the nav and footer show "Ekhlas Solar", the footer shows the Freetown address and +232 77 593 479 with no email card, and the "Chat on WhatsApp" button on the contact section opens `wa.me/23277593479`.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Rebrand to Ekhlas Solar & Electrical Installations Company

Replaces UPS Systems Rescue branding and placeholder contact details
(phone, address, email) with the real business details across the
footer, navbar, contact section, and auth pages. Color system is
unchanged — the existing orange accent already fits the new logo."
```

---

### Task 9: Documentation cleanup

**Files:**
- Create: `docs/archive/` (directory)
- Move: `MAINTENANCE_INTEGRATION.md`, `NEXT_STEPS.md`, `IMPLEMENTATION_STATUS.md`, `INTEGRATION_STATUS.md` → `docs/archive/`
- Modify: `DESIGN_SYSTEM_MEMORY.md` (update reference file pointers)
- Modify: `README.md` (rewrite for new scope/brand)
- Modify: `CLAUDE.md` (update architecture section to match the new reality)

**Interfaces:**
- Consumes: nothing.
- Produces: nothing.

- [ ] **Step 1: Archive obsolete planning docs**

```bash
mkdir -p docs/archive
git mv MAINTENANCE_INTEGRATION.md docs/archive/
git mv NEXT_STEPS.md docs/archive/
git mv IMPLEMENTATION_STATUS.md docs/archive/
git mv INTEGRATION_STATUS.md docs/archive/
```

- [ ] **Step 2: Update `DESIGN_SYSTEM_MEMORY.md`'s reference section**

Find the "Reference Files" section near the end (currently pointing at `dashboard/settings/page.tsx`, which is deleted) and replace it with:

```markdown
## 📚 **Reference Files:**

- **Products Tab**: `src/components/dashboard/ProductsTab.tsx` - Source of truth for dashboard design
- **Portfolio Tab**: `src/components/dashboard/PortfolioTab.tsx` - Example of correct implementation
- **Product Form Modal**: `src/components/dashboard/ProductFormModal.tsx` - Modal styling reference
```

- [ ] **Step 3: Rewrite `README.md`**

```markdown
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
```

- [ ] **Step 4: Update `CLAUDE.md`'s architecture section**

Read the current `CLAUDE.md` and rewrite the "Architecture" section to reflect the new reality: three route realms become "public site (`/`, `/portfolio`, `/shop` — catalog only) + `/dashboard` (single admin login, Products + Portfolio tabs only)"; remove the "Auth & authorization — important gotcha" section's description of the old multi-role system (now: single shared admin, real middleware session check); update the "Data layer" section to note `services/api.ts` now contains only `ProductService`; update "Database" section to mention `retire_legacy_tables.sql` and the final 5-table schema; keep the "Design system conventions" section as-is (still accurate). Update the "Commands" section's env var list to remove `SUPABASE_SERVICE_ROLE_KEY` (no longer used — the admin-user-creation route that needed it is deleted).

- [ ] **Step 5: Verify no dangling doc references**

Run: `grep -rln "dashboard/settings\|SUPABASE_SERVICE_ROLE_KEY" *.md CLAUDE.md`
Expected: no output (or only in `docs/archive/` files, which are historical and left as-is).

- [ ] **Step 6: Final full build check**

Run: `npm run build`
Expected: build succeeds with no errors. This is the comprehensive integration check for the entire plan — if anything was missed across all nine tasks, it surfaces here.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Clean up docs: archive obsolete plans, rewrite README, update CLAUDE.md

Archives docs describing now-retired features, rewrites README for
the new scope and brand, and updates CLAUDE.md's architecture section
to match the simplified codebase."
```
