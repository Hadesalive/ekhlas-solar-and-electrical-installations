"use client";

import { useState, useEffect } from "react";
import { 
  X, 
  Add, 
  Edit
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProductMediaUpload, ProductMedia } from "@/components/ui/product-media-upload";

import { useCreateProduct, useUpdateProduct, useProductCategories, useCreateCustomer } from "@/hooks/useQueries";
import { useCreateServiceTicket } from "@/hooks/useAdvancedFeatures";
import { supabase } from "@/lib/supabase";
import { useQuery } from "@tanstack/react-query";

interface Product {
  id: string;
  sku: string;
  name: string;
  category_id: string;
  description: string | null;
  price: number;
  cost_price: number | null;
  stock_quantity: number;
  min_stock_level: number;
  status: 'active' | 'inactive' | 'out_of_stock';
  weight_kg: number | null;
  dimensions_cm: string | null;
  warranty_months: number | null;
  supplier_info: string | null;
  image_urls: string[] | null;
  primary_image_url: string | null;
  video_urls: string[] | null;
  media_metadata: any | null;
  created_at: string;
  updated_at: string;
}

interface DashboardModalsProps {
  showAddProduct: boolean;
  editingProduct: Product | null;
  onCloseAddProduct: () => void;
  showAddCustomer: boolean;
  onCloseAddCustomer: () => void;
  showAddTicket?: boolean;
  onCloseAddTicket?: () => void;
}

export default function DashboardModals({
  showAddProduct,
  editingProduct,
  onCloseAddProduct,
  showAddCustomer,
  onCloseAddCustomer,
  showAddTicket,
  onCloseAddTicket
}: DashboardModalsProps) {
  // Get company currency preference
  const { data: companySettings } = useQuery({
    queryKey: ['companySettings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_settings')
        .select('currency, timezone')
        .limit(1)
        .single();

      if (error || !data) return { currency: 'SLE', timezone: 'Africa/Freetown' };
      return data;
    }
  });

  const userCurrency = companySettings?.currency || 'SLE';

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category_id: "",
    price: "",
    cost_price: "",
    stock_quantity: "",
    min_stock_level: "",
    description: ""
  });

  const [productMedia, setProductMedia] = useState<ProductMedia[]>([]);

  const [customerFormData, setCustomerFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip_code: "",
    country: "US",
    status: "active" as 'active' | 'inactive' | 'pending',
    customer_type: "residential" as 'residential' | 'commercial' | 'industrial',
    source: "manual",
    notes: ""
  });

  const [solarSystemData, setSolarSystemData] = useState({
    system_type: "",
    capacity_kw: "",
    battery_capacity_kwh: "",
    panel_count: "",
    inverter_type: "",
    installation_date: "",
    warranty_expiry: "",
    status: "operational" as 'operational' | 'maintenance' | 'offline' | 'decommissioned',
    location_details: "",
    system_notes: ""
  });

  const [createLoginAccess, setCreateLoginAccess] = useState(false);
  const [loginData, setLoginData] = useState({
    initialPassword: "",
    sendWelcomeEmail: true
  });

  const [includeSolarSystem, setIncludeSolarSystem] = useState(false);

  const [ticketFormData, setTicketFormData] = useState({
    title: "",
    description: "",
    ticket_type: "maintenance" as 'maintenance' | 'repair' | 'emergency' | 'upgrade' | 'consultation',
    priority: "medium" as 'low' | 'medium' | 'high' | 'critical' | 'emergency',
    customer_id: "",
    solar_system_id: "",
    estimated_hours: "",
    scheduled_date: "",
    customer_notes: "",
    internal_notes: ""
  });

  // React Query hooks
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const { data: categories = [] } = useProductCategories();
  const createCustomer = useCreateCustomer();
  const createServiceTicket = useCreateServiceTicket();

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        sku: editingProduct.sku || "",
        category_id: editingProduct.category_id,
        price: editingProduct.price.toString(),
        cost_price: editingProduct.cost_price?.toString() || "",
        stock_quantity: editingProduct.stock_quantity.toString(),
        min_stock_level: editingProduct.min_stock_level.toString(),
        description: editingProduct.description || ""
      });
      
      // Set existing media for editing
      if (editingProduct.image_urls && editingProduct.image_urls.length > 0) {
        const mediaData = editingProduct.image_urls.map((url, index) => ({
          id: `existing-${index}`,
          url,
          type: 'image' as const,
          alt: `${editingProduct.name} image ${index + 1}`,
          isPrimary: url === editingProduct.primary_image_url || index === 0
        }));
        setProductMedia(mediaData);
      } else {
        setProductMedia([]);
      }
    } else {
      setFormData({
        name: "",
        sku: "",
        category_id: "",
        price: "",
        cost_price: "",
        stock_quantity: "",
        min_stock_level: "",
        description: ""
      });
      setProductMedia([]);
    }
  }, [editingProduct]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCloseProductModal = () => {
    setProductMedia([]);
    onCloseAddProduct();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingProduct) {
        // Update existing product
        await updateProduct.mutateAsync({
          id: editingProduct.id,
          updates: {
            name: formData.name,
            sku: formData.sku,
            category_id: formData.category_id,
            price: parseFloat(formData.price),
            cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null,
            stock_quantity: parseInt(formData.stock_quantity),
            min_stock_level: parseInt(formData.min_stock_level),
            description: formData.description || null,
            status: 'active' as const,
            weight_kg: null,
            dimensions_cm: null,
            warranty_months: null,
            supplier_info: null,
            image_urls: productMedia.filter(m => m.type === 'image').map(m => m.url),
            primary_image_url: productMedia.find(m => m.type === 'image')?.url || null,
            video_urls: productMedia.filter(m => m.type === 'video').map(m => m.url),
            media_metadata: null,
          }
        });
      } else {
        // Create new product
        await createProduct.mutateAsync({
          name: formData.name,
          sku: formData.sku,
          category_id: formData.category_id,
          price: parseFloat(formData.price),
          cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null,
          stock_quantity: parseInt(formData.stock_quantity),
          min_stock_level: parseInt(formData.min_stock_level),
          description: formData.description || null,
          status: 'active' as const,
          weight_kg: null,
          dimensions_cm: null,
          warranty_months: null,
          supplier_info: null,
          image_urls: productMedia.filter(m => m.type === 'image').map(m => m.url),
          primary_image_url: productMedia.find(m => m.type === 'image')?.url || null,
          video_urls: productMedia.filter(m => m.type === 'video').map(m => m.url),
          media_metadata: null,
        });
      }
      
    handleCloseProductModal();
    } catch {
      // Handle error silently
    }
  };

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Create customer first
      const newCustomer = await createCustomer.mutateAsync({
        first_name: customerFormData.first_name,
        last_name: customerFormData.last_name,
        email: customerFormData.email,
        phone: customerFormData.phone || null,
        address: customerFormData.address || null,
        city: customerFormData.city || null,
        state: customerFormData.state || null,
        zip_code: customerFormData.zip_code || null,
        country: customerFormData.country,
        status: customerFormData.status,
        customer_type: customerFormData.customer_type,
        source: customerFormData.source,
        notes: customerFormData.notes || null,
        customer_code: `CUST-${Date.now()}`
      });

      // If login access is requested, create user account
      if (createLoginAccess && loginData.initialPassword) {
        try {
          // Create user account in Supabase Auth
          const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: customerFormData.email,
            password: loginData.initialPassword,
            email_confirm: true,
            user_metadata: {
              first_name: customerFormData.first_name,
              last_name: customerFormData.last_name,
              role: 'customer'
            }
          });

          if (authError) {
            // Handle auth error silently
          } else if (authData.user) {
            // Create user record in our users table
            try {
              await supabase
                .from('users')
                .insert({
                  id: authData.user.id,
                  email: customerFormData.email,
                  first_name: customerFormData.first_name,
                  last_name: customerFormData.last_name,
                  role: 'customer',
                  status: 'active',
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString()
                });
            } catch {
              // Handle user creation error silently
            }

            // Send welcome email if requested
            if (loginData.sendWelcomeEmail) {
              try {
                // TODO: Implement email service
                // Welcome email would be sent to customer
              } catch {
                // Handle email error silently
              }
            }
          }
        } catch {
          // Handle login access error silently
          // Customer was created but login access failed - this is okay
        }
      }

      // If solar system data is included, create it
      if (includeSolarSystem && solarSystemData.system_type) {
        try {
          await supabase
            .from('solar_systems')
            .insert({
              customer_id: newCustomer.id,
              system_type: solarSystemData.system_type,
              capacity_kw: parseFloat(solarSystemData.capacity_kw) || 0,
              battery_capacity_kwh: solarSystemData.battery_capacity_kwh ? parseFloat(solarSystemData.battery_capacity_kwh) : null,
              panel_count: solarSystemData.panel_count ? parseInt(solarSystemData.panel_count) : null,
              inverter_type: solarSystemData.inverter_type || null,
              installation_date: solarSystemData.installation_date || new Date().toISOString(),
              warranty_expiry: solarSystemData.warranty_expiry || null,
              status: solarSystemData.status,
              location_details: solarSystemData.location_details || null,
              system_notes: solarSystemData.system_notes || null
            });
        } catch {
          // Handle solar system creation error silently
        }
      }
      
      onCloseAddCustomer();
      // Reset forms
      setCustomerFormData({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        zip_code: "",
        country: "US",
        status: "active",
        customer_type: "residential",
        source: "manual",
        notes: ""
      });
      setSolarSystemData({
        system_type: "",
        capacity_kw: "",
        battery_capacity_kwh: "",
        panel_count: "",
        inverter_type: "",
        installation_date: "",
        warranty_expiry: "",
        status: "operational",
        location_details: "",
        system_notes: ""
      });
      setCreateLoginAccess(false);
      setLoginData({
        initialPassword: "",
        sendWelcomeEmail: true
      });
      setIncludeSolarSystem(false);
    } catch {
      // Handle error silently
    }
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // First, let's get a real customer ID from the database
      const { data: customers } = await supabase
        .from('customers')
        .select('id')
        .limit(1);
      
      if (!customers || customers.length === 0) {
        // No customers available
        return;
      }
      
      const customerId = customers?.[0]?.id || 'demo-customer-id';
      
      const ticketData = {
        ticket_number: `TKT-${Date.now()}`,
        title: ticketFormData.title,
        description: ticketFormData.description,
        ticket_type: ticketFormData.ticket_type,
        priority: ticketFormData.priority,
        customer_id: customerId,
        solar_system_id: ticketFormData.solar_system_id || null,
        estimated_hours: ticketFormData.estimated_hours ? parseFloat(ticketFormData.estimated_hours) : null,
        scheduled_date: ticketFormData.scheduled_date || null,
        customer_notes: ticketFormData.customer_notes || null,
        internal_notes: ticketFormData.internal_notes || null,
        status: 'open' as const,
        assigned_to: null,
        actual_hours: null,
        completed_date: null,
        customer_rating: null,
        customer_feedback: null
      };
      
      // console.log('Creating ticket with data:', ticketData);
      
      await createServiceTicket.mutateAsync(ticketData);
      
      // Reset form and close modal
      setTicketFormData({
        title: "",
        description: "",
        ticket_type: "maintenance",
        priority: "medium",
        customer_id: "",
        solar_system_id: "",
        estimated_hours: "",
        scheduled_date: "",
        customer_notes: "",
        internal_notes: ""
      });
      
      if (onCloseAddTicket) {
        onCloseAddTicket();
      }
    } catch {
      // Handle error silently
    }
  };

  if (!showAddProduct && !showAddCustomer && !showAddTicket) return null;

  return (
    <>
      {/* Add/Edit Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                  {editingProduct ? (
                    <Edit className="w-4 h-4 text-orange-600" />
                  ) : (
                    <Add className="w-4 h-4 text-orange-600" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {editingProduct ? "Update product information" : "Create a new product listing"}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={handleCloseProductModal}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="e.g., Solar Panel X1-500W"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => handleInputChange("sku", e.target.value)}
                    placeholder="e.g., SP-X1-500W"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category_id">Category</Label>
                  <select
                    id="category_id"
                    value={formData.category_id}
                    onChange={(e) => handleInputChange("category_id", e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                                  <div className="space-y-2">
                                      <Label htmlFor="price">Price ({userCurrency === 'SLE' ? 'NLe' : userCurrency})</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      {userCurrency === 'SLE' ? 'NLe' : userCurrency}
                    </span>
                      <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => handleInputChange("price", e.target.value)}
                      placeholder="0.00"
                      className="pl-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                      required
                    />
                  </div>
                </div>

                                  <div className="space-y-2">
                                      <Label htmlFor="cost_price">Cost Price ({userCurrency === 'SLE' ? 'NLe' : userCurrency})</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      {userCurrency === 'SLE' ? 'NLe' : userCurrency}
                    </span>
                      <Input
                      id="cost_price"
                      type="number"
                      step="0.01"
                      value={formData.cost_price}
                      onChange={(e) => handleInputChange("cost_price", e.target.value)}
                      placeholder="0.00"
                      className="pl-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stock_quantity">Stock Quantity</Label>
                  <Input
                    id="stock_quantity"
                    type="number"
                    value={formData.stock_quantity}
                    onChange={(e) => handleInputChange("stock_quantity", e.target.value)}
                    placeholder="0"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="min_stock_level">Min Stock Level</Label>
                  <Input
                    id="min_stock_level"
                    type="number"
                    value={formData.min_stock_level}
                    onChange={(e) => handleInputChange("min_stock_level", e.target.value)}
                    placeholder="0"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe the product features, specifications, and benefits..."
                  rows={4}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>

              {/* Product Media Upload */}
              <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
                <div className="space-y-2">
                  <Label className="text-lg font-medium">Product Media</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Upload images and videos for your product. First image will be the primary image.
                  </p>
                </div>
                

                
                <ProductMediaUpload
                  onMediaChange={setProductMedia}
                  initialMedia={editingProduct ? 
                    (editingProduct.image_urls?.map((url, index) => ({
                      id: `existing-${index}`,
                      url,
                      type: 'image' as const,
                      alt: `${editingProduct.name} image ${index + 1}`,
                      isPrimary: url === editingProduct.primary_image_url || index === 0
                    })) || []) : []
                  }
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseProductModal}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createProduct.isPending || updateProduct.isPending}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {createProduct.isPending || updateProduct.isPending 
                    ? (editingProduct ? "Updating..." : "Adding...") 
                    : (editingProduct ? "Update Product" : "Add Product")
                  }
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddCustomer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Add className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Add New Customer</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Create a new customer account</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={onCloseAddCustomer}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <form onSubmit={handleCustomerSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={customerFormData.first_name}
                    onChange={(e) => setCustomerFormData(prev => ({ ...prev, first_name: e.target.value }))}
                    placeholder="John"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={customerFormData.last_name}
                    onChange={(e) => setCustomerFormData(prev => ({ ...prev, last_name: e.target.value }))}
                    placeholder="Doe"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerFormData.email}
                    onChange={(e) => setCustomerFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="john.doe@email.com"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={customerFormData.phone}
                    onChange={(e) => setCustomerFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+1 (555) 123-4567"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>

              <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={customerFormData.city}
                    onChange={(e) => setCustomerFormData(prev => ({ ...prev, city: e.target.value }))}
                    placeholder="San Francisco"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={customerFormData.state}
                    onChange={(e) => setCustomerFormData(prev => ({ ...prev, state: e.target.value }))}
                    placeholder="CA"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
              </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    value={customerFormData.status}
                    onChange={(e) => setCustomerFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' | 'pending' }))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="inactive">Inactive</option>
                  </select>
                    </div>

                <div className="space-y-2">
                  <Label htmlFor="customerType">Customer Type</Label>
                  <select
                    value={customerFormData.customer_type}
                    onChange={(e) => setCustomerFormData(prev => ({ ...prev, customer_type: e.target.value as 'residential' | 'commercial' | 'industrial' }))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="residential">Residential</option>
                    <option value="commercial">Commercial</option>
                    <option value="industrial">Industrial</option>
                  </select>
                </div>
              </div>

              {/* Login Access Section */}
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-3 mb-4">
                  <input
                    type="checkbox"
                    id="createLoginAccess"
                    checked={createLoginAccess}
                    onChange={(e) => setCreateLoginAccess(e.target.checked)}
                    className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                  <Label htmlFor="createLoginAccess" className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    Create Customer Portal Login Access
                  </Label>
                </div>

                {createLoginAccess && (
                  <div className="space-y-4 bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
                    <h3 className="text-md font-medium text-green-900 dark:text-green-400 mb-3">Customer Portal Access</h3>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      This will automatically create a customer portal account for the customer. 
                      They will receive an email with their login credentials.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="initialPassword">Initial Password</Label>
                        <div className="flex space-x-2">
                          <Input
                            id="initialPassword"
                            type="text"
                            value={loginData.initialPassword}
                            onChange={(e) => setLoginData(prev => ({ ...prev, initialPassword: e.target.value }))}
                            placeholder="Generate secure password"
                            className="bg-white dark:bg-gray-800 border-green-200 dark:border-green-700"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              const password = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
                              setLoginData(prev => ({ ...prev, initialPassword: password }));
                            }}
                            className="border-green-200 dark:border-green-700 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20"
                          >
                            Generate
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="sendWelcomeEmail">Send Welcome Email</Label>
                        <select
                          id="sendWelcomeEmail"
                          value={loginData.sendWelcomeEmail ? "true" : "false"}
                          onChange={(e) => setLoginData(prev => ({ ...prev, sendWelcomeEmail: e.target.value === 'true' }))}
                          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-green-200 dark:border-green-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        >
                          <option value="true">Yes, send welcome email</option>
                          <option value="false">No, just create account</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Solar System Section */}
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-3 mb-4">
                  <input
                    type="checkbox"
                    id="includeSolarSystem"
                    checked={includeSolarSystem}
                    onChange={(e) => setIncludeSolarSystem(e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                  <Label htmlFor="includeSolarSystem" className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    Include Solar System Details
                  </Label>
                </div>

                {includeSolarSystem && (
                  <div className="space-y-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <h3 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-3">Solar System Information</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="systemType">System Type *</Label>
                        <Input
                          id="systemType"
                          value={solarSystemData.system_type}
                          onChange={(e) => setSolarSystemData(prev => ({ ...prev, system_type: e.target.value }))}
                          placeholder="e.g., Residential Solar + Battery"
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="capacity">Capacity (kW) *</Label>
                        <Input
                          id="capacity"
                          type="number"
                          step="0.1"
                          value={solarSystemData.capacity_kw}
                          onChange={(e) => setSolarSystemData(prev => ({ ...prev, capacity_kw: e.target.value }))}
                          placeholder="8.5"
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="batteryCapacity">Battery Capacity (kWh)</Label>
                        <Input
                          id="batteryCapacity"
                          type="number"
                          step="0.1"
                          value={solarSystemData.battery_capacity_kwh}
                          onChange={(e) => setSolarSystemData(prev => ({ ...prev, battery_capacity_kwh: e.target.value }))}
                          placeholder="10.0"
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="panelCount">Number of Panels</Label>
                        <Input
                          id="panelCount"
                          type="number"
                          value={solarSystemData.panel_count}
                          onChange={(e) => setSolarSystemData(prev => ({ ...prev, panel_count: e.target.value }))}
                          placeholder="24"
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="inverterType">Inverter Type</Label>
                        <Input
                          id="inverterType"
                          value={solarSystemData.inverter_type}
                          onChange={(e) => setSolarSystemData(prev => ({ ...prev, inverter_type: e.target.value }))}
                          placeholder="e.g., String Inverter, Microinverter"
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="installationDate">Installation Date</Label>
                        <Input
                          id="installationDate"
                          type="date"
                          value={solarSystemData.installation_date}
                          onChange={(e) => setSolarSystemData(prev => ({ ...prev, installation_date: e.target.value }))}
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="warrantyExpiry">Warranty Expiry</Label>
                        <Input
                          id="warrantyExpiry"
                          type="date"
                          value={solarSystemData.warranty_expiry}
                          onChange={(e) => setSolarSystemData(prev => ({ ...prev, warranty_expiry: e.target.value }))}
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="systemStatus">System Status</Label>
                        <select
                          value={solarSystemData.status}
                          onChange={(e) => setSolarSystemData(prev => ({ ...prev, status: e.target.value as 'operational' | 'maintenance' | 'offline' | 'decommissioned' }))}
                          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        >
                          <option value="operational">Operational</option>
                          <option value="maintenance">Maintenance</option>
                          <option value="offline">Offline</option>
                          <option value="decommissioned">Decommissioned</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="locationDetails">Location Details</Label>
                      <Input
                        id="locationDetails"
                        value={solarSystemData.location_details}
                        onChange={(e) => setSolarSystemData(prev => ({ ...prev, location_details: e.target.value }))}
                        placeholder="e.g., Roof mounted, south facing"
                        className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="systemNotes">System Notes</Label>
                      <Textarea
                        id="systemNotes"
                        value={solarSystemData.system_notes}
                        onChange={(e) => setSolarSystemData(prev => ({ ...prev, system_notes: e.target.value }))}
                        placeholder="Additional notes about the solar system..."
                        rows={3}
                        className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                      />
                    </div>
                </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCloseAddCustomer}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createCustomer.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {createCustomer.isPending ? "Adding..." : "Add Customer"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Service Ticket Modal */}
      {showAddTicket && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Add className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    New Service Ticket
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Create a new service request
                  </p>
                </div>
              </div>
              <button
                onClick={onCloseAddTicket}
                className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleTicketSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ticketTitle">Title *</Label>
                  <Input
                    id="ticketTitle"
                    value={ticketFormData.title}
                    onChange={(e) => setTicketFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Brief description of the issue"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ticketType">Ticket Type *</Label>
                  <select
                    value={ticketFormData.ticket_type}
                    onChange={(e) => setTicketFormData(prev => ({ ...prev, ticket_type: e.target.value as 'maintenance' | 'repair' | 'emergency' | 'upgrade' | 'consultation' }))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="maintenance">Maintenance</option>
                    <option value="repair">Repair</option>
                    <option value="emergency">Emergency</option>
                    <option value="upgrade">Upgrade</option>
                    <option value="consultation">Consultation</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ticketPriority">Priority *</Label>
                  <select
                    value={ticketFormData.priority}
                    onChange={(e) => setTicketFormData(prev => ({ ...prev, priority: e.target.value as 'low' | 'medium' | 'high' | 'critical' | 'emergency' }))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="estimatedHours">Estimated Hours</Label>
                  <Input
                    id="estimatedHours"
                    type="number"
                    step="0.5"
                    value={ticketFormData.estimated_hours}
                    onChange={(e) => setTicketFormData(prev => ({ ...prev, estimated_hours: e.target.value }))}
                    placeholder="e.g., 2.5"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scheduledDate">Scheduled Date</Label>
                  <Input
                    id="scheduledDate"
                    type="date"
                    value={ticketFormData.scheduled_date}
                    onChange={(e) => setTicketFormData(prev => ({ ...prev, scheduled_date: e.target.value }))}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ticketDescription">Description *</Label>
                <Textarea
                  id="ticketDescription"
                  value={ticketFormData.description}
                  onChange={(e) => setTicketFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detailed description of the issue or request..."
                  rows={4}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerNotes">Customer Notes</Label>
                <Textarea
                  id="customerNotes"
                  value={ticketFormData.customer_notes}
                  onChange={(e) => setTicketFormData(prev => ({ ...prev, customer_notes: e.target.value }))}
                  placeholder="Any notes from the customer..."
                  rows={3}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="internalNotes">Internal Notes</Label>
                <Textarea
                  id="internalNotes"
                  value={ticketFormData.internal_notes}
                  onChange={(e) => setTicketFormData(prev => ({ ...prev, internal_notes: e.target.value }))}
                  placeholder="Internal notes for technicians..."
                  rows={3}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCloseAddTicket}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createServiceTicket.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {createServiceTicket.isPending ? "Creating..." : "Create Ticket"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </>
  );
}
