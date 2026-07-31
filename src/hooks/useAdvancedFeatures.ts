import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  ServiceTicketService,
  CustomerPortalService,
  CustomerAnalyticsService,
  MaintenanceService,
  MonitoringService,
  BillingService,
  NotificationService
} from '@/services/api'
import { 
  ServiceTicket,
  CustomerPreferences,
  MaintenanceSchedule,
} from '@/types/database'

// =====================================================
// SERVICE TICKET HOOKS
// =====================================================

export const useServiceTickets = () => {
  return useQuery({
    queryKey: ['serviceTickets'],
    queryFn: ServiceTicketService.getAll,
  })
}

export const useServiceTicket = (id: string) => {
  return useQuery({
    queryKey: ['serviceTicket', id],
    queryFn: () => ServiceTicketService.getById(id),
    enabled: !!id,
  })
}

export const useServiceTicketSummary = () => {
  return useQuery({
    queryKey: ['serviceTicketSummary'],
    queryFn: ServiceTicketService.getSummary,
  })
}

export const useCreateServiceTicket = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ServiceTicketService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTickets'] })
      queryClient.invalidateQueries({ queryKey: ['serviceTicketSummary'] })
    },
  })
}

export const useUpdateServiceTicket = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<ServiceTicket> }) =>
      ServiceTicketService.update(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceTicket', id] })
      queryClient.invalidateQueries({ queryKey: ['serviceTickets'] })
      queryClient.invalidateQueries({ queryKey: ['serviceTicketSummary'] })
    },
  })
}

export const useDeleteServiceTicket = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ServiceTicketService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTickets'] })
      queryClient.invalidateQueries({ queryKey: ['serviceTicketSummary'] })
    },
  })
}

// =====================================================
// CUSTOMER PORTAL HOOKS
// =====================================================

export const useCreateCustomerPortalAccount = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: CustomerPortalService.createAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
    },
  })
}

export const useCustomerPreferences = (customerId: string) => {
  return useQuery({
    queryKey: ['customerPreferences', customerId],
    queryFn: () => CustomerPortalService.getPreferences(customerId),
    enabled: !!customerId,
  })
}

export const useUpdateCustomerPreferences = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<CustomerPreferences> }) =>
      CustomerPortalService.updatePreferences(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['customerPreferences', id] })
    },
  })
}

// =====================================================
// CUSTOMER ANALYTICS HOOKS
// =====================================================

export const useCustomerLifetimeMetrics = (customerId: string) => {
  return useQuery({
    queryKey: ['customerLifetimeMetrics', customerId],
    queryFn: () => CustomerAnalyticsService.getLifetimeMetrics(customerId),
    enabled: !!customerId,
  })
}

export const useSolarSystemPerformance = (solarSystemId: string) => {
  return useQuery({
    queryKey: ['solarSystemPerformance', solarSystemId],
    queryFn: () => CustomerAnalyticsService.getPerformanceData(solarSystemId),
    enabled: !!solarSystemId,
  })
}

export const useCustomerInteractions = (customerId: string) => {
  return useQuery({
    queryKey: ['customerInteractions', customerId],
    queryFn: () => CustomerAnalyticsService.getInteractions(customerId),
    enabled: !!customerId,
  })
}

export const useCustomerTags = () => {
  return useQuery({
    queryKey: ['customerTags'],
    queryFn: CustomerAnalyticsService.getTags,
  })
}

export const useAssignCustomerTag = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: CustomerAnalyticsService.assignTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      queryClient.invalidateQueries({ queryKey: ['customerLifetimeMetrics'] })
    },
  })
}

export const useRemoveCustomerTag = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: CustomerAnalyticsService.removeTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      queryClient.invalidateQueries({ queryKey: ['customerLifetimeMetrics'] })
    },
  })
}

// =====================================================
// MAINTENANCE HOOKS
// =====================================================

export const useMaintenanceSchedules = (solarSystemId: string) => {
  return useQuery({
    queryKey: ['maintenanceSchedules', solarSystemId],
    queryFn: () => MaintenanceService.getSchedules(solarSystemId),
    enabled: !!solarSystemId,
  })
}

export const useCreateMaintenanceSchedule = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: MaintenanceService.createSchedule,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['maintenanceSchedules', variables.solar_system_id] })
    },
  })
}

export const useUpdateMaintenanceSchedule = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<MaintenanceSchedule> }) =>
      MaintenanceService.updateSchedule(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenanceSchedules'] })
    },
  })
}

export const useSolarSystemPerformanceSummary = () => {
  return useQuery({
    queryKey: ['solarSystemPerformanceSummary'],
    queryFn: MaintenanceService.getPerformanceSummary,
  })
}

// =====================================================
// MONITORING HOOKS
// =====================================================

export const useSystemMonitoringData = (solarSystemId: string, hours: number = 24) => {
  return useQuery({
    queryKey: ['systemMonitoringData', solarSystemId, hours],
    queryFn: () => MonitoringService.getSystemData(solarSystemId, hours),
    enabled: !!solarSystemId,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time data
  })
}

export const useActiveAlerts = () => {
  return useQuery({
    queryKey: ['activeAlerts'],
    queryFn: MonitoringService.getActiveAlerts,
    refetchInterval: 60000, // Refetch every minute for alerts
  })
}

export const useAcknowledgeAlert = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ alertId, userId }: { alertId: string; userId: string }) =>
      MonitoringService.acknowledgeAlert(alertId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeAlerts'] })
    },
  })
}

// =====================================================
// BILLING HOOKS
// =====================================================

export const useServiceContracts = (customerId: string) => {
  return useQuery({
    queryKey: ['serviceContracts', customerId],
    queryFn: () => BillingService.getContracts(customerId),
    enabled: !!customerId,
  })
}

export const useInvoices = (customerId: string) => {
  return useQuery({
    queryKey: ['invoices', customerId],
    queryFn: () => BillingService.getInvoices(customerId),
    enabled: !!customerId,
  })
}

export const useAllInvoices = () => {
  return useQuery({
    queryKey: ['invoices', 'all'],
    queryFn: BillingService.getAllInvoices,
  })
}

export const useInvoice = (id: string) => {
  return useQuery({
    queryKey: ['invoices', id],
    queryFn: () => BillingService.getInvoiceById(id),
    enabled: !!id,
  })
}

export const useCreateInvoice = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: BillingService.createInvoice,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['invoices', variables.customer_id] })
      queryClient.invalidateQueries({ queryKey: ['invoices', 'all'] })
    },
  })
}

export const useUpdateInvoiceStatus = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ invoiceId, status, paymentMethod }: { 
      invoiceId: string; 
      status: 'pending' | 'paid' | 'overdue' | 'cancelled'; 
      paymentMethod?: string 
    }) => BillingService.updateInvoiceStatus(invoiceId, status, paymentMethod),
    onSuccess: (_, { invoiceId }) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['invoices', invoiceId] })
    },
  })
}

export const useGenerateInvoiceFromOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: BillingService.generateInvoiceFromOrder,
    onSuccess: (_, orderId) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] })
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })
}

export const useGenerateQuoteFromOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: BillingService.generateQuoteFromOrder,
    onSuccess: (_, orderId) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] })
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })
}

export const useConvertQuoteToInvoice = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: BillingService.convertQuoteToInvoice,
    onSuccess: (_, quoteId) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['invoices', quoteId] })
    },
  })
}

export const useOverdueInvoices = () => {
  return useQuery({
    queryKey: ['invoices', 'overdue'],
    queryFn: BillingService.getOverdueInvoices,
  })
}

export const useInvoiceStats = () => {
  return useQuery({
    queryKey: ['invoices', 'stats'],
    queryFn: BillingService.getInvoiceStats,
  })
}

// =====================================================
// USER MANAGEMENT HOOKS
// =====================================================

// Note: UserService only provides getCurrentUser method
// For user management, use the existing useQueries hooks

// =====================================================
// NOTIFICATION HOOKS
// =====================================================

export const useNotifications = (userId: string) => {
  return useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => NotificationService.getForUser(userId),
    enabled: !!userId,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time notifications
  })
}

export const useUnreadNotificationCount = (userId: string) => {
  return useQuery({
    queryKey: ['unreadNotificationCount', userId],
    queryFn: () => NotificationService.getUnreadCount(userId),
    enabled: !!userId,
    refetchInterval: 30000,
  })
}

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: NotificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] })
    },
  })
}

export const useActivityLogs = (entityType?: string, entityId?: string) => {
  return useQuery({
    queryKey: ['activityLogs', entityType, entityId],
    queryFn: () => NotificationService.getActivityLogs(entityType, entityId),
  })
}

// =====================================================
// UTILITY HOOKS
// =====================================================

export const useInvalidateAll = () => {
  const queryClient = useQueryClient()
  
  return () => {
    queryClient.invalidateQueries()
  }
}

export const usePrefetchServiceTickets = () => {
  const queryClient = useQueryClient()
  
  return () => {
    queryClient.prefetchQuery({
      queryKey: ['serviceTickets'],
      queryFn: ServiceTicketService.getAll,
    })
  }
}

export const usePrefetchCustomerAnalytics = (customerId: string) => {
  const queryClient = useQueryClient()
  
  return () => {
    queryClient.prefetchQuery({
      queryKey: ['customerLifetimeMetrics', customerId],
      queryFn: () => CustomerAnalyticsService.getLifetimeMetrics(customerId),
    })
  }
}
