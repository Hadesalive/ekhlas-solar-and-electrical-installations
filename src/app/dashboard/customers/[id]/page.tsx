"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { 
  ArrowBack, 
  Edit, 
  Delete, 
  Email, 
  Phone, 
  LocationOn, 
  CalendarToday,
  ShoppingCart,
  AttachMoney,
  CheckCircle,
  Schedule,
  Cancel,
  SolarPower,
  BatteryChargingFull,
  Settings,
  Person,
  X,
  Refresh
} from "@mui/icons-material";
import { AlertTriangle, FileText, Sun, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCustomer, useUpdateCustomer, useDeleteCustomer } from "@/hooks/useQueries";
import LoadingSkeleton from "@/components/dashboard/LoadingSkeleton";
import MaintenanceTab from "@/components/dashboard/MaintenanceTab";
import { supabase } from "@/lib/supabase";

export default function CustomerDetailsPage() {
  const params = useParams();
  const router = useRouter();
  // const { theme } = useTheme();  // Remove this line since it's not used anymore since we removed the ThemeContext
  const customerId = params.id as string;
  const [isEditing, setIsEditing] = useState(false);
  const [showAddSolarSystem, setShowAddSolarSystem] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'solar-systems' | 'orders' | 'maintenance'>('overview');
  const [editFormData, setEditFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    status: 'active' as 'active' | 'inactive' | 'pending',
    customer_type: 'residential' as 'residential' | 'commercial' | 'industrial'
  });

  const [solarSystemForm, setSolarSystemForm] = useState({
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

  // Customer portal access management state
  const [portalAccess, setPortalAccess] = useState<{
    hasAccount: boolean;
    isActive: boolean;
    lastLogin: string | null;
    userAccount: any | null;
  } | null>(null);
  const [isManagingAccess, setIsManagingAccess] = useState(false);
  const [accessMessage, setAccessMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Real customer data from database
  const { data: customer, isLoading, error } = useCustomer(customerId);
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();

  // Check customer portal access status
  const checkPortalAccess = async () => {
    if (!customer) return;
    
    try {
      // Check if customer has a user account
      const { data: userAccount, error: userError } = await supabase
        .from('users')
        .select('id, email, first_name, last_name, role, status, last_login')
        .eq('email', customer.email)
        .eq('role', 'customer')
        .single();

      // Check if customer has portal access linked
      const { data: portalAccount } = await supabase
        .from('customer_portal_accounts')
        .select('*')
        .eq('customer_id', customer.id)
        .single();

      setPortalAccess({
        hasAccount: !!userAccount && !userError,
        isActive: !!(userAccount && userAccount.status === 'active' && portalAccount && portalAccount.is_active),
        lastLogin: userAccount?.last_login || null,
        userAccount: userAccount
      });
    } catch (error) {
      console.error('Error checking portal access:', error);
      setPortalAccess({
        hasAccount: false,
        isActive: false,
        lastLogin: null,
        userAccount: null
      });
    }
  };

  // Toggle portal access
  const togglePortalAccess = async () => {
    if (!customer || !portalAccess) return;
    
    setIsManagingAccess(true);
    setAccessMessage(null);
    
    try {
      if (portalAccess.hasAccount && portalAccess.isActive) {
        // Deactivate portal access
        const { error: deactivateError } = await supabase
          .from('customer_portal_accounts')
          .update({ is_active: false })
          .eq('customer_id', customer.id);
        
        if (deactivateError) throw deactivateError;
        
        setPortalAccess(prev => prev ? { ...prev, isActive: false } : null);
        setAccessMessage({ type: 'success', message: 'Portal access deactivated successfully' });
      } else if (portalAccess.hasAccount && !portalAccess.isActive) {
        // Reactivate portal access
        const { error: reactivateError } = await supabase
          .from('customer_portal_accounts')
          .update({ is_active: true })
          .eq('customer_id', customer.id);
        
        if (reactivateError) throw reactivateError;
        
        setPortalAccess(prev => prev ? { ...prev, isActive: true } : null);
        setAccessMessage({ type: 'success', message: 'Portal access reactivated successfully' });
      } else {
        // Create portal access
        const response = await fetch('/api/admin/create-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: customer.email,
            password: Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-4).toUpperCase(),
            firstName: customer.first_name,
            lastName: customer.last_name,
            role: 'customer'
          })
        });

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.error || 'Failed to create user account');
        }

        const result = await response.json();
        
        // Link customer to portal account
        const { error: linkError } = await supabase
          .from('customer_portal_accounts')
          .insert({
            customer_id: customer.id,
            user_id: result.user.id,
            portal_username: customer.email,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        
        if (linkError) throw linkError;
        
        // Refresh portal access status
        await checkPortalAccess();
        setAccessMessage({ type: 'success', message: 'Portal access created and activated successfully' });
      }
    } catch (error: any) {
      console.error('Error managing portal access:', error);
      setAccessMessage({ type: 'error', message: `Failed to manage portal access: ${error.message}` });
    } finally {
      setIsManagingAccess(false);
    }
  };

  // Check portal access when customer data loads
  useEffect(() => {
    if (customer) {
      checkPortalAccess();
    }
  }, [customer]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <LoadingSkeleton type="cards" rows={8} />
        </div>
      </div>
    );
  }

  // Show error state
  if (error || !customer) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <Person className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Customer Not Found
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {error ? error.message : 'The customer you are looking for does not exist.'}
            </p>
            <Button onClick={() => router.back()} variant="outline">
              <ArrowBack className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending': return <Schedule className="w-4 h-4 text-yellow-500" />;
      case 'inactive': return <Cancel className="w-4 h-4 text-red-500" />;
      default: return <Schedule className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'inactive': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };







  const handleEdit = () => {
    setEditFormData({
      first_name: customer.first_name,
      last_name: customer.last_name,
      email: customer.email,
      phone: customer.phone || '',
      city: customer.city || '',
      state: customer.state || '',
      status: customer.status,
      customer_type: customer.customer_type
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await updateCustomer.mutateAsync({
        id: customer.id,
        updates: editFormData
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update customer:', error);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleDelete = async () => {
    try {
      await deleteCustomer.mutateAsync(customer.id);
      router.push('/dashboard/customers');
    } catch (error) {
      console.error('Failed to delete customer:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setEditFormData(prev => ({ ...prev, [field]: value }));
  };



  const handleSolarSystemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await supabase
        .from('solar_systems')
        .insert({
          customer_id: customer.id,
          system_type: solarSystemForm.system_type,
          capacity_kw: parseFloat(solarSystemForm.capacity_kw) || 0,
          battery_capacity_kwh: solarSystemForm.battery_capacity_kwh ? parseFloat(solarSystemForm.battery_capacity_kwh) : null,
          panel_count: solarSystemForm.panel_count ? parseInt(solarSystemForm.panel_count) : null,
          inverter_type: solarSystemForm.inverter_type || null,
          installation_date: solarSystemForm.installation_date || new Date().toISOString(),
          warranty_expiry: solarSystemForm.warranty_expiry || null,
          status: solarSystemForm.status,
          location_details: solarSystemForm.location_details || null,
          system_notes: solarSystemForm.system_notes || null
        });
      
      setShowAddSolarSystem(false);
      // Reset form
      setSolarSystemForm({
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
      
      // Refresh customer data
      window.location.reload();
    } catch (error) {
      console.error('Failed to create solar system:', error);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <ArrowBack className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Customer Details</h1>
              <p className="text-gray-600 dark:text-gray-400">Manage customer information and solar system</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {!isEditing ? (
              <>
                <Button variant="outline" onClick={handleEdit} className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowAddSolarSystem(true)}
                  className="bg-white border-blue-300 text-blue-700 hover:bg-blue-600 hover:border-blue-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
                >
                  <SolarPower className="w-4 h-4 mr-2" />
                  Add Solar System
                </Button>
                <Button variant="outline" onClick={handleDelete} className="bg-white border-red-300 text-red-700 hover:bg-red-600 hover:border-red-500 hover:text-white dark:bg-gray-800 dark:border-red-600 dark:text-red-400 dark:hover:bg-red-700 dark:hover:border-red-600 dark:hover:text-white transition-all duration-200">
                  <Delete className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={handleCancel} className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200">
                  Cancel
                </Button>
                <Button onClick={handleSave} className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200">
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Customer Info Card */}
        <Card className="mb-8 bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Customer Information
              </CardTitle>
              <div className="flex items-center space-x-2">
                {getStatusIcon(customer.status)}
                <Badge className={getStatusColor(customer.status)}>
                  {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                    <Person className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                  </div>
                  <div>
                    {isEditing ? (
                      <div className="space-y-2">
                        <Input
                          value={editFormData.first_name}
                          onChange={(e) => handleInputChange("first_name", e.target.value)}
                          placeholder="First Name"
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                        />
                        <Input
                          value={editFormData.last_name}
                          onChange={(e) => handleInputChange("last_name", e.target.value)}
                          placeholder="Last Name"
                          className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                        />
                      </div>
                    ) : (
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        {customer.first_name} {customer.last_name}
                      </h3>
                    )}
                    <p className="text-sm text-gray-500 dark:text-gray-400">Customer ID: {customer.id}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Email className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <Input
                        value={editFormData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        className="flex-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                      />
                    ) : (
                      <span className="text-sm text-gray-900 dark:text-gray-100">{customer.email}</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <Input
                        value={editFormData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        className="flex-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                      />
                    ) : (
                      <span className="text-sm text-gray-900 dark:text-gray-100">{customer.phone}</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-3">
                    <LocationOn className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <div className="flex space-x-2">
                        <Input
                          value={editFormData.city}
                          onChange={(e) => handleInputChange("city", e.target.value)}
                          placeholder="City"
                          className="w-24 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                        />
                        <Input
                          value={editFormData.state}
                          onChange={(e) => handleInputChange("state", e.target.value)}
                          placeholder="State"
                          className="w-24 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                        />
                      </div>
                    ) : (
                      <span className="text-sm text-gray-900 dark:text-gray-100">
                        {customer.city && customer.state ? `${customer.city}, ${customer.state}` : customer.address || 'No location'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-3">
                    <CalendarToday className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900 dark:text-gray-100">
                      Joined: {new Date(customer.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {isEditing && (
                    <>
                      <div className="flex items-center space-x-3">
                        <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Status:</Label>
                        <select
                          value={editFormData.status}
                          onChange={(e) => handleInputChange("status", e.target.value as 'active' | 'inactive' | 'pending')}
                          className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-sm text-gray-900 dark:text-gray-100 focus:border-orange-500 focus:ring-orange-500"
                        >
                          <option value="active">Active</option>
                          <option value="pending">Pending</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer Type:</Label>
                        <select
                          value={editFormData.customer_type}
                          onChange={(e) => handleInputChange("customer_type", e.target.value as 'residential' | 'commercial' | 'industrial')}
                          className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-sm text-gray-900 dark:text-gray-100 focus:border-orange-500 focus:ring-orange-500"
                        >
                          <option value="residential">Residential</option>
                          <option value="commercial">Commercial</option>
                          <option value="industrial">Industrial</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <ShoppingCart className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Orders</span>
                    </div>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                      {customer.orders?.length || 0}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <AttachMoney className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer Type</span>
                    </div>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100 capitalize">
                      {customer.customer_type}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Portal Integration Card */}
        <Card className="mb-8 bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Customer Portal Access
              </CardTitle>
              <div className="flex items-center space-x-2">
                {portalAccess ? (
                  <Badge className={portalAccess.isActive ? 
                    "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400" : 
                    "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                  }>
                    {portalAccess.isActive ? 'Portal Active' : 'Portal Inactive'}
                  </Badge>
                ) : (
                  <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400">
                    Checking...
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Portal Status */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Portal Status</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={checkPortalAccess}
                    className="p-1 h-6 w-6 hover:bg-gray-100"
                    title="Refresh portal status"
                  >
                    <Refresh className="w-3 h-3" />
                  </Button>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Account Status:</span>
                    {portalAccess ? (
                      <Badge className={portalAccess.hasAccount ? 
                        "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400" : 
                        "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                      }>
                        {portalAccess.hasAccount ? 'Active' : 'No Account'}
                      </Badge>
                    ) : (
                      <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400">
                        Checking...
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Last Login:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {portalAccess?.lastLogin ? new Date(portalAccess.lastLogin).toLocaleDateString() : 'Never'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Portal Access:</span>
                    {portalAccess ? (
                      <Badge className={portalAccess.isActive ? 
                        "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400" : 
                        "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400"
                      }>
                        {portalAccess.isActive ? 'Enabled' : 'Disabled'}
                      </Badge>
                    ) : (
                      <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400">
                        Checking...
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-gray-100">Quick Actions</h4>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                    onClick={() => window.open(`/customer-portal?customer=${customer.id}`, '_blank')}
                  >
                    <Person className="w-4 h-4 mr-2" />
                    View Customer Portal
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
                    onClick={() => router.push(`/customer-portal/report-issue?customer=${customer.id}`)}
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Create Support Ticket
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start bg-white border-blue-300 text-blue-700 hover:bg-blue-600 hover:border-blue-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
                    onClick={() => router.push(`/dashboard/tickets?customer=${customer.id}`)}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    View Customer Tickets
                  </Button>
                </div>
              </div>

              {/* Portal Activity Summary */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-gray-100">Portal Activity</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border-0 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Active Tickets</span>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                      {/* TODO: Add service_tickets to customer data */}
                      0
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border-0 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="flex items-center space-x-2">
                      <ShoppingCart className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Recent Orders</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                      {customer.orders?.filter(o => new Date(o.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length || 0}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border-0 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="flex items-center space-x-2">
                      <Sun className="w-4 h-4 text-orange-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Solar Systems</span>
                    </div>
                    <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
                      {customer.solar_systems?.length || 0}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Access Message Display */}
            {accessMessage && (
              <div className={`mt-6 p-4 rounded-lg border ${
                accessMessage.type === 'success' 
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200'
                  : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {accessMessage.message}
                  </span>
                  <button
                    onClick={() => setAccessMessage(null)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Portal Management Actions */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Portal Management</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Manage customer's portal access and permissions
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={togglePortalAccess}
                    disabled={isManagingAccess || !portalAccess}
                    className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    {isManagingAccess ? 'Managing...' : 
                     (portalAccess?.hasAccount && portalAccess?.isActive ? 'Deactivate Access' :
                      portalAccess?.hasAccount && !portalAccess?.isActive ? 'Activate Access' :
                      'Create Access')}
                  </Button>
                  <Button
                    size="sm"
                    className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
                    onClick={() => {
                      if (portalAccess?.hasAccount && portalAccess?.isActive) {
                        // TODO: Implement email service
                        alert(`Portal invite would be sent to ${customer.email}\n\nThis feature will be implemented with an email service integration.`);
                      } else {
                        alert('Please create and activate portal access first before sending invites.');
                      }
                    }}
                    disabled={!portalAccess?.hasAccount || !portalAccess?.isActive}
                  >
                    <Email className="w-4 h-4 mr-2" />
                    Send Portal Invite
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl p-1.5 backdrop-blur-sm">
            <Button
              variant={activeTab === 'overview' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('overview')}
              className={`rounded-xl ${
                activeTab === 'overview'
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 hover:scale-105'
              }`}
            >
              <Person className="w-4 h-4 mr-2" />
              Overview
            </Button>
            <Button
              variant={activeTab === 'solar-systems' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('solar-systems')}
              className={`rounded-xl ${
                activeTab === 'solar-systems'
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 hover:scale-105'
              }`}
            >
              <SolarPower className="w-4 h-4 mr-2" />
              Solar Systems
            </Button>
            <Button
              variant={activeTab === 'orders' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('orders')}
              className={`rounded-xl ${
                activeTab === 'orders'
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 hover:scale-105'
              }`}
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Orders
            </Button>
            <Button
              variant={activeTab === 'maintenance' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('maintenance')}
              className={`rounded-xl ${
                activeTab === 'maintenance'
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 hover:scale-105'
              }`}
            >
              <Wrench className="w-4 h-4 mr-2" />
              Maintenance
            </Button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <>
            {/* Overview Content - Just show summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-xl flex items-center justify-center">
                      <SolarPower className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Solar Systems</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {customer.solar_systems?.length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                      <ShoppingCart className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Orders</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {customer.orders?.length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
                      <Wrench className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Maintenance</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {customer.solar_systems?.filter(s => s.status === 'maintenance').length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {activeTab === 'solar-systems' && (
          <>
            {/* Solar System Card */}
            <Card className="mb-8 bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Solar System Details
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                      {customer.solar_systems?.length || 0} System{customer.solar_systems?.length !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {customer.solar_systems && customer.solar_systems.length > 0 ? (
                  <div className="space-y-4">
                    {customer.solar_systems.map((system) => (
                      <div key={system.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                                <SolarPower className="w-4 h-4 text-orange-600" />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-gray-100">System Type</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{system.system_type}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                                <BatteryChargingFull className="w-4 h-4 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-gray-100">Capacity</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{system.capacity_kw} kW</p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Installation Date</span>
                              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {new Date(system.installation_date).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                              <Badge className={getStatusColor(system.status)}>
                                {system.status.charAt(0).toUpperCase() + system.status.slice(1)}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Panels</span>
                              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {system.panel_count || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <SolarPower className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">No solar systems installed</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === 'orders' && (
          <>
            {/* Recent Orders Card */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Recent Orders
                  </CardTitle>
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                    {customer.orders?.length || 0} Order{customer.orders?.length !== 1 ? 's' : ''}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {customer.orders && customer.orders.length > 0 ? (
                  <div className="space-y-4">
                    {customer.orders.map((order) => (
                      <div key={order.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">{order.order_number}</h4>
                            <Badge className={`text-xs ${getStatusColor(order.status)}`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </Badge>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                              ${order.total_amount.toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        
                        {order.order_items && order.order_items.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <div className="space-y-2">
                              {order.order_items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between text-sm">
                                  <div className="flex items-center space-x-2">
                                    <span className="text-gray-600 dark:text-gray-400">
                                      {item.product_id ? `Product ID: ${item.product_id}` : item.service_name || 'Unknown Item'}
                                    </span>
                                    <span className="text-gray-500 dark:text-gray-400">×{item.quantity}</span>
                                  </div>
                                  <span className="text-gray-900 dark:text-gray-100">
                                    ${item.total_price.toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">No orders found</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === 'maintenance' && (
          <MaintenanceTab 
            customerId={customerId} 
            solarSystems={customer?.solar_systems || []} 
          />
        )}
      </div>

      {/* Add Solar System Modal */}
      {showAddSolarSystem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <SolarPower className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Add Solar System</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Install new solar system for {customer.first_name} {customer.last_name}</p>
                </div>
              </div>
                                              <button
                  onClick={() => setShowAddSolarSystem(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
            </div>

            <form onSubmit={handleSolarSystemSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="systemType">System Type *</Label>
                  <Input
                    id="systemType"
                    value={solarSystemForm.system_type}
                    onChange={(e) => setSolarSystemForm(prev => ({ ...prev, system_type: e.target.value }))}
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
                    value={solarSystemForm.capacity_kw}
                    onChange={(e) => setSolarSystemForm(prev => ({ ...prev, capacity_kw: e.target.value }))}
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
                    value={solarSystemForm.battery_capacity_kwh}
                    onChange={(e) => setSolarSystemForm(prev => ({ ...prev, battery_capacity_kwh: e.target.value }))}
                    placeholder="10.0"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="panelCount">Number of Panels</Label>
                  <Input
                    id="panelCount"
                    type="number"
                    value={solarSystemForm.panel_count}
                    onChange={(e) => setSolarSystemForm(prev => ({ ...prev, panel_count: e.target.value }))}
                    placeholder="24"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="inverterType">Inverter Type</Label>
                  <Input
                    id="inverterType"
                    value={solarSystemForm.inverter_type}
                    onChange={(e) => setSolarSystemForm(prev => ({ ...prev, inverter_type: e.target.value }))}
                    placeholder="e.g., String Inverter, Microinverter"
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="installationDate">Installation Date</Label>
                  <Input
                    id="installationDate"
                    type="date"
                    value={solarSystemForm.installation_date}
                    onChange={(e) => setSolarSystemForm(prev => ({ ...prev, installation_date: e.target.value }))}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="warrantyExpiry">Warranty Expiry</Label>
                  <Input
                    id="warrantyExpiry"
                    type="date"
                    value={solarSystemForm.warranty_expiry}
                    onChange={(e) => setSolarSystemForm(prev => ({ ...prev, warranty_expiry: e.target.value }))}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="systemStatus">System Status</Label>
                  <select
                    value={solarSystemForm.status}
                    onChange={(e) => setSolarSystemForm(prev => ({ ...prev, status: e.target.value as 'operational' | 'maintenance' | 'offline' | 'decommissioned' }))}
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
                  value={solarSystemForm.location_details}
                  onChange={(e) => setSolarSystemForm(prev => ({ ...prev, location_details: e.target.value }))}
                  placeholder="e.g., Roof mounted, south facing"
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="systemNotes">System Notes</Label>
                <Textarea
                  id="systemNotes"
                  value={solarSystemForm.system_notes}
                  onChange={(e) => setSolarSystemForm(prev => ({ ...prev, system_notes: e.target.value }))}
                  placeholder="Additional notes about the solar system..."
                  rows={3}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>

              {/* Action Buttons */}
                            <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddSolarSystem(false)}
                  className="flex-1 bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="flex-1 bg-white border-blue-300 text-blue-700 hover:bg-blue-600 hover:border-blue-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
                >
                  <SolarPower className="w-4 h-4 mr-2" />
                  Install Solar System
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </ProtectedRoute>
  );
}
