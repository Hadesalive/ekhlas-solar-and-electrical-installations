import { supabase } from '@/lib/supabase';
import { Notification, ActivityLog, DashboardStats } from '@/types/notifications';

export class NotificationService {
  // Get all notifications for the current user
  static async getNotifications(limit: number = 10): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data || [];
  }

  // Mark notification as read
  static async markAsRead(id: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ read_status: true })
      .eq('id', id);
    
    if (error) throw error;
  }

  // Mark all notifications as read
  static async markAllAsRead(): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ read_status: true })
      .eq('read_status', false); // Only update unread notifications
    
    if (error) throw error;
  }

  // Get unread notification count
  static async getUnreadCount(): Promise<number> {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('read_status', false);
    
    if (error) throw error;
    return count || 0;
  }

  // Create a new notification
  static async createNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>): Promise<Notification> {
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        ...notification,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Get recent activity logs
  static async getRecentActivity(limit: number = 20): Promise<ActivityLog[]> {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data || [];
  }

  // Log an activity
  static async logActivity(activity: Omit<ActivityLog, 'id' | 'createdAt'>): Promise<ActivityLog> {
    const { data, error } = await supabase
      .from('activity_logs')
      .insert({
        ...activity,
        created_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Get comprehensive dashboard statistics
  static async getDashboardStats(): Promise<DashboardStats> {
    // Get current month and previous month for comparison
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Get total revenue
    const { data: revenueData, error: revenueError } = await supabase
      .from('orders')
      .select('total_amount, created_at')
      .eq('payment_status', 'paid');
    
    if (revenueError) throw revenueError;
    
    const totalRevenue = revenueData?.reduce((sum, order) => sum + order.total_amount, 0) || 0;
    
    // Get current month revenue
    const currentMonthRevenue = revenueData?.filter(order => {
      const orderDate = new Date(order.created_at);
      return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    }).reduce((sum, order) => sum + order.total_amount, 0) || 0;
    
    // Get previous month revenue
    const previousMonthRevenue = revenueData?.filter(order => {
      const orderDate = new Date(order.created_at);
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      return orderDate.getMonth() === prevMonth && orderDate.getFullYear() === prevYear;
    }).reduce((sum, order) => sum + order.total_amount, 0) || 0;
    
    // Calculate monthly growth
    const monthlyGrowth = previousMonthRevenue > 0 
      ? ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100 
      : 0;
    
    // Get orders count
    const { count: totalOrders, error: ordersError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });
    
    if (ordersError) throw ordersError;
    
    // Get pending orders
    const { count: pendingOrders, error: pendingError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');
    
    if (pendingError) throw pendingError;
    
    // Get completed orders
    const { count: completedOrders, error: completedError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'delivered');
    
    if (completedError) throw completedError;
    
    // Get active customers
    const { count: activeCustomers, error: customersError } = await supabase
      .from('customers')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active');
    
    if (customersError) throw customersError;
    
    // Get low stock items
    const { data: products, error: stockError } = await supabase
      .from('products')
      .select('stock_quantity, min_stock_level');
    
    // Calculate low stock items locally
    const lowStockItems = products?.filter(p => 
      p.stock_quantity <= p.min_stock_level
    ).length || 0;
    
    if (stockError) throw stockError;
    
    // Get new customers this month
    const { count: newCustomersThisMonth, error: newCustomersError } = await supabase
      .from('customers')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', new Date(currentYear, currentMonth, 1).toISOString());
    
    if (newCustomersError) throw newCustomersError;
    
    // Get orders today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count: ordersToday, error: todayError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today.toISOString());
    
    if (todayError) throw todayError;
    
    // Calculate average order value
    const averageOrderValue = (totalOrders || 0) > 0 ? totalRevenue / (totalOrders || 0) : 0;
    
    return {
      totalRevenue,
      totalOrders: totalOrders || 0,
      activeCustomers: activeCustomers || 0,
      lowStockItems: lowStockItems || 0,
      pendingOrders: pendingOrders || 0,
      completedOrders: completedOrders || 0,
      monthlyGrowth,
      newCustomersThisMonth: newCustomersThisMonth || 0,
      ordersToday: ordersToday || 0,
      averageOrderValue
    };
  }

  // Generate notifications based on system events
  static async generateSystemNotifications(): Promise<void> {
    // Check for low stock items
    const { data: allProducts, error: stockError } = await supabase
      .from('products')
      .select('id, name, stock_quantity, min_stock_level');
    
    // Filter for low stock products
    const lowStockProducts = allProducts?.filter(p => 
      p.stock_quantity <= p.min_stock_level
    ) || [];
    
    if (stockError) throw stockError;
    
            // Create low stock notifications
        for (const product of lowStockProducts || []) {
          await this.createNotification({
            type: 'low_stock',
            title: 'Low Stock Alert',
            message: `${product.name} is running low (${product.stock_quantity} units remaining)`,
            priority: product.stock_quantity === 0 ? 'critical' : 'high',
            read_status: false,
            user_id: undefined,
            created_at: new Date().toISOString()
          });
        }
    
    // Check for maintenance due
    const { data: maintenanceDue, error: maintenanceError } = await supabase
      .from('solar_systems')
      .select('id, customer_id, installation_date, warranty_expiry')
      .lte('warranty_expiry', new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()); // 30 days from now
    
    if (maintenanceError) throw maintenanceError;
    
            // Create maintenance notifications
        for (const system of maintenanceDue || []) {
          await this.createNotification({
            type: 'maintenance_due',
            title: 'Maintenance Due',
            message: `System maintenance due for customer system ${system.id}`,
            priority: 'medium',
            read_status: false,
            user_id: undefined,
            created_at: new Date().toISOString()
          });
        }
  }
}
