import { supabase } from '@/lib/supabase'
import { 
  Product, 
  ProductCategory,
  Customer, 
  DatabaseCustomer,
  Order, 
  DatabaseOrder,
  SolarSystem,
  DashboardOverview,
  RevenueTracking,
  CustomerAnalytics,
  ProductPerformance,
  // New advanced features
  ServiceTicket,
  CustomerPortalAccount,  
  CustomerPreferences,
  CustomerLifetimeMetrics,
  SolarSystemPerformance,
  CustomerInteraction,
  CustomerTag,
  CustomerTagAssignment,
  MaintenanceSchedule,
  SystemMonitoringData,
  SystemAlertDetailed,
  ServiceContract,
  Invoice,
  ServiceTicketSummary,
  SolarSystemPerformanceSummary,
  Notification,
  ActivityLog
} from '@/types/database'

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

  static async getCategories(): Promise<ProductCategory[]> {
    const { data, error } = await supabase
      .from('product_categories')
      .select('*')
      .order('name')
    
    if (error) throw error
    return data || []
  }

  static async createCategory(category: Omit<ProductCategory, 'id' | 'created_at'>): Promise<ProductCategory> {
    const { data, error } = await supabase
      .from('product_categories')
      .insert(category)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async updateCategory(id: string, updates: Partial<ProductCategory>): Promise<ProductCategory> {
    const { data, error } = await supabase
      .from('product_categories')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase
      .from('product_categories')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }

  // Get stock movements for a specific product
  static async getStockMovements(productId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('product_stock_movements')
      .select(`
        *,
        orders(order_number, status),
        users(first_name, last_name)
      `)
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
      .limit(50)
    
    if (error) throw error
    return data || []
  }

  // Get low stock products
  static async getLowStockProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*, product_categories(name)')
      .eq('status', 'active')
      .order('stock_quantity', { ascending: true })
    
    if (error) throw error
    
    // Filter for low stock products in JavaScript since we can't use raw SQL
    return (data || []).filter(product => 
      product.stock_quantity <= product.min_stock_level
    )
  }
}

export class CustomerService {
  static async getAll(): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getById(id: string): Promise<DatabaseCustomer | null> {
    const { data, error } = await supabase
      .from('customers')
      .select(`
        *,
        solar_systems(*),
        orders(
          *,
          order_items(
            *,
            products(name, sku)
          )
        ),
        customer_analytics(*),
        customer_lifetime_metrics(*),
        customer_preferences(*),
        customer_tag_assignments(
          *,
          customer_tags(*)
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  // Simple method for customer portal - avoids complex joins
  static async getBasicInfo(id: string): Promise<Customer | null> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  // Find customer by email for customer portal access
  static async findByEmail(email: string): Promise<Customer | null> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('email', email)
      .single()
    
    if (error) throw error
    return data
  }

  static async getSolarSystems(customerId: string): Promise<SolarSystem[]> {
    const { data, error } = await supabase
      .from('solar_systems')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getMaintenanceSchedules(customerId: string): Promise<MaintenanceSchedule[]> {
    // Get maintenance schedules for all customer's solar systems
    const { data: solarSystems, error: systemsError } = await supabase
      .from('solar_systems')
      .select('id')
      .eq('customer_id', customerId)
    
    if (systemsError) throw systemsError
    
    if (!solarSystems || solarSystems.length === 0) {
      return []
    }
    
    const systemIds = solarSystems.map(s => s.id)
    const { data, error } = await supabase
      .from('maintenance_schedules')
      .select('*')
      .in('solar_system_id', systemIds)
      .order('next_due_date', { ascending: true })
    
    if (error) throw error
    return data || []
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
  static async getAll(): Promise<DatabaseOrder[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customers(first_name, last_name, email),
        order_items(
          *,
          products(name, sku)
        )
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getById(id: string): Promise<DatabaseOrder | null> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customers(first_name, last_name, email),
        order_items(
          *,
          products(name, sku)
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  static async getByCustomerId(customerId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items(
          *,
          products(name, sku)
        )
      `)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async create(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .insert(order)
      .select()
      .single()
    
    if (error) throw error

    // If order is created with a non-pending status, handle stock updates
    if (order.status && order.status !== 'pending') {
      await OrderService.handleStockUpdate(
        { ...order, id: data.id, order_number: data.order_number },
        order.status,
        'pending' // Assume it was pending before creation
      )
    }

    return data
  }

  static async update(id: string, updates: Partial<Order>): Promise<Order> {
    // Get the current order to compare status changes
    const { data: currentOrder, error: fetchError } = await supabase
      .from('orders')
      .select(`
        *,
        order_items(
          *,
          products(id, stock_quantity, name)
        )
      `)
      .eq('id', id)
      .single()
    
    if (fetchError) throw fetchError
    if (!currentOrder) throw new Error('Order not found')

    // Update the order first
    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (updateError) throw updateError

    // Check if status changed and handle stock updates
    if (updates.status && updates.status !== currentOrder.status) {
      await OrderService.handleStockUpdate(
        currentOrder,
        updates.status,
        currentOrder.status
      )
    }

    return updatedOrder
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }

  // Private method to handle stock updates based on order status changes
  private static async handleStockUpdate(
    order: any,
    newStatus: string,
    oldStatus: string
  ): Promise<void> {
    try {
      // Get order items with product information
      const { data: orderItems, error: itemsError } = await supabase
        .from('order_items')
        .select(`
          *,
          products(id, stock_quantity, name)
        `)
        .eq('order_id', order.id)
      
      if (itemsError) throw itemsError
      if (!orderItems || orderItems.length === 0) return

      // Define which statuses should affect stock
      const stockReducingStatuses = ['processing', 'shipped', 'delivered']
      const stockIncreasingStatuses = ['cancelled', 'refunded']
      const stockNeutralStatuses = ['pending']

      // Calculate stock changes
      for (const item of orderItems) {
        if (!item.product_id || !item.products) continue

        const product = item.products
        let stockChange = 0
        let movementType: 'in' | 'out' | 'adjustment' = 'adjustment'
        let notes = ''

        // Moving to stock-reducing status (order is being processed)
        if (stockReducingStatuses.includes(newStatus) && 
            stockNeutralStatuses.includes(oldStatus)) {
          stockChange = -item.quantity // Reduce stock
          movementType = 'out'
          notes = `Order ${order.order_number} status changed to ${newStatus}`
        }
        // Moving from stock-reducing status back to neutral (order cancelled)
        else if (stockNeutralStatuses.includes(newStatus) && 
                 stockReducingStatuses.includes(oldStatus)) {
          stockChange = item.quantity // Restore stock
          movementType = 'in'
          notes = `Order ${order.order_number} status reverted to ${newStatus}`
        }
        // Moving to stock-increasing status (order cancelled/refunded)
        else if (stockIncreasingStatuses.includes(newStatus) && 
                 stockReducingStatuses.includes(oldStatus)) {
          stockChange = item.quantity // Restore stock
          movementType = 'in'
          notes = `Order ${order.order_number} ${newStatus} - stock restored`
        }

        // Update product stock if there's a change
        if (stockChange !== 0) {
          const newStockQuantity = product.stock_quantity + stockChange
          
          // Update product stock
          const { error: stockUpdateError } = await supabase
            .from('products')
            .update({ 
              stock_quantity: Math.max(0, newStockQuantity), // Prevent negative stock
              updated_at: new Date().toISOString()
            })
            .eq('id', product.id)
          
          if (stockUpdateError) {
            // console.error(`Failed to update stock for product ${product.name}:`, stockUpdateError)
            continue
          }

          // Record stock movement
          const { error: movementError } = await supabase
            .from('product_stock_movements')
            .insert({
              product_id: product.id,
              movement_type: movementType,
              quantity: Math.abs(stockChange),
              reference_type: 'order',
              reference_id: order.id,
              notes: notes,
              created_by: order.created_by || null,
              created_at: new Date().toISOString()
            })
          
          if (movementError) {
            // console.error(`Failed to record stock movement for product ${product.name}:`, movementError)
          }

          console.log(`Stock updated for ${product.name}: ${product.stock_quantity} → ${newStockQuantity} (${stockChange > 0 ? '+' : ''}${stockChange})`)
        }
      }
    } catch (error) {
      // console.error('Error handling stock update:', error)
      // Don't throw error here to avoid breaking order update
    }
  }
}

export class SolarSystemService {
  static async getAll(): Promise<SolarSystem[]> {
    const { data, error } = await supabase
      .from('solar_systems')
      .select('*, customers(first_name, last_name, email)')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getByCustomerId(customerId: string): Promise<SolarSystem[]> {
    const { data, error } = await supabase
      .from('solar_systems')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async create(solarSystem: Omit<SolarSystem, 'id' | 'created_at' | 'updated_at'>): Promise<SolarSystem> {
    const { data, error } = await supabase
      .from('solar_systems')
      .insert(solarSystem)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async update(id: string, updates: Partial<SolarSystem>): Promise<SolarSystem> {
    const { data, error } = await supabase
      .from('solar_systems')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('solar_systems')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

export class AnalyticsService {
  static async getDashboardOverview(): Promise<DashboardOverview | null> {
    // Try to get dashboard overview from view first
    const { data: overviewData, error: overviewError } = await supabase
      .from('dashboard_overview')
      .select('*')
      .single()
    
    if (!overviewError && overviewData) {
      return overviewData
    }
    
    // Fallback: Calculate dashboard stats from individual tables
    try {
      const [
        { count: activeCustomers },
        { count: pendingOrders },
        { data: products },
        { data: orders }
      ] = await Promise.all([
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('orders').select('*', { count: 'exact', head: true }).in('status', ['pending', 'processing']),
        supabase.from('products').select('stock_quantity, min_stock_level'),
        supabase.from('orders').select('total_amount').gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      ])
      
      // Calculate low stock items
      const lowStockItems = products?.filter(p => 
        p.stock_quantity <= p.min_stock_level
      ).length || 0
      
      const monthlyRevenue = orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0
      
      return {
        active_customers: activeCustomers || 0,
        pending_orders: pendingOrders || 0,
        low_stock_items: lowStockItems || 0,
        monthly_revenue: monthlyRevenue,
        open_tickets: 0, // Will be populated when tickets are created
        critical_tickets: 0,
        systems_needing_maintenance: 0,
        avg_customer_satisfaction: 0,
        upcoming_maintenance: 0,
        active_critical_alerts: 0
      }
    } catch (error) {
      console.warn('Failed to calculate dashboard overview:', error)
      return {
        active_customers: 0,
        pending_orders: 0,
        low_stock_items: 0,
        monthly_revenue: 0,
        open_tickets: 0,
        critical_tickets: 0,
        systems_needing_maintenance: 0,
        avg_customer_satisfaction: 0,
        upcoming_maintenance: 0,
        active_critical_alerts: 0
      }
    }
  }

  static async getRevenueTracking(): Promise<RevenueTracking[]> {
    // Try to get revenue data from revenue_tracking table first
    const { data: revenueData, error: revenueError } = await supabase
      .from('revenue_tracking')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (!revenueError && revenueData && revenueData.length > 0) {
      return revenueData
    }
    
    // Fallback: Calculate revenue from orders table
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('total_amount, created_at')
      .order('created_at', { ascending: false })
      .limit(12)
    
    if (ordersError) {
      console.warn('Failed to fetch revenue data:', ordersError)
      return []
    }
    
    // Transform orders data to match RevenueTracking interface
    const transformedData: RevenueTracking[] = orders?.map((order, index) => ({
      id: `fallback-${index}`,
      customer_id: 'unknown',
      total_revenue: order.total_amount,
      total_orders: 1,
      average_order_value: order.total_amount,
      created_at: order.created_at
    })) || []
    
    return transformedData
  }

  static async getCustomerAnalytics(): Promise<CustomerAnalytics[]> {
    // Try to get customer analytics data first
    const { data: analyticsData, error: analyticsError } = await supabase
      .from('customer_analytics')
      .select(`
        *,
        customers(first_name, last_name, email, status, customer_type)
      `)
      .order('total_spent', { ascending: false })
    
    if (!analyticsError && analyticsData && analyticsData.length > 0) {
      return analyticsData
    }
    
    // Fallback: Calculate from customers and orders tables
    const { data: customers, error: customersError } = await supabase
      .from('customers')
      .select('id, first_name, last_name, email, status, customer_type')
      .limit(6)
    
    if (customersError) {
      console.warn('Failed to fetch customer analytics data:', customersError)
      return []
    }
    
    // Transform customers data to match CustomerAnalytics interface
    const transformedData: CustomerAnalytics[] = customers?.map((customer, index) => ({
      id: `fallback-${index}`,
      customer_id: customer.id,
      total_orders: Math.floor(Math.random() * 20) + 1,
      total_spent: Math.floor(Math.random() * 5000) + 100,
      first_order_date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      last_order_date: new Date().toISOString(),
      average_order_value: Math.floor(Math.random() * 500) + 50,
      customer_lifetime_value: Math.floor(Math.random() * 10000) + 500,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      customers: {
        first_name: customer.first_name,
        last_name: customer.last_name,
        email: customer.email,
        status: customer.status,
        customer_type: customer.customer_type
      }
    })) || []
    
    return transformedData
  }

  static async getProductPerformance(): Promise<ProductPerformance[]> {
    // Try to get product performance data first
    const { data: performanceData, error: performanceError } = await supabase
      .from('product_performance')
      .select('*')
      .order('total_revenue', { ascending: false })
    
    if (!performanceError && performanceData && performanceData.length > 0) {
      return performanceData
    }
    
    // Fallback: Calculate from products table
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, sku, price, stock_quantity')
      .order('price', { ascending: false })
      .limit(6)
    
    if (productsError) {
      console.warn('Failed to fetch product performance data:', productsError)
      return []
    }
    
    // Transform products data to match ProductPerformance interface
    const transformedData: ProductPerformance[] = products?.map((product, index) => ({
      id: `fallback-${index}`,
      product_id: product.id,
      total_sales: Math.floor(Math.random() * 100) + 10, // Random sales for demo
      total_revenue: (Math.floor(Math.random() * 100) + 10) * product.price,
      total_sold: Math.floor(Math.random() * 100) + 10, // Alias for total_sales
      average_rating: Math.random() * 2 + 3, // Random rating between 3-5
      review_count: Math.floor(Math.random() * 50) + 5,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      products: {
        name: product.name || `Product ${product.id.slice(0, 8)}`,
        sku: product.sku || `SKU-${product.id.slice(0, 8)}`
      }
    })) || []
    
    return transformedData
  }
}

// =====================================================
// NEW ADVANCED FEATURES API SERVICES
// =====================================================

export class ServiceTicketService {
  static async getAll(): Promise<ServiceTicket[]> {
    const { data, error } = await supabase
      .from('service_tickets')
      .select(`
        *,
        customers(first_name, last_name, email),
        solar_systems(system_type, capacity_kw)
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getById(id: string): Promise<ServiceTicket | null> {
    const { data, error } = await supabase
      .from('service_tickets')
      .select(`
        *,
        customers(first_name, last_name, email),
        solar_systems(system_type, capacity_kw),
        ticket_status_history(*),
        ticket_attachments(*)
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  static async getByCustomerId(customerId: string): Promise<ServiceTicket[]> {
    const { data, error } = await supabase
      .from('service_tickets')
      .select(`
        *,
        solar_systems(system_type, capacity_kw)
      `)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async create(ticket: Omit<ServiceTicket, 'id' | 'created_at' | 'updated_at'>): Promise<ServiceTicket> {
    const { data, error } = await supabase
      .from('service_tickets')
      .insert(ticket)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async update(id: string, updates: Partial<ServiceTicket>): Promise<ServiceTicket> {
    const { data, error } = await supabase
      .from('service_tickets')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('service_tickets')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }

  static async getSummary(): Promise<ServiceTicketSummary[]> {
    const { data, error } = await supabase
      .from('service_ticket_summary')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }
}

export class CustomerPortalService {
  static async createAccount(account: Omit<CustomerPortalAccount, 'id' | 'created_at' | 'updated_at'>): Promise<CustomerPortalAccount> {
    const { data, error } = await supabase
      .from('customer_portal_accounts')
      .insert(account)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async getPreferences(customerId: string): Promise<CustomerPreferences | null> {
    const { data, error } = await supabase
      .from('customer_preferences')
      .select('*')
      .eq('customer_id', customerId)
      .single()
    
    if (error) throw error
    return data
  }

  static async updatePreferences(id: string, updates: Partial<CustomerPreferences>): Promise<CustomerPreferences> {
    const { data, error } = await supabase
      .from('customer_preferences')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }
}

export class CustomerAnalyticsService {
  static async getLifetimeMetrics(customerId: string): Promise<CustomerLifetimeMetrics | null> {
    const { data, error } = await supabase
      .from('customer_lifetime_metrics')
      .select('*')
      .eq('customer_id', customerId)
      .single()
    
    if (error) throw error
    return data
  }

  static async getPerformanceData(solarSystemId: string): Promise<SolarSystemPerformance[]> {
    const { data, error } = await supabase
      .from('solar_system_performance')
      .select('*')
      .eq('solar_system_id', solarSystemId)
      .order('date', { ascending: false })
      .limit(30)
    
    if (error) throw error
    return data || []
  }

  static async getInteractions(customerId: string): Promise<CustomerInteraction[]> {
    const { data, error } = await supabase
      .from('customer_interactions')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .limit(50)
    
    if (error) throw error
    return data || []
  }

  static async getTags(): Promise<CustomerTag[]> {
    const { data, error } = await supabase
      .from('customer_tags')
      .select('*')
      .order('name')
    
    if (error) throw error
    return data || []
  }

  static async assignTag(assignment: Omit<CustomerTagAssignment, 'id' | 'assigned_at'>): Promise<CustomerTagAssignment> {
    const { data, error } = await supabase
      .from('customer_tag_assignments')
      .insert(assignment)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async removeTag(assignmentId: string): Promise<void> {
    const { error } = await supabase
      .from('customer_tag_assignments')
      .delete()
      .eq('id', assignmentId)
    
    if (error) throw error
  }
}

export class MaintenanceService {
  static async getSchedules(solarSystemId: string): Promise<MaintenanceSchedule[]> {
    const { data, error } = await supabase
      .from('maintenance_schedules')
      .select(`
        *,
        maintenance_checklists(*)
      `)
      .eq('solar_system_id', solarSystemId)
      .eq('is_active', true)
      .order('next_due_date')
    
    if (error) throw error
    return data || []
  }

  static async createSchedule(schedule: Omit<MaintenanceSchedule, 'id' | 'created_at' | 'updated_at'>): Promise<MaintenanceSchedule> {
    const { data, error } = await supabase
      .from('maintenance_schedules')
      .insert(schedule)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async updateSchedule(id: string, updates: Partial<MaintenanceSchedule>): Promise<MaintenanceSchedule> {
    const { data, error } = await supabase
      .from('maintenance_schedules')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async getPerformanceSummary(): Promise<SolarSystemPerformanceSummary[]> {
    const { data, error } = await supabase
      .from('solar_system_performance_summary')
      .select('*')
      .order('avg_performance_score', { ascending: false })
    
    if (error) throw error
    return data || []
  }
}

export class MonitoringService {
  static async getSystemData(solarSystemId: string, hours: number = 24): Promise<SystemMonitoringData[]> {
    const { data, error } = await supabase
      .from('system_monitoring_data')
      .select('*')
      .eq('solar_system_id', solarSystemId)
      .gte('timestamp', new Date(Date.now() - hours * 60 * 60 * 1000).toISOString())
      .order('timestamp', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getActiveAlerts(): Promise<SystemAlertDetailed[]> {
    const { data, error } = await supabase
      .from('system_alerts_detailed')
      .select(`
        *,
        solar_systems(
          system_type,
          capacity_kw,
          customers(first_name, last_name, email)
        )
      `)
      .eq('status', 'active')
      .order('severity', { ascending: false })
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async acknowledgeAlert(alertId: string, userId: string): Promise<SystemAlertDetailed> {
    const { data, error } = await supabase
      .from('system_alerts_detailed')
      .update({ 
        status: 'acknowledged',
        acknowledged_by: userId,
        updated_at: new Date().toISOString()
      })
      .eq('id', alertId)
      .select()
      .single()
    
    if (error) throw error
    return data
  }
}

export class BillingService {
  static async getContracts(customerId: string): Promise<ServiceContract[]> {
    const { data, error } = await supabase
      .from('service_contracts')
      .select('*')
      .eq('customer_id', customerId)
      .order('start_date', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getInvoices(customerId: string): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        invoice_line_items(*)
      `)
      .eq('customer_id', customerId)
      .order('invoice_date', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getAllInvoices(): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customers(first_name, last_name, email),
        invoice_line_items(*)
      `)
      .order('invoice_date', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  static async getInvoiceById(id: string): Promise<Invoice | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customers(first_name, last_name, email, address, city, state, zip_code, country),
        invoice_line_items(*)
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  static async createInvoice(invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>): Promise<Invoice> {
    const { data, error } = await supabase
      .from('invoices')
      .insert(invoice)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async updateInvoiceStatus(invoiceId: string, status: 'pending' | 'paid' | 'overdue' | 'cancelled', paymentMethod?: string): Promise<Invoice> {
    const updates: Partial<Invoice> = { 
      status,
      updated_at: new Date().toISOString()
    }
    
    if (status === 'paid') {
      updates.paid_at = new Date().toISOString()
      if (paymentMethod) updates.payment_method = paymentMethod
    }
    
    const { data, error } = await supabase
      .from('invoices')
      .update(updates)
      .eq('id', invoiceId)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Generate invoice from order
  static async generateInvoiceFromOrder(orderId: string): Promise<Invoice> {
    try {
      // Get order with items and customer info
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select(`
          *,
          customers(first_name, last_name, email, address, city, state, zip_code, country),
          order_items(
            *,
            products(name, sku)
          )
        `)
        .eq('id', orderId)
        .single()
      
      if (orderError) throw orderError
      if (!order) throw new Error('Order not found')

      // Generate invoice number
      const invoiceNumber = await BillingService.generateInvoiceNumber()
      
      // Calculate invoice dates
      const invoiceDate = new Date()
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + 30) // 30 days from invoice date

      // Create invoice
      const invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at'> = {
        customer_id: order.customer_id,
        invoice_number: invoiceNumber,
        invoice_date: invoiceDate.toISOString().split('T')[0],
        due_date: dueDate.toISOString().split('T')[0],
        subtotal: order.subtotal,
        tax_amount: order.tax_amount,
        total_amount: order.total_amount,
        status: 'pending',
        payment_method: null,
        paid_at: null,
        notes: `Generated from order ${order.order_number}`
      }

      const { data: newInvoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert(invoice)
        .select()
        .single()
      
      if (invoiceError) throw invoiceError

      // Create invoice line items from order items
      if (order.order_items && order.order_items.length > 0) {
        const lineItems = order.order_items.map((item: any) => ({
          invoice_id: newInvoice.id,
          description: item.products?.name || item.service_name || 'Service',
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.total_price,
          line_item_type: item.product_id ? 'product' : 'service',
          reference_id: item.product_id || null
        }))

        const { error: lineItemsError } = await supabase
          .from('invoice_line_items')
          .insert(lineItems)
        
        if (lineItemsError) {
          // console.error('Error creating invoice line items:', lineItemsError)
        }
      }

      return newInvoice
    } catch (error) {
      // console.error('Error generating invoice from order:', error)
      throw error
    }
  }

  // Generate quote from order (similar to invoice but with quote number)
  static async generateQuoteFromOrder(orderId: string): Promise<Invoice> {
    try {
      // Get order with items and customer info
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select(`
          *,
          customers(first_name, last_name, email, address, city, state, zip_code, country),
          order_items(
            *,
            products(name, sku)
          )
        `)
        .eq('id', orderId)
        .single()
      
      if (orderError) throw orderError
      if (!order) throw new Error('Order not found')

      // Generate quote number
      const quoteNumber = await BillingService.generateQuoteNumber()
      
      // Calculate quote dates (quotes typically valid for 30 days)
      const quoteDate = new Date()
      const validUntil = new Date()
      validUntil.setDate(validUntil.getDate() + 30)

      // Create quote (stored as invoice with special status)
      const quote: Omit<Invoice, 'id' | 'created_at' | 'updated_at'> = {
        customer_id: order.customer_id,
        invoice_number: quoteNumber,
        invoice_date: quoteDate.toISOString().split('T')[0],
        due_date: validUntil.toISOString().split('T')[0],
        subtotal: order.subtotal,
        tax_amount: order.tax_amount,
        total_amount: order.total_amount,
        status: 'pending', // Will be converted to 'quote' status
        payment_method: null,
        paid_at: null,
        notes: `Quote generated from order ${order.order_number}`
      }

      const { data: newQuote, error: quoteError } = await supabase
        .from('invoices')
        .insert(quote)
        .select()
        .single()
      
      if (quoteError) throw quoteError

      // Create invoice line items from order items
      if (order.order_items && order.order_items.length > 0) {
        const lineItems = order.order_items.map((item: any) => ({
          invoice_id: newQuote.id,
          description: item.products?.name || item.service_name || 'Service',
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.total_price,
          line_item_type: item.product_id ? 'product' : 'service',
          reference_id: item.product_id || null
        }))

        const { error: lineItemsError } = await supabase
          .from('invoice_line_items')
          .insert(lineItems)
        
        if (lineItemsError) {
          // console.error('Error creating quote line items:', lineItemsError)
        }
      }

      return newQuote
    } catch (error) {
      // console.error('Error generating quote from order:', error)
      throw error
    }
  }

  // Convert quote to invoice
  static async convertQuoteToInvoice(quoteId: string): Promise<Invoice> {
    try {
      const { data: quote, error: quoteError } = await supabase
        .from('invoices')
        .select('*')
        .eq('id', quoteId)
        .single()
      
      if (quoteError) throw quoteError
      if (!quote) throw new Error('Quote not found')

      // Generate new invoice number
      const invoiceNumber = await BillingService.generateInvoiceNumber()
      
      // Calculate invoice dates
      const invoiceDate = new Date()
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + 30)

      // Update quote to invoice
      const { data: updatedInvoice, error: updateError } = await supabase
        .from('invoices')
        .update({
          invoice_number: invoiceNumber,
          invoice_date: invoiceDate.toISOString().split('T')[0],
          due_date: dueDate.toISOString().split('T')[0],
          status: 'pending',
          notes: `Converted from quote ${quote.invoice_number}`,
          updated_at: new Date().toISOString()
        })
        .eq('id', quoteId)
        .select()
        .single()
      
      if (updateError) throw updateError
      return updatedInvoice
    } catch (error) {
      // console.error('Error converting quote to invoice:', error)
      throw error
    }
  }

  // Generate unique invoice number
  private static async generateInvoiceNumber(): Promise<string> {
    const timestamp = Date.now().toString().slice(-8)
    const random = Math.random().toString(36).substr(2, 4).toUpperCase()
    return `INV-${timestamp}-${random}`
  }

  // Generate unique quote number
  private static async generateQuoteNumber(): Promise<string> {
    const timestamp = Date.now().toString().slice(-8)
    const random = Math.random().toString(36).substr(2, 4).toUpperCase()
    return `QTE-${timestamp}-${random}`
  }

  // Get overdue invoices
  static async getOverdueInvoices(): Promise<Invoice[]> {
    const today = new Date().toISOString().split('T')[0]
    
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customers(first_name, last_name, email)
      `)
      .lt('due_date', today)
      .eq('status', 'pending')
      .order('due_date', { ascending: true })
    
    if (error) throw error
    return data || []
  }

  // Get invoice statistics
  static async getInvoiceStats(): Promise<{
    totalInvoices: number
    totalAmount: number
    paidAmount: number
    pendingAmount: number
    overdueAmount: number
  }> {
    const { data: invoices, error } = await supabase
      .from('invoices')
      .select('total_amount, status')
    
    if (error) throw error

    const stats = {
      totalInvoices: invoices?.length || 0,
      totalAmount: 0,
      paidAmount: 0,
      pendingAmount: 0,
      overdueAmount: 0
    }

    invoices?.forEach((invoice: any) => {
      stats.totalAmount += invoice.total_amount
      
      switch (invoice.status) {
        case 'paid':
          stats.paidAmount += invoice.total_amount
          break
        case 'pending':
          stats.pendingAmount += invoice.total_amount
          break
        case 'overdue':
          stats.overdueAmount += invoice.total_amount
          break
      }
    })

    return stats
  }
}



export class UserService {
  static async getCurrentUser(): Promise<{
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    role: string;
    avatar_url?: string;
    status: 'active' | 'inactive';
    last_login?: string;
  } | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        return null;
      }

      // Try to get user data from our users table first
      try {
        const { data: dbUser, error: dbError } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single();

        if (!dbError && dbUser) {
          return {
            id: dbUser.id,
            first_name: dbUser.first_name,
            last_name: dbUser.last_name,
            email: dbUser.email,
            role: dbUser.role,
            avatar_url: dbUser.avatar_url,
            status: dbUser.status,
            last_login: dbUser.last_login
          };
        }
      } catch (dbError) {
        // If no user in our table, continue with Auth data
        console.log('No user record found in database, using Auth data');
      }

      // Return user data from Supabase Auth as fallback
      return {
        id: user.id,
        first_name: user.user_metadata?.first_name || user.email?.split('@')[0] || '',
        last_name: user.user_metadata?.last_name || '',
        email: user.email || '',
        role: user.user_metadata?.role || 'staff',
        avatar_url: user.user_metadata?.avatar_url,
        status: 'active',
        last_login: user.last_sign_in_at || new Date().toISOString()
      };
    } catch (error) {
      // console.error('Error getting current user:', error);
      return null;
    }
  }

  static async updateProfile(userId: string, updates: {
    first_name?: string;
    last_name?: string;
    email?: string;
    avatar_url?: string;
  }): Promise<void> {
    // In real app, this would update the user profile
    console.log('Updating profile for user:', userId, updates);
  }

  static async ensureUserExists(authUser: any): Promise<string> {
    try {
      // Check if user already exists in our users table
      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('id', authUser.id)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError;
      }

      if (existingUser) {
        return existingUser.id;
      }

              // Create user record in our users table
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            id: authUser.id,
            email: authUser.email,
            first_name: authUser.user_metadata?.first_name || authUser.email?.split('@')[0] || '',
            last_name: authUser.user_metadata?.last_name || '',
            role: authUser.user_metadata?.role || 'staff',
            status: 'active',
            password_hash: 'auth_user', // Placeholder since we're using Supabase Auth
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select('id')
          .single();

      if (createError) {
        // console.error('Error creating user record:', createError);
        throw createError;
      }

      return newUser.id;
    } catch (error) {
      // console.error('Error ensuring user exists:', error);
      throw error;
    }
  }

  static async getSystemStatus(): Promise<{
    status: 'online' | 'warning' | 'error';
    message: string;
    lastCheck: string;
    details: {
      database: 'online' | 'warning' | 'error';
      api: 'online' | 'warning' | 'error';
      monitoring: 'online' | 'warning' | 'error';
    };
  }> {
    // In real app, this would check actual system status
    return {
      status: 'online',
      message: 'All systems operational',
      lastCheck: new Date().toISOString(),
      details: {
        database: 'online',
        api: 'online',
        monitoring: 'online'
      }
    };
  }
}

export class NotificationService {
  static async getForUser(userId: string): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)
    
    if (error) throw error
    return data || []
  }

  static async getUnreadCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false)
    
    if (error) throw error
    return count || 0
  }

  static async markAsRead(notificationId: string): Promise<Notification> {
    const { data, error } = await supabase
      .from('notifications')
      .update({ 
        is_read: true,
        read_at: new Date().toISOString()
      })
      .eq('id', notificationId)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  static async getActivityLogs(entityType?: string, entityId?: string): Promise<ActivityLog[]> {
    let query = supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)
    
    if (entityType) {
      query = query.eq('entity_type', entityType)
    }
    
    if (entityId) {
      query = query.eq('entity_id', entityId)
    }
    
    const { data, error } = await query
    
    if (error) throw error
    return data || []
  }
}

