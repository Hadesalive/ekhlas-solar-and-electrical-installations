import { useQuery } from '@tanstack/react-query'
import { CustomerService, OrderService, ServiceTicketService, CustomerAnalyticsService } from '@/services/api'

// =====================================================
// CUSTOMER PORTAL DATA FETCHING
// =====================================================

// Hook to find customer by email
export const useCustomerByEmail = (email: string) => {
  return useQuery({
    queryKey: ['customerByEmail', email],
    queryFn: () => CustomerService.findByEmail(email),
    enabled: !!email,
  })
}

export const useCustomerPortalData = (customerId: string) => {
  return useQuery({
    queryKey: ['customerPortalData', customerId],
    queryFn: async () => {
      try {
        // Use simpler queries to avoid 406 errors
        const [
          customer,
          solarSystems,
          orders,
          serviceTickets,
          lifetimeMetrics,
          interactions,
          maintenanceSchedules
        ] = await Promise.allSettled([
          // Simple customer query without complex joins
          CustomerService.getBasicInfo(customerId),
          CustomerService.getSolarSystems(customerId),
          OrderService.getByCustomerId(customerId),
          ServiceTicketService.getByCustomerId(customerId),
          CustomerAnalyticsService.getLifetimeMetrics(customerId),
          CustomerAnalyticsService.getInteractions(customerId),
          CustomerService.getMaintenanceSchedules(customerId)
        ])

        // Extract data with fallbacks for failed requests
        return {
          customer: customer.status === 'fulfilled' ? customer.value : null,
          solarSystems: solarSystems.status === 'fulfilled' ? solarSystems.value || [] : [],
          orders: orders.status === 'fulfilled' ? orders.value || [] : [],
          serviceTickets: serviceTickets.status === 'fulfilled' ? serviceTickets.value || [] : [],
          lifetimeMetrics: lifetimeMetrics.status === 'fulfilled' ? lifetimeMetrics.value : null,
          interactions: interactions.status === 'fulfilled' ? interactions.value || [] : [],
          maintenanceSchedules: maintenanceSchedules.status === 'fulfilled' ? maintenanceSchedules.value || [] : []
        }
      } catch {
        // console.error('Error fetching customer portal data:', error)
        // Return empty data structure on error
        return {
          customer: null,
          solarSystems: [],
          orders: [],
          serviceTickets: [],
          lifetimeMetrics: null,
          interactions: [],
          maintenanceSchedules: []
        }
      }
    },
    enabled: !!customerId,
  })
}

export const useCustomerSolarSystems = (customerId: string) => {
  return useQuery({
    queryKey: ['customerSolarSystems', customerId],
    queryFn: () => CustomerService.getSolarSystems(customerId),
    enabled: !!customerId,
  })
}

export const useCustomerOrders = (customerId: string) => {
  return useQuery({
    queryKey: ['customerOrders', customerId],
    queryFn: () => OrderService.getByCustomerId(customerId),
    enabled: !!customerId,
  })
}

export const useCustomerServiceTickets = (customerId: string) => {
  return useQuery({
    queryKey: ['customerServiceTickets', customerId],
    queryFn: () => ServiceTicketService.getByCustomerId(customerId),
    enabled: !!customerId,
  })
}

export const useCustomerLifetimeMetrics = (customerId: string) => {
  return useQuery({
    queryKey: ['customerLifetimeMetrics', customerId],
    queryFn: () => CustomerAnalyticsService.getLifetimeMetrics(customerId),
    enabled: !!customerId,
  })
}

export const useCustomerInteractions = (customerId: string) => {
  return useQuery({
    queryKey: ['customerInteractions', customerId],
    queryFn: () => CustomerAnalyticsService.getInteractions(customerId),
    enabled: !!customerId,
  })
}

export const useCustomerMaintenanceSchedules = (customerId: string) => {
  return useQuery({
    queryKey: ['customerMaintenanceSchedules', customerId],
    queryFn: () => CustomerService.getMaintenanceSchedules(customerId),
    enabled: !!customerId,
  })
}

// =====================================================
// CUSTOMER PORTAL DASHBOARD STATS
// =====================================================

export const useCustomerPortalStats = (customerId: string) => {
  const { data: portalData, isLoading, error } = useCustomerPortalData(customerId)

  if (isLoading || error || !portalData) {
    return {
      isLoading,
      error,
      stats: null
    }
  }

  const { solarSystems, orders, serviceTickets, maintenanceSchedules } = portalData

  // Calculate dashboard statistics with safe fallbacks
  const stats = {
    solarSystems: {
      total: solarSystems?.length || 0,
      operational: solarSystems?.filter(s => s.status === 'operational').length || 0,
      maintenance: solarSystems?.filter(s => s.status === 'maintenance').length || 0,
      offline: solarSystems?.filter(s => s.status === 'offline').length || 0
    },
    orders: {
      total: orders?.length || 0,
      pending: orders?.filter(o => o.status === 'pending').length || 0,
      completed: orders?.filter(o => o.status === 'delivered').length || 0,
      cancelled: orders?.filter(o => o.status === 'cancelled').length || 0
    },
    serviceTickets: {
      total: serviceTickets?.length || 0,
      open: serviceTickets?.filter(t => t.status === 'open').length || 0,
      inProgress: serviceTickets?.filter(t => t.status === 'in_progress').length || 0,
      resolved: serviceTickets?.filter(t => t.status === 'resolved').length || 0
    },
    maintenanceSchedules: {
      total: maintenanceSchedules?.length || 0,
      upcoming: maintenanceSchedules?.filter(m => 
        m.next_due_date && new Date(m.next_due_date) > new Date()
      ).length || 0,
      overdue: maintenanceSchedules?.filter(m => 
        m.next_due_date && new Date(m.next_due_date) < new Date() && m.is_active
      ).length || 0
    }
  }

  return {
    stats,
    isLoading,
    error
  }
}

// =====================================================
// CUSTOMER PORTAL ACTIVITY FEED
// =====================================================

export const useCustomerPortalActivity = (customerId: string) => {
  const { data: portalData, isLoading, error } = useCustomerPortalData(customerId)

  if (isLoading || error || !portalData) {
    return {
      isLoading,
      error,
      activity: []
    }
  }

  const { orders, serviceTickets, maintenanceSchedules, interactions } = portalData

  // Combine and sort recent activity with safe fallbacks
  const activity = [
    // Orders
    ...(orders || []).map(order => ({
      id: order.id,
      type: 'order' as const,
      title: `Order #${order.order_number || order.id}`,
      description: `Order ${order.status || 'unknown'}`,
      timestamp: order.created_at,
      status: order.status || 'unknown',
      priority: 'medium' as const
    })),
    
    // Service Tickets
    ...(serviceTickets || []).map(ticket => ({
      id: ticket.id,
      type: 'ticket' as const,
      title: `Support Ticket #${ticket.ticket_number || ticket.id}`,
      description: ticket.description || 'Support request',
      timestamp: ticket.created_at,
      status: ticket.status || 'unknown',
      priority: ticket.priority || 'medium'
    })),
    
    // Maintenance Schedules
    ...(maintenanceSchedules || []).map(schedule => ({
      id: schedule.id,
      type: 'maintenance' as const,
      title: `Maintenance Scheduled`,
      description: `System: ${schedule.solar_system_id || 'Unknown'}`,
      timestamp: schedule.next_due_date || schedule.created_at,
      status: schedule.is_active ? 'active' : 'inactive',
      priority: 'low' as const
    })),
    
    // Customer Interactions
    ...(interactions || []).map(interaction => ({
      id: interaction.id,
      type: 'interaction' as const,
      title: interaction.interaction_type || 'Customer Interaction',
      description: interaction.notes || 'Customer interaction',
      timestamp: interaction.created_at,
      status: 'completed' as const,
      priority: 'low' as const
    }))
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  .slice(0, 10) // Show last 10 activities

  return {
    activity,
    isLoading,
    error
  }
}
