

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
  primary_image_url: string | null
  video_urls: string[] | null
  media_metadata: any | null
  created_at: string
  updated_at: string
}

export interface ProductCategory {
  id: string
  name: string
  description: string | null
  parent_id: string | null
  created_at: string
}
