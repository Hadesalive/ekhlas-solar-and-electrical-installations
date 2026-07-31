import { supabase } from '@/lib/supabase';
export interface SearchResult {
  id: string;
  type: 'product' | 'customer' | 'order' | 'solar_system';
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  url: string;
  relevance: number;
  metadata: Record<string, any>;
}

export interface SearchFilters {
  types?: ('product' | 'customer' | 'order' | 'solar_system')[];
  status?: string;
  category?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export class SearchService {
  // Global search across all entities
  static async globalSearch(query: string, filters?: SearchFilters): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    
    // Search products
    if (!filters?.types || filters.types.includes('product')) {
      const productResults = await this.searchProducts(query, filters);
      results.push(...productResults);
    }
    
    // Search customers
    if (!filters?.types || filters.types.includes('customer')) {
      const customerResults = await this.searchCustomers(query, filters);
      results.push(...customerResults);
    }
    
    // Search orders
    if (!filters?.types || filters.types.includes('order')) {
      const orderResults = await this.searchOrders(query, filters);
      results.push(...orderResults);
    }
    
    // Search solar systems
    if (!filters?.types || filters.types.includes('solar_system')) {
      const systemResults = await this.searchSolarSystems(query, filters);
      results.push(...systemResults);
    }
    
    // Sort by relevance and return top results
    return results
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 50);
  }

  // Search products with relevance scoring
  private static async searchProducts(query: string, filters?: SearchFilters): Promise<SearchResult[]> {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 2);
    
    const { data: products, error } = await supabase
      .from('products')
      .select('*, product_categories(name)')
      .or(searchTerms.map(term => 
        `name.ilike.%${term}%,sku.ilike.%${term}%,description.ilike.%${term}%`
      ).join(','))
      .limit(20);
    
    if (error || !products) return [];
    
    return products.map(product => {
      const relevance = this.calculateRelevance(query, [
        product.name,
        product.sku,
        product.description,
        product.product_categories?.name
      ].filter(Boolean));
      
      return {
        id: product.id,
        type: 'product' as const,
        title: product.name,
        subtitle: `SKU: ${product.sku}`,
        description: product.description || 'No description available',
        icon: 'inventory',
        url: `/dashboard/products/${product.id}`,
        relevance,
        metadata: {
          price: product.price,
          stock: product.stock_quantity,
          status: product.status,
          category: product.product_categories?.name
        }
      };
    });
  }

  // Search customers with relevance scoring
  private static async searchCustomers(query: string, filters?: SearchFilters): Promise<SearchResult[]> {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 2);
    
    const { data: customers, error } = await supabase
      .from('customers')
      .select('*')
      .or(searchTerms.map(term => 
        `first_name.ilike.%${term}%,last_name.ilike.%${term}%,email.ilike.%${term}%,customer_code.ilike.%${term}%`
      ).join(','))
      .limit(20);
    
    if (error || !customers) return [];
    
    return customers.map(customer => {
      const relevance = this.calculateRelevance(query, [
        customer.first_name,
        customer.last_name,
        customer.email,
        customer.customer_code
      ].filter(Boolean));
      
      return {
        id: customer.id,
        type: 'customer' as const,
        title: `${customer.first_name} ${customer.last_name}`,
        subtitle: customer.customer_code,
        description: customer.email,
        icon: 'person',
        url: `/dashboard/customers/${customer.id}`,
        relevance,
        metadata: {
          type: customer.customer_type,
          status: customer.status,
          city: customer.city,
          state: customer.state
        }
      };
    });
  }

  // Search orders with relevance scoring
  private static async searchOrders(query: string, filters?: SearchFilters): Promise<SearchResult[]> {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 2);
    
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*, customers(first_name, last_name, email)')
      .or(searchTerms.map(term => 
        `order_number.ilike.%${term}%,status.ilike.%${term}%,payment_status.ilike.%${term}%`
      ).join(','))
      .limit(20);
    
    if (error || !orders) return [];
    
    return orders.map(order => {
      const relevance = this.calculateRelevance(query, [
        order.order_number,
        order.status,
        order.payment_status,
        order.customers?.first_name,
        order.customers?.last_name
      ].filter(Boolean));
      
      return {
        id: order.id,
        type: 'order' as const,
        title: `Order ${order.order_number}`,
        subtitle: `${order.customers?.first_name} ${order.customers?.last_name}`,
        description: `Status: ${order.status} | Payment: ${order.payment_status}`,
        icon: 'shopping_cart',
        url: `/dashboard/orders/${order.id}`,
        relevance,
        metadata: {
          status: order.status,
          paymentStatus: order.payment_status,
          total: order.total_amount,
          customer: order.customers
        }
      };
    });
  }

  // Search solar systems with relevance scoring
  private static async searchSolarSystems(query: string, filters?: SearchFilters): Promise<SearchResult[]> {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 2);
    
    const { data: systems, error } = await supabase
      .from('solar_systems')
      .select('*, customers(first_name, last_name, email)')
      .or(searchTerms.map(term => 
        `system_type.ilike.%${term}%,status.ilike.%${term}%,inverter_type.ilike.%${term}%`
      ).join(','))
      .limit(20);
    
    if (error || !systems) return [];
    
    return systems.map(system => {
      const relevance = this.calculateRelevance(query, [
        system.system_type,
        system.status,
        system.inverter_type,
        system.customers?.first_name,
        system.customers?.last_name
      ].filter(Boolean));
      
      return {
        id: system.id,
        type: 'solar_system' as const,
        title: `${system.system_type} System`,
        subtitle: `${system.customers?.first_name} ${system.customers?.last_name}`,
        description: `${system.capacity_kw}kW | Status: ${system.status}`,
        icon: 'solar_power',
        url: `/dashboard/customers/${system.customer_id}`,
        relevance,
        metadata: {
          capacity: system.capacity_kw,
          status: system.status,
          installationDate: system.installation_date,
          customer: system.customers
        }
      };
    });
  }

  // Calculate relevance score based on search terms with fuzzy matching
  private static calculateRelevance(query: string, fields: string[]): number {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 2);
    let score = 0;
    
    fields.forEach(field => {
      if (!field) return;
      
      const fieldLower = field.toLowerCase();
      searchTerms.forEach(term => {
        // Exact matches (highest priority)
        if (fieldLower === term) {
          score += 100;
        }
        // Starts with (high priority)
        else if (fieldLower.startsWith(term)) {
          score += 50;
        }
        // Contains (medium priority)
        else if (fieldLower.includes(term)) {
          score += 25;
        }
        // Fuzzy match (lower priority but still relevant)
        else {
          const fuzzyScore = this.calculateFuzzyScore(term, fieldLower);
          if (fuzzyScore > 0.6) { // Only count if similarity is above 60%
            score += Math.floor(fuzzyScore * 15);
          }
        }
      });
    });
    
    return score;
  }

  // Calculate fuzzy similarity using Levenshtein distance
  private static calculateFuzzyScore(searchTerm: string, target: string): number {
    if (searchTerm.length === 0) return target.length === 0 ? 1 : 0;
    if (target.length === 0) return 0;
    
    const matrix = [];
    
    // Initialize matrix
    for (let i = 0; i <= target.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= searchTerm.length; j++) {
      matrix[0][j] = j;
    }
    
    // Fill matrix
    for (let i = 1; i <= target.length; i++) {
      for (let j = 1; j <= searchTerm.length; j++) {
        if (target.charAt(i - 1) === searchTerm.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          );
        }
      }
    }
    
    // Calculate similarity score (0 to 1)
    const maxLength = Math.max(searchTerm.length, target.length);
    const distance = matrix[target.length][searchTerm.length];
    return 1 - (distance / maxLength);
  }

  // Get search suggestions based on recent searches and popular terms
  static async getSearchSuggestions(): Promise<string[]> {
    return [
      'recent orders',
      'low stock products',
      'maintenance due',
      'high value customers',
      'pending payments',
      'solar panel inventory',
      'battery systems',
      'installation reports',
      'customer analytics',
      'revenue trends'
    ];
  }

  // Get search filters and categories
  static async getSearchFilters(): Promise<{
    categories: string[];
    statuses: string[];
    types: string[];
  }> {
    return {
      categories: ['Solar Panels', 'Inverters', 'Batteries', 'Mounting', 'Cables', 'Accessories'],
      statuses: ['active', 'pending', 'completed', 'cancelled', 'maintenance'],
      types: ['product', 'customer', 'order', 'solar_system']
    };
  }
}
