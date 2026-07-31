export interface Notification {
  id: string;
  user_id?: string;
  type: 'low_stock' | 'new_order' | 'payment_received' | 'maintenance_due' | 'system_alert' | 'customer_activity';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  read_status: boolean;
  action_url?: string;
  expires_at?: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id?: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  activeCustomers: number;
  lowStockItems: number;
  pendingOrders: number;
  completedOrders: number;
  monthlyGrowth: number;
  newCustomersThisMonth: number;
  ordersToday: number;
  averageOrderValue: number;
}
