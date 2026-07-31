# UPS Systems Rescue - Database Integration Plan

## Overview
This document outlines the step-by-step plan to integrate your existing dashboard components with the Supabase PostgreSQL database, replacing mock data with real database queries.

## Phase 1: Environment Setup & Database Connection

### 1.1 Install Required Dependencies
```bash
npm install @supabase/supabase-js
npm install @tanstack/react-query  # For data fetching and caching
npm install react-hook-form        # For form handling
npm install zod                     # For data validation
```

### 1.2 Create Supabase Client Configuration
Create `src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### 1.3 Environment Variables
Add to `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Phase 2: Data Layer Implementation

### 2.1 Create Database Types
Create `src/types/database.ts`:
```typescript
export interface Product {
  id: string
  sku: string
  name: string
  category_id: string
  description: string | null
  price: number
  cost_price: number | null
  stock_quantity: number
  min_stock_level: number
  status: 'active' | 'inactive' | 'out_of_stock'
  weight_kg: number | null
  dimensions_cm: string | null
  warranty_months: number | null
  supplier_info: string | null
  image_urls: string[] | null
  created_at: string
  updated_at: string
}

export interface Customer {
  id: string
  customer_code: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  address: string | null
  city: string | null
  state: string | null
  zip_code: string | null
  country: string
  status: 'active' | 'inactive' | 'pending'
  customer_type: 'residential' | 'commercial' | 'industrial'
  source: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  order_number: string
  customer_id: string
  order_type: 'sale' | 'installation' | 'maintenance' | 'consultation'
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  subtotal: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  payment_status: 'pending' | 'paid' | 'partial' | 'failed'
  payment_method: string | null
  shipping_address: string | null
  billing_address: string | null
  notes: string | null
  created_by: string
  created_at: string
  updated_at: string
}

export interface SolarSystem {
  id: string
  customer_id: string
  system_type: string
  capacity_kw: number
  battery_capacity_kwh: number | null
  panel_count: number | null
  inverter_type: string | null
  installation_date: string
  warranty_expiry: string | null
  status: 'operational' | 'maintenance' | 'offline' | 'decommissioned'
  location_details: string | null
  system_notes: string | null
  created_at: string
  updated_at: string
}
```

### 2.2 Create API Service Layer
Create `src/services/api.ts`:
```typescript
import { supabase } from '@/lib/supabase'
import { Product, Customer, Order, SolarSystem } from '@/types/database'

export class ProductService {
  static async getAll(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*, product_categories(name)')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*, product_categories(name)')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  static async create(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async update(id: string, updates: Partial<Product>): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

export class CustomerService {
  static async getAll(): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*, solar_systems(*)')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getById(id: string): Promise<Customer | null> {
    const { data, error } = await supabase
      .from('customers')
      .select('*, solar_systems(*), orders(*)')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  static async create(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .insert(customer)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async update(id: string, updates: Partial<Customer>): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

export class OrderService {
  static async getAll(): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*, customers(first_name, last_name, email), order_items(*)')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getById(id: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from('orders')
      .select('*, customers(*), order_items(*, products(*))')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  static async create(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .insert(order)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async update(id: string, updates: Partial<Order>): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

export class AnalyticsService {
  static async getDashboardOverview() {
    const { data, error } = await supabase
      .from('dashboard_overview')
      .select('*')
      .single()
    
    if (error) throw error
    return data
  }

  static async getRevenueData(months: number = 12) {
    const { data, error } = await supabase
      .from('revenue_tracking')
      .select('*')
      .order('date', { ascending: true })
      .limit(months)
    
    if (error) throw error
    return data || []
  }

  static async getCustomerAnalytics() {
    const { data, error } = await supabase
      .from('customer_analytics')
      .select('*, customers(first_name, last_name, email)')
      .order('total_spent', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getProductPerformance() {
    const { data, error } = await supabase
      .from('product_performance')
      .select('*, products(name, sku)')
      .order('total_revenue', { ascending: false })
    
    if (error) throw error
    return data || []
  }
}
```

## Phase 3: React Query Integration

### 3.1 Create Query Hooks
Create `src/hooks/useQueries.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ProductService, CustomerService, OrderService, AnalyticsService } from '@/services/api'

// Product Queries
export const useProducts = () => {
  return useQuery({
    queryKey: ['products'],
    queryFn: ProductService.getAll,
  })
}

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ['products', id],
    queryFn: () => ProductService.getById(id),
    enabled: !!id,
  })
}

export const useCreateProduct = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ProductService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export const useUpdateProduct = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Product> }) =>
      ProductService.update(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['products', id] })
    },
  })
}

export const useDeleteProduct = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ProductService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

// Customer Queries
export const useCustomers = () => {
  return useQuery({
    queryKey: ['customers'],
    queryFn: CustomerService.getAll,
  })
}

export const useCustomer = (id: string) => {
  return useQuery({
    queryKey: ['customers', id],
    queryFn: () => CustomerService.getById(id),
    enabled: !!id,
  })
}

// Order Queries
export const useOrders = () => {
  return useQuery({
    queryKey: ['orders'],
    queryFn: OrderService.getAll,
  })
}

export const useOrder = (id: string) => {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => OrderService.getById(id),
    enabled: !!id,
  })
}

// Analytics Queries
export const useDashboardOverview = () => {
  return useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: AnalyticsService.getDashboardOverview,
  })
}

export const useRevenueData = (months: number = 12) => {
  return useQuery({
    queryKey: ['analytics', 'revenue', months],
    queryFn: () => AnalyticsService.getRevenueData(months),
  })
}

export const useCustomerAnalytics = () => {
  return useQuery({
    queryKey: ['analytics', 'customers'],
    queryFn: AnalyticsService.getCustomerAnalytics,
  })
}

export const useProductPerformance = () => {
  return useQuery({
    queryKey: ['analytics', 'products'],
    queryFn: AnalyticsService.getProductPerformance,
  })
}
```

## Phase 4: Component Integration

### 4.1 Update ProductsTab Component
```typescript
// src/components/dashboard/ProductsTab.tsx
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/useQueries'

export default function ProductsTab({ onAddProduct }: ProductsTabProps) {
  const { data: products, isLoading, error } = useProducts()
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const deleteProduct = useDeleteProduct()

  // Replace mock data with real data
  if (isLoading) return <LoadingSkeleton />
  if (error) return <div>Error loading products: {error.message}</div>

  // Update your existing component logic to use the real data
  // ...
}
```

### 4.2 Update OverviewTab Component
```typescript
// src/components/dashboard/OverviewTab.tsx
import { useDashboardOverview, useRevenueData, useCustomerAnalytics, useProductPerformance } from '@/hooks/useQueries'

export default function OverviewTab() {
  const { data: overview } = useDashboardOverview()
  const { data: revenueData } = useRevenueData(12)
  const { data: customerAnalytics } = useCustomerAnalytics()
  const { data: productPerformance } = useProductPerformance()

  // Update stats to use real data
  const stats = [
    {
      label: "Total Revenue",
      value: `$${overview?.monthly_revenue?.toLocaleString() || '0'}`,
      // ... rest of stats
    },
    // ... other stats
  ]

  // Update charts to use real data
  // ...
}
```

### 4.3 Update RevenueChart Component
```typescript
// src/components/dashboard/RevenueChart.tsx
import { useRevenueData } from '@/hooks/useQueries'

export default function RevenueChart() {
  const { data: revenueData, isLoading } = useRevenueData(12)

  if (isLoading) return <div>Loading...</div>

  const chartData = {
    labels: revenueData?.map(item => new Date(item.date).toLocaleDateString('en-US', { month: 'short' })) || [],
    datasets: [{
      label: "Revenue",
      data: revenueData?.map(item => item.revenue_amount) || [],
      // ... rest of chart config
    }]
  }

  // ... rest of component
}
```

## Phase 5: Form Integration

### 5.1 Create Form Schemas
Create `src/schemas/forms.ts`:
```typescript
import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  category_id: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be positive'),
  stock_quantity: z.number().min(0, 'Stock quantity must be positive'),
  min_stock_level: z.number().min(0, 'Minimum stock level must be positive'),
  weight_kg: z.number().optional(),
  warranty_months: z.number().optional(),
  supplier_info: z.string().optional(),
})

export const customerSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip_code: z.string().optional(),
  customer_type: z.enum(['residential', 'commercial', 'industrial']),
  source: z.string().optional(),
  notes: z.string().optional(),
})

export const orderSchema = z.object({
  customer_id: z.string().min(1, 'Customer is required'),
  order_type: z.enum(['sale', 'installation', 'maintenance', 'consultation']),
  subtotal: z.number().min(0, 'Subtotal must be positive'),
  tax_amount: z.number().min(0, 'Tax amount must be positive'),
  discount_amount: z.number().min(0, 'Discount amount must be positive'),
  total_amount: z.number().min(0, 'Total amount must be positive'),
  payment_method: z.string().optional(),
  notes: z.string().optional(),
})
```

### 5.2 Update Forms with React Hook Form
```typescript
// Example: Product Form
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { productSchema, type ProductFormData } from '@/schemas/forms'

export function ProductForm({ product, onSubmit }: ProductFormProps) {
  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: product || {
      name: '',
      category_id: '',
      description: '',
      price: 0,
      stock_quantity: 0,
      min_stock_level: 5,
    }
  })

  const handleSubmit = form.handleSubmit((data) => {
    onSubmit(data)
  })

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  )
}
```

## Phase 6: Real-time Updates (Optional)

### 6.1 Supabase Realtime Integration
```typescript
// src/hooks/useRealtime.ts
import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useQueryClient } from '@tanstack/react-query'

export function useRealtimeUpdates() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const channel = supabase
      .channel('table-db-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'products' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['products'] })
        }
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'customers' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['customers'] })
        }
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['orders'] })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [queryClient])
}
```

## Phase 7: Testing & Validation

### 7.1 Test Database Connections
```typescript
// Test script
import { supabase } from '@/lib/supabase'

async function testConnection() {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .limit(1)
    
    if (error) {
      console.error('Database connection failed:', error)
    } else {
      console.log('Database connection successful:', data)
    }
  } catch (err) {
    console.error('Connection test failed:', err)
  }
}
```

### 7.2 Validate Data Flow
- Test CRUD operations for each entity
- Verify analytics data is accurate
- Check form submissions and validation
- Test real-time updates (if implemented)

## Implementation Timeline

### Week 1: Setup & Foundation
- Install dependencies
- Configure Supabase client
- Create database types and services

### Week 2: Core Integration
- Implement React Query hooks
- Update ProductsTab component
- Test basic CRUD operations

### Week 3: Analytics & Charts
- Update OverviewTab component
- Integrate RevenueChart, CustomerChart, ProductChart
- Test analytics data flow

### Week 4: Forms & Validation
- Implement form schemas
- Update all forms with React Hook Form
- Test form submissions

### Week 5: Testing & Optimization
- Comprehensive testing
- Performance optimization
- Real-time updates (optional)

## Success Metrics

- ✅ All dashboard components display real data
- ✅ CRUD operations work for all entities
- ✅ Analytics charts show accurate information
- ✅ Forms submit data to database
- ✅ Real-time updates work (if implemented)
- ✅ Performance is acceptable (< 2s load times)

## Troubleshooting Common Issues

### Database Connection Issues
- Verify environment variables
- Check Supabase project settings
- Ensure RLS policies are configured correctly

### Query Performance Issues
- Add database indexes
- Optimize queries with proper joins
- Implement pagination for large datasets

### Real-time Update Issues
- Check Supabase realtime settings
- Verify channel subscriptions
- Handle connection errors gracefully

---

**Next Steps**: Start with Phase 1 (Environment Setup) and work through each phase systematically. Test thoroughly at each stage before moving to the next phase.
