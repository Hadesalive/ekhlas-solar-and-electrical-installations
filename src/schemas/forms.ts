import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category_id: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be positive'),
  cost_price: z.number().optional(),
  stock_quantity: z.number().min(0, 'Stock quantity must be positive'),
  min_stock_level: z.number().min(0, 'Minimum stock level must be positive'),
  weight_kg: z.number().optional(),
  dimensions_cm: z.string().optional(),
  warranty_months: z.number().optional(),
  supplier_info: z.string().optional(),
  status: z.enum(['active', 'inactive', 'out_of_stock']).default('active'),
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
  country: z.string().default('USA'),
  customer_type: z.enum(['residential', 'commercial', 'industrial']).default('residential'),
  source: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['active', 'inactive', 'pending']).default('active'),
})

export const orderSchema = z.object({
  customer_id: z.string().min(1, 'Customer is required'),
  order_type: z.enum(['sale', 'installation', 'maintenance', 'consultation']).default('sale'),
  subtotal: z.number().min(0, 'Subtotal must be positive'),
  tax_amount: z.number().min(0, 'Tax amount must be positive'),
  discount_amount: z.number().min(0, 'Discount amount must be positive'),
  total_amount: z.number().min(0, 'Total amount must be positive'),
  payment_method: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']).default('pending'),
  payment_status: z.enum(['pending', 'paid', 'partial', 'failed']).default('pending'),
})

export type ProductFormData = z.infer<typeof productSchema>
export type CustomerFormData = z.infer<typeof customerSchema>
export type OrderFormData = z.infer<typeof orderSchema>
