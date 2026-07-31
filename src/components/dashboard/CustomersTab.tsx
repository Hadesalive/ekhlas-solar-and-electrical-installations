import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Add, 
  Search, 
  FilterList, 
  Edit, 
  Delete, 
  Visibility,
  Person,
  Email,
  Phone,
  LocationOn,
  X,
  CalendarToday,
  AttachMoney,
  Info,
  ChevronLeft,
  ChevronRight
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer } from "@/hooks/useQueries";
import { Customer as DatabaseCustomer } from "@/types/database";
import LoadingSkeleton from "./LoadingSkeleton";
import { supabase } from "@/lib/supabase";
import { useUserRole } from "@/hooks/useUserRole";

// Using DatabaseCustomer interface from types/database.ts

export default function CustomersTab() {
  const router = useRouter();
  const { role, loading: roleLoading } = useUserRole();
  const addCustomerFormRef = useRef<HTMLFormElement>(null);
  

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<DatabaseCustomer | null>(null);
  const [createLoginAccess, setCreateLoginAccess] = useState(false);
  const [initialPassword, setInitialPassword] = useState('');
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Database queries
  const { data: customers, isLoading } = useCustomers();
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();

  // Show loading state while checking role or loading customers
  if (roleLoading || isLoading) return <LoadingSkeleton type="table" rows={5} />;
  
  // Handle case when customers are undefined
  if (!customers) return <div>No customers available</div>;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Person className="w-4 h-4 text-green-500" />;
      case 'pending': return <Person className="w-4 h-4 text-yellow-500" />;
      case 'inactive': return <Person className="w-4 h-4 text-red-500" />;
      default: return <Person className="w-4 h-4 text-gray-500" />;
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

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'pending': return 'Pending';
      case 'inactive': return 'Inactive';
      default: return 'Unknown';
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const fullName = `${customer.first_name} ${customer.last_name}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         customer.customer_code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || customer.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCustomers = filteredCustomers.slice(startIndex, endIndex);

  // Reset to first page when filters change
  const handleFilterChange = (newStatus: string) => {
    setFilterStatus(newStatus);
    setCurrentPage(1);
  };

  const statuses = ["all", "active", "pending", "inactive"];

  const handleViewCustomer = (customer: DatabaseCustomer) => {
    setSelectedCustomer(customer);
    setShowViewModal(true);
  };

  const handleEditCustomer = (customer: DatabaseCustomer) => {
    setSelectedCustomer(customer);
    setShowEditModal(true);
  };

  const handleDeleteCustomer = (customer: DatabaseCustomer) => {
    setSelectedCustomer(customer);
    setShowDeleteModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    
    try {
      const formData = new FormData(e.currentTarget as HTMLFormElement);
      const updates = {
        first_name: formData.get('editFirstName') as string,
        last_name: formData.get('editLastName') as string,
        email: formData.get('editEmail') as string,
        phone: formData.get('editPhone') as string || null,
        city: formData.get('editCity') as string || null,
        state: formData.get('editState') as string || null,
        status: formData.get('editStatus') as 'active' | 'inactive' | 'pending',
      };
      
      await updateCustomer.mutateAsync({
        id: selectedCustomer.id,
        updates
      });
      
      setShowEditModal(false);
    } catch {
      // Handle error silently
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedCustomer) return;
    
    try {
      await deleteCustomer.mutateAsync(selectedCustomer.id);
      setShowDeleteModal(false);
    } catch {
      // Handle error silently
    }
  };

  const handleAddCustomer = () => {
    setShowAddModal(true);
  };

  const handleCloseAddModal = () => {
    setShowAddModal(false);
    // Reset form and states when closing modal
    if (addCustomerFormRef.current) {
      addCustomerFormRef.current.reset();
    }
    setCreateLoginAccess(false);
    setInitialPassword('');
    setSendWelcomeEmail(false);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const formData = new FormData(e.currentTarget as HTMLFormElement);
      const newCustomer = {
        first_name: formData.get('firstName') as string,
        last_name: formData.get('lastName') as string,
        email: formData.get('email') as string,
        phone: formData.get('phone') as string || null,
        address: formData.get('address') as string || null,
        city: formData.get('city') as string || null,
        state: formData.get('state') as string || null,
        zip_code: formData.get('zipCode') as string || null,
        country: formData.get('country') as string || 'Sierra Leone',
        status: 'active' as const,
        customer_type: 'residential' as const,
        source: 'manual' as const,
        notes: formData.get('notes') as string || null,
        customer_code: `CUST-${Date.now()}`,
      };
      
      // First create the customer
      const createdCustomer = await createCustomer.mutateAsync(newCustomer);
      
      // If login access is requested, create user account
      if (createLoginAccess && initialPassword) {
        // Check if current user has admin privileges
        if (!role || (role !== 'admin' && role !== 'manager')) {
          alert('Only administrators and managers can create user accounts. Customer created without login access.');
          return;
        }
        
        try {
          // First check if a user with this email already exists
          const { data: existingUser } = await supabase
            .from('users')
            .select('id, email, first_name, last_name, role, status')
            .eq('email', newCustomer.email)
            .single();
          
                                  if (existingUser) {
            
            // Check if this user is already linked to a customer
            const { data: existingLink } = await supabase
              .from('customer_portal_accounts')
              .select('*')
              .eq('user_id', existingUser.id)
              .single();
            
            if (existingLink) {
              alert(`Customer created successfully!\n\nA user account already exists for ${newCustomer.email} and is already linked to another customer. The customer can use their existing login credentials to access the portal.`);
            } else {
              // User exists but not linked - create the link
              try {
                await supabase
                  .from('customer_portal_accounts')
                  .insert({
                    customer_id: createdCustomer.id,
                    user_id: existingUser.id,
                    portal_username: newCustomer.email,
                    is_active: true,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                  });
                

                alert(`Customer created successfully!\n\nLinked to existing user account for ${newCustomer.email}. The customer can use their existing login credentials to access the portal.`);
                      } catch {
          // console.error('Failed to link to existing user:', linkError);
                alert(`Customer created successfully!\n\nA user account exists for ${newCustomer.email} but linking failed. Please contact support.`);
              }
            }
            return; // Exit early since we handled the existing user case
          }
          

          
          // Create user account through server-side API (safer approach)
          const response = await fetch('/api/admin/create-user', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: newCustomer.email,
              password: initialPassword,
              firstName: newCustomer.first_name,
              lastName: newCustomer.last_name,
              role: 'customer'
            })
          });

          const result = await response.json();

          if (!response.ok) {
            // console.error('Failed to create user account:', result.error);
            
            // Enhanced error handling with specific messages
            let errorMessage = 'Failed to create login access';
            let actionMessage = '';
            
            if (result.error.includes('already been registered')) {
              errorMessage = 'User account already exists';
              actionMessage = '\n\nThis email is already registered in the system. The customer can use their existing login credentials to access the portal.';
            } else if (result.error.includes('Invalid email')) {
              errorMessage = 'Invalid email format';
              actionMessage = '\n\nPlease check the email address and try again.';
            } else if (result.error.includes('password')) {
              errorMessage = 'Password issue';
              actionMessage = '\n\nPlease ensure the password meets security requirements (minimum 6 characters).';
            } else {
              actionMessage = `\n\nError details: ${result.error}`;
            }
            
            alert(`Customer created successfully, but ${errorMessage}.${actionMessage}`);
          } else {

            
            // Link customer with user account through customer_portal_accounts table
            try {
              await supabase
                .from('customer_portal_accounts')
                .insert({
                  customer_id: createdCustomer.id,
                  user_id: result.user.id,
                  portal_username: newCustomer.email,
                  is_active: true,
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString()
                });
              

              
              // Show success message with login credentials
              alert(`Customer created successfully with login access!\n\nLogin Credentials:\nEmail: ${newCustomer.email}\nPassword: ${initialPassword}\n\nUser can now access the customer portal.`);
              
            } catch (portalError) {
              // console.error('Failed to link customer portal account:', portalError);
              alert(`Customer and user account created, but failed to link portal access: ${portalError}`);
            }
          }
        } catch (loginError) {
          // console.error('Failed to create login access:', loginError);
          alert(`Customer created successfully, but failed to create login access: ${loginError}`);
        }
      } else {
        // Customer created without login access
        alert(`Customer ${newCustomer.first_name} ${newCustomer.last_name} created successfully!`);
      }
      
      // Close modal and reset form using the dedicated function
      handleCloseAddModal();
      
    } catch (error) {
      // console.error('Failed to create customer:', error);
      alert(`Failed to create customer: ${error}`);
    }
  };

  const navigateToCustomerDetails = (customerId: string) => {
    router.push(`/dashboard/customers/${customerId}`);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Customers</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage customer relationships and data</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" className="border-gray-200 dark:border-gray-700">
              Export
            </Button>
            <Button onClick={handleAddCustomer} className="bg-orange-600 hover:bg-orange-700 text-white">
              <Add className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "all" ? "All Statuses" : getStatusText(status)}
              </option>
            ))}
          </select>
          <Button variant="outline" className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
            <FilterList className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Customers Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Activity
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {currentCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                          <Person className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </div>
                        <div>
                          <button 
                            onClick={() => navigateToCustomerDetails(customer.id)}
                            className="text-sm font-medium text-gray-900 dark:text-gray-100 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-left"
                          >
                            {customer.first_name} {customer.last_name}
                          </button>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{customer.customer_code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Email className="w-3 h-3 text-gray-400" />
                          <span className="text-sm text-gray-900 dark:text-gray-100">{customer.email}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span className="text-sm text-gray-900 dark:text-gray-100">{customer.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <LocationOn className="w-3 h-3 text-gray-400" />
                        <span className="text-sm text-gray-900 dark:text-gray-100">
                          {customer.city && customer.state ? `${customer.city}, ${customer.state}` : customer.address || 'No location'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(customer.status)}
                        <Badge className={`text-xs ${getStatusColor(customer.status)}`}>
                          {getStatusText(customer.status)}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <CalendarToday className="w-3 h-3 text-gray-400" />
                          <span className="text-sm text-gray-900 dark:text-gray-100">
                            {new Date(customer.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <AttachMoney className="w-3 h-3 text-gray-400" />
                          <span className="text-sm text-gray-900 dark:text-gray-100">
                            {customer.customer_type}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                          onClick={() => handleViewCustomer(customer)}
                        >
                          <Visibility className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/20"
                          onClick={() => window.open(`/customer-portal?customer=${customer.id}`, '_blank')}
                          title="View Customer Portal"
                        >
                          <Person className="w-4 h-4 text-blue-600" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                          onClick={() => handleEditCustomer(customer)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                          onClick={() => handleDeleteCustomer(customer)}
                        >
                          <Delete className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredCustomers.length === 0 && (
          <div className="text-center py-12">
            <Person className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No customers found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Try adjusting your search or filter criteria.</p>
          </div>
        )}

        {/* Pagination */}
        {filteredCustomers.length > 0 && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredCustomers.length)} of {filteredCustomers.length} customers
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="border-gray-200 dark:border-gray-700"
                size="sm"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      onClick={() => setCurrentPage(pageNum)}
                      size="sm"
                      className={currentPage === pageNum ? "bg-orange-600 hover:bg-orange-700" : ""}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="border-gray-200 dark:border-gray-700"
                size="sm"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* View Customer Modal */}
      {showViewModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Visibility className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Customer Details</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">View customer information</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowViewModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer Code</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCustomer.customer_code}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Join Date</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    {new Date(selectedCustomer.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Name</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    {selectedCustomer.first_name} {selectedCustomer.last_name}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</Label>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(selectedCustomer.status)}
                    <Badge className={`text-xs ${getStatusColor(selectedCustomer.status)}`}>
                      {getStatusText(selectedCustomer.status)}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Email</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCustomer.email}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Phone</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCustomer.phone || 'No phone'}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Location</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    {selectedCustomer.city && selectedCustomer.state ? `${selectedCustomer.city}, ${selectedCustomer.state}` : selectedCustomer.address || 'No location'}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer Type</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCustomer.customer_type}</p>
                </div>
              </div>
              


              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  variant="outline"
                  onClick={() => setShowViewModal(false)}
                  className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    setShowViewModal(false);
                    navigateToCustomerDetails(selectedCustomer.id);
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  <Visibility className="w-4 h-4 mr-2" />
                  View Full Details
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Customer Modal */}
      {showEditModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                  <Edit className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Edit Customer</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Update customer information</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editFirstName">First Name</Label>
                  <Input
                    id="editFirstName"
                    name="editFirstName"
                    defaultValue={selectedCustomer.first_name}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="editLastName">Last Name</Label>
                  <Input
                    id="editLastName"
                    name="editLastName"
                    defaultValue={selectedCustomer.last_name}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="editStatus">Status</Label>
                  <select
                    id="editStatus"
                    name="editStatus"
                    defaultValue={selectedCustomer.status}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="editEmail">Email</Label>
                  <Input
                    id="editEmail"
                    name="editEmail"
                    type="email"
                    defaultValue={selectedCustomer.email}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="editPhone">Phone</Label>
                  <Input
                    id="editPhone"
                    name="editPhone"
                    defaultValue={selectedCustomer.phone || ''}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="editCity">City</Label>
                  <Input
                    id="editCity"
                    name="editCity"
                    defaultValue={selectedCustomer.city || ''}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="editState">State</Label>
                  <Input
                    id="editState"
                    name="editState"
                    defaultValue={selectedCustomer.state || ''}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                  className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={updateCustomer.isPending}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {updateCustomer.isPending ? 'Updating...' : 'Update Customer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <Delete className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Delete Customer</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Remove customer from system</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowDeleteModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-6 space-y-4">
              <div className="text-center">
                <p className="text-gray-900 dark:text-gray-100 mb-2">
                  Are you sure you want to delete <strong>{selectedCustomer.first_name} {selectedCustomer.last_name}</strong>?
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  This action cannot be undone. The customer will be permanently removed from your system.
                </p>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                  className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleDeleteConfirm}
                  disabled={deleteCustomer.isPending}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Delete className="w-4 h-4 mr-2" />
                  {deleteCustomer.isPending ? 'Deleting...' : 'Delete Customer'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
            <div className="sticky top-0 bg-white dark:bg-gray-800 z-10 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                    <Add className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Add New Customer</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Create a new customer account</p>
                  </div>
                </div>
                                      <Button
                        variant="ghost"
                        onClick={handleCloseAddModal}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <X className="w-5 h-5" />
                      </Button>
              </div>
            </div>

                              <form ref={addCustomerFormRef} onSubmit={handleAddSubmit} className="p-4 space-y-4">
              {/* Basic Information */}
              <div>
                <h3 className="text-base font-medium text-gray-900 dark:text-gray-100 mb-3">Basic Information</h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="firstName" className="text-sm">First Name *</Label>
                    <Input
                      id="firstName"
                      name="firstName"
                      required
                      className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <Label htmlFor="lastName" className="text-sm">Last Name *</Label>
                    <Input
                      id="lastName"
                      name="lastName"
                      required
                      className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <Label htmlFor="email" className="text-sm">Email *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <Label htmlFor="phone" className="text-sm">Phone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div>
                <h3 className="text-base font-medium text-gray-900 dark:text-gray-100 mb-3">Address Information</h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="address" className="text-sm">Address</Label>
                    <Input
                      id="address"
                      name="address"
                      className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="city" className="text-sm">City</Label>
                      <Input
                        id="city"
                        name="city"
                        className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="state" className="text-sm">State</Label>
                      <Input
                        id="state"
                        name="state"
                        className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="zipCode" className="text-sm">ZIP Code</Label>
                      <Input
                        id="zipCode"
                        name="zipCode"
                        className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="country" className="text-sm">Country</Label>
                      <Input
                        id="country"
                        name="country"
                        defaultValue="Sierra Leone"
                        className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <h3 className="text-base font-medium text-gray-900 dark:text-gray-100 mb-3">Additional Information</h3>
                <div className="space-y-1">
                  <Label htmlFor="notes" className="text-sm">Notes</Label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={2}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-orange-500 focus:ring-orange-500"
                    placeholder="Any additional notes about the customer..."
                  />
                </div>
              </div>

              {/* Login Access - Only show for admin/manager users */}
              {(role === 'admin' || role === 'manager') && (
                <div>
                  <h3 className="text-base font-medium text-gray-900 dark:text-gray-100 mb-3">Login Access</h3>
                  
                  {/* Helpful information */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-3">
                    <div className="flex items-start space-x-2">
                      <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-800 dark:text-blue-200">
                        <p className="font-medium">Smart Account Management</p>
                        <p>If a user account already exists for this email, the system will automatically link the customer to the existing account instead of creating a duplicate.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="createLoginAccess"
                        checked={createLoginAccess}
                        onChange={(e) => setCreateLoginAccess(e.target.checked)}
                        className="w-4 h-4 text-orange-600 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded focus:ring-orange-500 focus:ring-2"
                      />
                      <Label htmlFor="createLoginAccess" className="text-sm text-gray-900 dark:text-gray-100">
                        Create customer portal login access
                      </Label>
                    </div>
                    
                    {createLoginAccess && (
                      <div className="space-y-3 pl-6 border-l-2 border-orange-200 dark:border-orange-800">
                        <div className="space-y-1">
                          <Label htmlFor="initialPassword" className="text-sm">Initial Password *</Label>
                          <div className="flex space-x-2">
                            <Input
                              id="initialPassword"
                              type="password"
                              value={initialPassword}
                              onChange={(e) => setInitialPassword(e.target.value)}
                              required={createLoginAccess}
                              className="flex-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 text-sm"
                              placeholder="Enter initial password for customer"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                const generatedPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-4).toUpperCase();
                                setInitialPassword(generatedPassword);
                              }}
                              className="px-3 py-2 text-xs border-gray-200 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                              title="Generate secure password"
                            >
                              Generate
                            </Button>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Customer will be able to change this password after first login
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="sendWelcomeEmail"
                            checked={sendWelcomeEmail}
                            onChange={(e) => setSendWelcomeEmail(e.target.checked)}
                            className="w-4 h-4 text-orange-600 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded focus:ring-orange-500 focus:ring-2"
                          />
                          <Label htmlFor="sendWelcomeEmail" className="text-sm text-gray-900 dark:text-gray-100">
                            Send welcome email with login credentials
                          </Label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Show info message for non-admin users */}
              {role && role !== 'admin' && role !== 'manager' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                  <div className="flex items-start space-x-2">
                    <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800 dark:text-blue-200">
                      <p className="font-medium">Limited Permissions</p>
                      <p>Only administrators and managers can create customer portal accounts. Contact your administrator to enable this feature.</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCloseAddModal}
                        className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 order-2 sm:order-1"
                      >
                        Cancel
                      </Button>
                <Button 
                  type="submit"
                  disabled={createCustomer.isPending}
                  className="bg-orange-600 hover:bg-orange-700 text-white order-1 sm:order-2"
                >
                  <Add className="w-4 h-4 mr-2" />
                  {createCustomer.isPending ? 'Creating...' : 'Create Customer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
