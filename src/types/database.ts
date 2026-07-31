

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

// Extended Order interface with joined data for UI display
export interface DatabaseOrder extends Order {
  customers?: Customer
  order_items?: OrderItem[]
}

// Extended Customer interface with joined data for details page
export interface DatabaseCustomer extends Customer {
  solar_systems?: SolarSystem[]
  orders?: DatabaseOrder[]
  customer_analytics?: CustomerAnalytics
  customer_lifetime_metrics?: CustomerLifetimeMetrics
  customer_preferences?: CustomerPreferences
  customer_tags?: CustomerTagAssignment[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  service_name: string | null
  quantity: number
  unit_price: number
  total_price: number
  created_at: string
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

export interface DashboardOverview {
  active_customers: number
  pending_orders: number
  low_stock_items: number
  monthly_revenue: number
  open_tickets: number
  critical_tickets: number
  systems_needing_maintenance: number
  avg_customer_satisfaction: number
  upcoming_maintenance: number
  active_critical_alerts: number
}

export interface RevenueTracking {
  id: string
  customer_id: string
  total_revenue: number
  total_orders: number
  average_order_value: number
  created_at: string
}

export interface CustomerAnalytics {
  id: string
  customer_id: string
  total_orders: number
  total_spent: number
  first_order_date: string | null
  last_order_date: string | null
  average_order_value: number
  customer_lifetime_value: number
  created_at: string
  updated_at: string
  customers?: {
    first_name: string
    last_name: string
    email: string
    status: string
    customer_type: string
  }
}

export interface ProductPerformance {
  id: string
  product_id: string
  total_sales: number
  total_revenue: number
  total_sold: number // Alias for total_sales for backward compatibility
  average_rating: number
  review_count: number
  created_at: string
  updated_at: string
  // Joined data
  products?: {
    name: string
    sku: string
  }
}

// =====================================================
// NEW ADVANCED FEATURES INTERFACES
// =====================================================

// 1. SERVICE TICKET SYSTEM
export interface ServiceTicket {
  id: string
  ticket_number: string
  customer_id: string
  solar_system_id: string | null
  ticket_type: 'maintenance' | 'repair' | 'emergency' | 'upgrade' | 'consultation'
  priority: 'low' | 'medium' | 'high' | 'critical' | 'emergency'
  status: 'open' | 'assigned' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed'
  title: string
  description: string
  customer_notes: string | null
  internal_notes: string | null
  assigned_to: string | null
  estimated_hours: number | null
  actual_hours: number | null
  scheduled_date: string | null
  completed_date: string | null
  customer_rating: number | null
  customer_feedback: string | null
  created_at: string
  updated_at: string
  // Joined data
  customers?: {
    first_name: string
    last_name: string
    email: string
  }
  solar_systems?: {
    system_type: string
    capacity_kw: number
  }
}

export interface TicketStatusHistory {
  id: string
  ticket_id: string
  status: string
  notes: string | null
  changed_by: string | null
  created_at: string
}

export interface TicketAttachment {
  id: string
  ticket_id: string
  file_name: string
  file_url: string
  file_type: string | null
  file_size: number | null
  uploaded_by: string | null
  created_at: string
}

// 2. CUSTOMER PORTAL FEATURES
export interface CustomerPortalAccount {
  id: string
  customer_id: string
  username: string
  password_hash: string
  last_login: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  // Joined data
  customers?: {
    first_name: string
    last_name: string
    email: string
    phone?: string
    city?: string
    state?: string
  }
}

export interface CustomerPortalSession {
  id: string
  customer_id: string
  token_hash: string
  expires_at: string
  created_at: string
}

export interface CustomerPreferences {
  id: string
  customer_id: string
  notifications_email: boolean
  notifications_sms: boolean
  notifications_maintenance: boolean
  notifications_performance: boolean
  language: string
  timezone: string
  created_at: string
  updated_at: string
}

// 3. ENHANCED CUSTOMER ANALYTICS
export interface CustomerLifetimeMetrics {
  id: string
  customer_id: string
  total_revenue: number
  total_orders: number
  total_maintenance_cost: number
  total_warranty_claims: number
  customer_satisfaction_score: number | null
  retention_score: number | null
  upsell_potential: 'low' | 'medium' | 'high' | null
  risk_level: 'low' | 'medium' | 'high' | null
  last_activity_date: string | null
  created_at: string
  updated_at: string
}

export interface SolarSystemPerformance {
  id: string
  solar_system_id: string
  date: string
  energy_produced_kwh: number | null
  peak_power_kw: number | null
  efficiency_percentage: number | null
  weather_conditions: string | null
  maintenance_required: boolean
  performance_score: number | null
  created_at: string
}

export interface CustomerInteraction {
  id: string
  customer_id: string
  interaction_type: 'call' | 'email' | 'chat' | 'portal_login' | 'service_request'
  channel: string | null
  duration_minutes: number | null
  outcome: string | null
  notes: string | null
  agent_id: string | null
  created_at: string
}

export interface CustomerTag {
  id: string
  name: string
  description: string | null
  color: string | null
  created_at: string
}

export interface CustomerTagAssignment {
  id: string
  customer_id: string
  tag_id: string
  assigned_by: string | null
  assigned_at: string
  tag?: CustomerTag
}

// 4. ADVANCED MAINTENANCE MANAGEMENT
export interface MaintenanceSchedule {
  id: string
  solar_system_id: string
  schedule_type: 'monthly' | 'quarterly' | 'bi_annual' | 'annual'
  task_name: string
  description: string | null
  estimated_duration_hours: number | null
  required_parts: string[] | null
  last_performed: string | null
  next_due_date: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MaintenanceChecklist {
  id: string
  schedule_id: string
  item_name: string
  description: string | null
  is_required: boolean
  order_index: number | null
  created_at: string
}

export interface MaintenanceTaskCompletion {
  id: string
  checklist_item_id: string
  maintenance_record_id: string
  completed: boolean
  completed_by: string | null
  completed_at: string | null
  notes: string | null
  created_at: string
}

// 5. PERFORMANCE MONITORING & IoT
export interface SystemMonitoringData {
  id: string
  solar_system_id: string
  timestamp: string
  power_output_kw: number | null
  voltage_v: number | null
  current_a: number | null
  temperature_c: number | null
  battery_level_percent: number | null
  inverter_efficiency: number | null
  panel_efficiency: number | null
  weather_temperature: number | null
  weather_humidity: number | null
  solar_irradiance_wm2: number | null
  created_at: string
}

export interface SystemAlertDetailed {
  id: string
  solar_system_id: string
  alert_type: 'low_performance' | 'high_temperature' | 'battery_low' | 'inverter_fault'
  severity: 'info' | 'warning' | 'error' | 'critical'
  message: string
  threshold_value: number | null
  actual_value: number | null
  status: 'active' | 'acknowledged' | 'resolved'
  acknowledged_by: string | null
  resolved_at: string | null
  created_at: string
  updated_at: string
}

// 6. FINANCIAL & BILLING ENHANCEMENTS
export interface ServiceContract {
  id: string
  customer_id: string
  contract_number: string
  contract_type: 'basic' | 'premium' | 'enterprise'
  start_date: string
  end_date: string | null
  monthly_fee: number | null
  annual_fee: number | null
  included_services: string[] | null
  terms_and_conditions: string | null
  status: 'active' | 'expired' | 'cancelled'
  auto_renew: boolean
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: string
  customer_id: string
  invoice_number: string
  invoice_date: string
  due_date: string
  subtotal: number
  tax_amount: number
  total_amount: number
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  payment_method: string | null
  paid_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface InvoiceLineItem {
  id: string
  invoice_id: string
  description: string
  quantity: number
  unit_price: number
  total_price: number
  line_item_type: string | null
  reference_id: string | null
  created_at: string
}

// 7. ENHANCED VIEWS FOR ANALYTICS
export interface ServiceTicketSummary {
  id: string
  ticket_number: string
  title: string
  priority: string
  status: string
  ticket_type: string
  scheduled_date: string | null
  estimated_hours: number | null
  actual_hours: number | null
  customer_code: string
  first_name: string
  last_name: string
  email: string
  system_type: string | null
  capacity_kw: number | null
  assigned_technician_first_name: string | null
  assigned_technician_last_name: string | null
  customer_rating: number | null
  created_at: string
  updated_at: string
}

export interface SolarSystemPerformanceSummary {
  id: string
  system_type: string
  capacity_kw: number
  installation_date: string
  system_status: string
  customer_code: string
  first_name: string
  last_name: string
  email: string
  avg_performance_score: number | null
  max_monthly_production: number | null
  completed_maintenance_count: number | null
  open_service_tickets: number | null
  active_maintenance_schedules: number | null
}

// 8. USER MANAGEMENT (for technicians and agents)
export interface User {
  id: string
  first_name: string
  last_name: string
  email: string
  role: 'admin' | 'technician' | 'sales' | 'support'
  is_active: boolean
  created_at: string
  updated_at: string
}

// 9. NOTIFICATION SYSTEM ENHANCEMENTS
export interface Notification {
  id: string
  user_id: string | null
  customer_id: string | null
  type: 'system' | 'ticket' | 'maintenance' | 'alert' | 'billing'
  title: string
  message: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  is_read: boolean
  action_url: string | null
  metadata: Record<string, any> | null
  created_at: string
  read_at: string | null
}

export interface ActivityLog {
  id: string
  user_id: string | null
  customer_id: string | null
  action: string
  entity_type: string
  entity_id: string
  details: Record<string, any> | null
  ip_address: string | null
  user_agent: string | null
  created_at: string
}
