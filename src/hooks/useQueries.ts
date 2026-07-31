import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ProductService, CustomerService, OrderService, AnalyticsService } from '@/services/api'
import { Product, Customer, Order, ProductCategory } from '@/types/database'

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

export const useProductCategories = () => {
  return useQuery({
    queryKey: ['product-categories'],
    queryFn: ProductService.getCategories,
  })
}

export const useCreateCategory = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ProductService.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-categories'] })
    },
  })
}

export const useUpdateCategory = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<ProductCategory> }) =>
      ProductService.updateCategory(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-categories'] })
    },
  })
}

export const useDeleteCategory = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ProductService.deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-categories'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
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

export const useCreateCustomer = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: CustomerService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
    },
  })
}

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Customer> }) =>
      CustomerService.update(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      queryClient.invalidateQueries({ queryKey: ['customers', id] })
    },
  })
}

export const useDeleteCustomer = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: CustomerService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
    },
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

export const useCreateOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: OrderService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      // Also invalidate products since stock quantities may have changed
      queryClient.invalidateQueries({ queryKey: ['products'] })
      // Invalidate dashboard overview since low stock counts may have changed
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] })
    },
  })
}

export const useUpdateOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Order> }) =>
      OrderService.update(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['orders', id] })
      // Also invalidate products since stock quantities may have changed
      queryClient.invalidateQueries({ queryKey: ['products'] })
      // Invalidate dashboard overview since low stock counts may have changed
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] })
    },
  })
}

export const useDeleteOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: OrderService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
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
    queryFn: () => AnalyticsService.getRevenueTracking(),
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
