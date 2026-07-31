"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { 
  ArrowBack, 
  Save, 
  Person, 
  Notifications, 
  Security, 
  Palette,
  ToggleOn,
  ToggleOff,
  Business,
  Group,
  Add,
  Edit,
  Delete,
  Visibility,
  Lock,
  Close
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserService } from "@/services/api";
import { useTheme } from "@/contexts/ThemeContext";
import { supabase } from "@/lib/supabase";

interface ProfileSettings {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  address: string;
  bio: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  orderUpdates: boolean;
  systemAlerts: boolean;
  marketingEmails: boolean;
  maintenanceReminders: boolean;
}

interface SecuritySettings {
  twoFactorAuth: boolean;
  sessionTimeout: string;
  passwordExpiry: string;
  loginNotifications: boolean;
  suspiciousActivity: boolean;
}

interface AppearanceSettings {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  dateFormat: string;
  currency: string;
}

interface CompanySettings {
  companyName: string;
  website: string;
  address: string;
  phone: string;
  email: string;
  logoUrl: string;
  currency: string;
  timezone: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Fetch current user data
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: UserService.getCurrentUser,
  });

  // Fetch company settings
  const { data: companySettings } = useQuery({
    queryKey: ['companySettings'],
    queryFn: async () => {
              const { data, error } = await supabase
        .from('company_settings')
        .select('*')
        .limit(1)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        // console.error('Error fetching company settings:', error);
        return null;
      }
      
      return data || {
        company_name: 'UPS Systems Rescue',
        website: 'https://ups-systems.com',
        address: 'Freetown, Sierra Leone, West Africa',
        phone: '+232 XXX XXXX',
        email: 'info@ups-systems.com',
        logo_url: '',
        currency: 'SLE',
        timezone: 'Africa/Freetown'
      };
    }
  });

  // Fetch user preferences
  const { data: userPreferences } = useQuery({
    queryKey: ['userPreferences'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { date_format: 'DD/MM/YYYY', theme: 'auto' };

      const { data, error } = await supabase
        .from('user_preferences')
        .select('date_format, theme')
        .eq('user_id', user.id)
        .single();

      if (error || !data) return { date_format: 'DD/MM/YYYY', theme: 'auto' };
      return data;
    }
  });

  // Initialize settings with empty data (will be populated from API)
  const [profileSettings, setProfileSettings] = useState<ProfileSettings>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "UPS Systems Rescue",
    website: "",
    address: "",
    bio: ""
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    smsNotifications: false,
    orderUpdates: true,
    systemAlerts: true,
    marketingEmails: false,
    maintenanceReminders: true
  });

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorAuth: true,
    sessionTimeout: "8 hours",
    passwordExpiry: "90 days",
    loginNotifications: true,
    suspiciousActivity: true
  });

  const [appearanceSettings, setAppearanceSettings] = useState<AppearanceSettings>({
    theme: 'auto',
    language: "English",
    timezone: "West Africa Time (WAT)",
    dateFormat: "DD/MM/YYYY",
    currency: "SLE"
  });

  const [companySettingsState, setCompanySettingsState] = useState<CompanySettings>({
    companyName: "UPS Systems Rescue",
    website: "https://ups-systems.com",
    address: "Freetown, Sierra Leone, West Africa",
    phone: "+232 XXX XXXX",
    email: "info@ups-systems.com",
    logoUrl: "",
    currency: "SLE",
    timezone: "Africa/Freetown"
  });

  // User Management State
  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userFilterRole, setUserFilterRole] = useState('all');
  const [userFilterStatus, setUserFilterStatus] = useState('all');
  const [userMessage, setUserMessage] = useState<{ 
    type: 'success' | 'error', 
    message: string,
    action?: { label: string, onClick: () => void }
  } | null>(null);
  const [isUserActionLoading, setIsUserActionLoading] = useState(false);

  // Update settings when data is fetched
  useEffect(() => {
    if (currentUser) {
      setProfileSettings(prev => ({
        ...prev,
        firstName: currentUser.first_name,
        lastName: currentUser.last_name,
        email: currentUser.email,
        company: "UPS Systems Rescue"
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    if (companySettings) {
      setCompanySettingsState({
        companyName: companySettings.company_name,
        website: companySettings.website || '',
        address: companySettings.address || '',
        phone: companySettings.phone || '',
        email: companySettings.email || '',
        logoUrl: companySettings.logo_url || '',
        currency: companySettings.currency || 'SLE',
        timezone: companySettings.timezone || 'Africa/Freetown'
      });
    }
  }, [companySettings]);

  // Update appearance settings when theme changes
  useEffect(() => {
    setAppearanceSettings(prev => ({
      ...prev,
      theme: theme
    }));
  }, [theme]);

  // Update appearance settings when user preferences are loaded
  useEffect(() => {
    if (userPreferences) {
      setAppearanceSettings(prev => ({
        ...prev,
        dateFormat: userPreferences.date_format || 'DD/MM/YYYY',
        theme: userPreferences.theme || 'auto'
      }));
    }
  }, [userPreferences]);

  // Fetch users for User Management
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        // console.error('Error fetching users:', error);
      } else {
        setUsers(data || []);
      }
    } catch {
      // console.error('Error fetching users:', err);
    } finally {
      setUsersLoading(false);
    }
  };

  // Fetch users when component mounts
  useEffect(() => {
    fetchUsers();
  }, []);

  const tabs = [
    { id: "profile", label: "Profile", icon: Person },
    { id: "notifications", label: "Notifications", icon: Notifications },
    { id: "security", label: "Security", icon: Security },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "company", label: "Company", icon: Business },
    { id: "users", label: "User Management", icon: Group }
  ];

  const handleSave = async () => {

    
    setIsSaving(true);
    setSaveMessage(null);
    
    try {
      // Save profile settings
      if (currentUser) {
        try {
          // Ensure user exists in our users table
          const userId = await UserService.ensureUserExists(currentUser);
          
          // Update user profile in our users table
          const { error: profileError } = await supabase
            .from('users')
            .update({
              first_name: profileSettings.firstName,
              last_name: profileSettings.lastName,
              email: profileSettings.email,
              updated_at: new Date().toISOString()
            })
            .eq('id', userId);

          if (profileError) {
            throw new Error(`Failed to update profile: ${profileError.message}`);
          }
        } catch (error) {
          // console.error('Error updating profile:', error);
          throw new Error(`Failed to update profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      // Save company settings - Simplified test version
      
      let companyError;
      if (companySettings?.id) {
        // Update existing company settings
        const { error } = await supabase
          .from('company_settings')
          .update({
            company_name: companySettingsState.companyName,
            website: companySettingsState.website,
            address: companySettingsState.address,
            phone: companySettingsState.phone,
            email: companySettingsState.email,
            logo_url: companySettingsState.logoUrl,
            currency: companySettingsState.currency,
            timezone: companySettingsState.timezone,
            updated_at: new Date().toISOString()
          })
          .eq('id', companySettings.id);
        companyError = error;
              } else {
          // Insert new company settings
          const { error } = await supabase
            .from('company_settings')
            .insert({
              company_name: companySettingsState.companyName,
              website: companySettingsState.website,
              address: companySettingsState.address,
              phone: companySettingsState.phone,
              email: companySettingsState.email,
              logo_url: companySettingsState.logoUrl,
              currency: companySettingsState.currency,
              timezone: companySettingsState.timezone
            });
          companyError = error;
        }

      if (companyError) {
        // console.error('Company settings error:', companyError);
        throw new Error(`Failed to save company settings: ${companyError.message}`);
      }
      


      // Save user preferences
      if (currentUser?.id) {
        try {
          // Ensure user exists in our users table
          const userId = await UserService.ensureUserExists(currentUser);
          
          const { error: preferencesError } = await supabase
            .from('user_preferences')
            .upsert({
              user_id: userId,
              theme: appearanceSettings.theme,
              language: appearanceSettings.language === 'English' ? 'en' : 'en',
              date_format: appearanceSettings.dateFormat,
              notifications_email: notificationSettings.emailNotifications,
              notifications_sms: notificationSettings.smsNotifications,
              notifications_order_updates: notificationSettings.orderUpdates,
              notifications_system_alerts: notificationSettings.systemAlerts
            });

          if (preferencesError) {
            throw new Error(`Failed to save user preferences: ${preferencesError.message}`);
          }
        } catch (error) {
          // console.error('Error ensuring user exists:', error);
          throw new Error(`Failed to create user record: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      // Update theme context if changed
      if (appearanceSettings.theme !== theme) {
        setTheme(appearanceSettings.theme);
      }

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      queryClient.invalidateQueries({ queryKey: ['companySettings'] });
      queryClient.invalidateQueries({ queryKey: ['userPreferences'] });

      setSaveMessage({ type: 'success', message: 'Settings saved successfully!' });
      
      // Clear success message after 3 seconds
      setTimeout(() => setSaveMessage(null), 3000);
      
    } catch (error) {
      // console.error('Failed to save settings:', error);
      setSaveMessage({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'Failed to save settings' 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (section: string, field: string, value: any) => {
    switch (section) {
      case "profile":
        setProfileSettings(prev => ({ ...prev, [field]: value }));
        break;
      case "notifications":
        setNotificationSettings(prev => ({ ...prev, [field]: value }));
        break;
      case "security":
        setSecuritySettings(prev => ({ ...prev, [field]: value }));
        break;
      case "appearance":
        setAppearanceSettings(prev => ({ ...prev, [field]: value }));
        break;
      case "company":
        setCompanySettingsState(prev => ({ ...prev, [field]: value }));
        break;
    }
  };

  // User Management Functions
  const handleAddUser = () => {
    setSelectedUser(null);
    setShowAddUserModal(true);
  };

  const handleEditUser = (user: any) => {
    setSelectedUser(user);
    setShowEditUserModal(true);
  };

  const handleViewUser = (user: any) => {
    setSelectedUser(user);
    // You can implement a view modal here
  };

  const handleToggleUserStatus = async (user: any) => {
    setIsUserActionLoading(true);
    setUserMessage(null);
    
    try {
      const newStatus = user.status === 'active' ? 'inactive' : 'active';

      
      const { error } = await supabase
        .from('users')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      

      if (error) {
        // console.error('Supabase error updating user status:', error);

        
        // Extract meaningful error message
        let errorMessage = 'Failed to update user status';
        if (error.message) {
          errorMessage += `: ${error.message}`;
        } else if (error.details) {
          errorMessage += `: ${error.details}`;
        } else if (error.hint) {
          errorMessage += `: ${error.hint}`;
        } else if (error.code) {
          errorMessage += ` (Code: ${error.code})`;
        }
        
        setUserMessage({ type: 'error', message: errorMessage });
      } else {
        // Refresh users list
        await fetchUsers();
        setUserMessage({ type: 'success', message: `User status updated to ${newStatus} successfully` });
      }
    } catch (err: any) {
      // console.error('Exception updating user status:', err);
      
      
      let errorMessage = 'Failed to update user status';
      if (err.message) {
        errorMessage += `: ${err.message}`;
      } else if (err.name) {
        errorMessage += `: ${err.name}`;
      }
      
      setUserMessage({ type: 'error', message: errorMessage });
    } finally {
      setIsUserActionLoading(false);
    }
  };

  const handleDeleteUser = async (user: any) => {
    if (confirm(`Are you sure you want to delete ${user.first_name} ${user.last_name}? This action cannot be undone.`)) {
      setIsUserActionLoading(true);
      setUserMessage(null);
      
      try {

        
        // First, check if user can be deleted by looking for foreign key references
        const { data: maintenanceRecords, error: checkError } = await supabase
          .from('maintenance_records')
          .select('id, record_type, created_at')
          .eq('technician_id', user.id)
          .limit(5);

        if (checkError) {
          // console.error('Error checking maintenance records:', checkError);
        }

        // Check other potential foreign key references
        const { data: serviceTickets, error: ticketsError } = await supabase
          .from('service_tickets')
          .select('id, ticket_number, created_at')
          .eq('assigned_to', user.id)
          .limit(5);

        if (ticketsError) {
          // console.error('Error checking service tickets:', ticketsError);
        }

        // Check orders table for foreign key references
        const { data: orders, error: ordersError } = await supabase
          .from('orders')
          .select('id, order_number, created_at')
          .eq('created_by', user.id)
          .limit(5);

        if (ordersError) {
          // console.error('Error checking orders:', ordersError);
        }

        // Check customers table for foreign key references (if users can be customers)
        const { data: customers, error: customersError } = await supabase
          .from('customers')
          .select('id, customer_name, email')
          .eq('user_id', user.id)
          .limit(5);

        if (customersError) {
          // console.error('Error checking customers:', customersError);
        }

        // Check customer_portal_accounts table for foreign key references
        const { data: portalAccounts, error: portalError } = await supabase
          .from('customer_portal_accounts')
          .select('id, customer_id, created_at')
          .eq('user_id', user.id)
          .limit(5);

        if (portalError) {
          // console.error('Error checking customer portal accounts:', portalError);
        }

        // If there are foreign key references, show detailed error with alternative options
        if (maintenanceRecords && maintenanceRecords.length > 0 || 
            serviceTickets && serviceTickets.length > 0 || 
            orders && orders.length > 0 ||
            customers && customers.length > 0 ||
            portalAccounts && portalAccounts.length > 0) {
          const errorDetails = [];
          if (maintenanceRecords && maintenanceRecords.length > 0) {
            errorDetails.push(`${maintenanceRecords.length} maintenance record(s)`);
          }
          if (serviceTickets && serviceTickets.length > 0) {
            errorDetails.push(`${serviceTickets.length} service ticket(s)`);
          }
          if (orders && orders.length > 0) {
            errorDetails.push(`${orders.length} order(s)`);
          }
          if (customers && customers.length > 0) {
            errorDetails.push(`${customers.length} customer record(s)`);
          }
          if (portalAccounts && portalAccounts.length > 0) {
            errorDetails.push(`${portalAccounts.length} portal account(s)`);
          }
          
          const errorMessage = `Cannot delete user "${user.first_name} ${user.last_name}" because they are referenced by ${errorDetails.join(' and ')}. Please reassign or delete these records first, or consider deactivating the user instead.`;
          
          setUserMessage({ 
            type: 'error', 
            message: errorMessage,
            action: {
              label: 'Deactivate Instead',
              onClick: () => handleToggleUserStatus(user)
            }
          });
          setIsUserActionLoading(false);
          return;
        }

        // If no foreign key constraints, proceed with deletion
        const { error } = await supabase
          .from('users')
          .delete()
          .eq('id', user.id);



        if (error) {
          // console.error('Supabase error deleting user:', error);
          
          
          // Extract meaningful error message
          let errorMessage = 'Failed to delete user';
          if (error.message) {
            errorMessage += `: ${error.message}`;
          } else if (error.details) {
            errorMessage += `: ${error.details}`;
          } else if (error.hint) {
            errorMessage += `: ${error.hint}`;
          } else if (error.code) {
            errorMessage += ` (Code: ${error.code})`;
          }
          
          setUserMessage({ type: 'error', message: errorMessage });
        } else {
          // Refresh users list
          await fetchUsers();
          setUserMessage({ type: 'success', message: `User ${user.first_name} ${user.last_name} deleted successfully` });
        }
      } catch (err: any) {
        // console.error('Exception deleting user:', err);

        
        let errorMessage = 'Failed to delete user';
        if (err.message) {
          errorMessage += `: ${err.message}`;
        } else if (err.name) {
          errorMessage += `: ${err.name}`;
        }
        
        setUserMessage({ type: 'error', message: errorMessage });
      } finally {
        setIsUserActionLoading(false);
      }
    }
  };

  const handleAddUserSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUserActionLoading(true);
    setUserMessage(null);
    
    const formData = new FormData(e.currentTarget);
    const userData = {
      first_name: formData.get('firstName') as string,
      last_name: formData.get('lastName') as string,
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      role: formData.get('role') as string,
      status: formData.get('status') as string
    };
    
    try {

      
      // Check if current user has admin privileges
      if (!currentUser || currentUser.role !== 'admin') {
        setUserMessage({ type: 'error', message: 'Only administrators can create new user accounts. Please contact your system administrator.' });
        return;
      }
      
      // Create user account through server-side API (safer approach)
      try {
        const response = await fetch('/api/admin/create-user', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: userData.email,
            password: userData.password,
            firstName: userData.first_name,
            lastName: userData.last_name,
            role: userData.role
          })
        });

        const result = await response.json();

        if (!response.ok) {
          // console.error('Failed to create user account:', result.error);
          setUserMessage({ type: 'error', message: `Failed to create user account: ${result.error}` });
          return;
        }


        
        // Update user record with status
        const { error: userError } = await supabase
          .from('users')
          .update({ 
            status: userData.status,
            updated_at: new Date().toISOString()
          })
          .eq('id', result.user.id);

        if (userError) {
          // console.error('Failed to update user status:', userError);
          setUserMessage({ type: 'error', message: `User account created but failed to update status: ${userError.message}` });
          return;
        }


        
        // Refresh users list and close modal
        await fetchUsers();
        setShowAddUserModal(false);
        setUserMessage({ type: 'success', message: `User ${userData.first_name} ${userData.last_name} added successfully with login access` });
        
      } catch (apiError: any) {
        // console.error('Failed to create user through API:', apiError);
        setUserMessage({ type: 'error', message: `Failed to create user account: ${apiError.message || 'API call failed'}` });
        return;
      }
      
    } catch (err: any) {
      // console.error('Exception creating user:', err);
      setUserMessage({ type: 'error', message: `Failed to create user: ${err.message || 'Unknown error'}` });
    } finally {
      setIsUserActionLoading(false);
    }
  };

  const handleEditUserSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedUser) return;
    
    setIsUserActionLoading(true);
    setUserMessage(null);
    
    const formData = new FormData(e.currentTarget);
    const userData = {
      first_name: formData.get('editFirstName') as string,
      last_name: formData.get('editLastName') as string,
      role: formData.get('editRole') as string,
      status: formData.get('editStatus') as string,
      updated_at: new Date().toISOString()
    };
    
    try {
      const { error } = await supabase
        .from('users')
        .update(userData)
        .eq('id', selectedUser.id);

      if (error) {
        // console.error('Error updating user:', error);
        setUserMessage({ type: 'error', message: `Failed to update user: ${error.message}` });
      } else {
        // Refresh users list and close modal
        await fetchUsers();
        setShowEditUserModal(false);
        setUserMessage({ type: 'success', message: `User ${userData.first_name} ${userData.last_name} updated successfully` });
      }
    } catch (err: any) {
      // console.error('Error updating user:', err);
      setUserMessage({ type: 'error', message: `Failed to update user: ${err.message || 'Unknown error'}` });
    } finally {
      setIsUserActionLoading(false);
    }
  };

  // Filter and search users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.first_name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                         user.last_name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                         user.email?.toLowerCase().includes(userSearchQuery.toLowerCase());
    const matchesRole = userFilterRole === 'all' || user.role === userFilterRole;
    const matchesStatus = userFilterStatus === 'all' || user.status === userFilterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const renderProfileTab = () => (
    <div className="space-y-6">
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
            <Person className="w-5 h-5 text-orange-600" />
            <span>Personal Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={profileSettings.firstName}
                onChange={(e) => handleInputChange("profile", "firstName", e.target.value)}
                placeholder="Enter first name"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={profileSettings.lastName}
                onChange={(e) => handleInputChange("profile", "lastName", e.target.value)}
                placeholder="Enter last name"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profileSettings.email}
                onChange={(e) => handleInputChange("profile", "email", e.target.value)}
                placeholder="Enter email address"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={profileSettings.phone}
                onChange={(e) => handleInputChange("profile", "phone", e.target.value)}
                placeholder="Enter phone number"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              value={profileSettings.company}
              onChange={(e) => handleInputChange("profile", "company", e.target.value)}
              placeholder="Enter company name"
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>

          <div>
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              value={profileSettings.website}
              onChange={(e) => handleInputChange("profile", "website", e.target.value)}
              placeholder="Enter website URL"
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={profileSettings.address}
              onChange={(e) => handleInputChange("profile", "address", e.target.value)}
              placeholder="Enter full address"
              rows={3}
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>

          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={profileSettings.bio}
              onChange={(e) => handleInputChange("profile", "bio", e.target.value)}
              placeholder="Tell us about yourself"
              rows={4}
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6">
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
            <Notifications className="w-5 h-5 text-blue-600" />
            <span>Notification Preferences</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Email Notifications</Label>
                <p className="text-sm text-gray-500">Receive notifications via email</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleInputChange("notifications", "emailNotifications", !notificationSettings.emailNotifications)}
                className={`rounded-lg transition-all duration-200 ${
                  notificationSettings.emailNotifications 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {notificationSettings.emailNotifications ? <ToggleOn /> : <ToggleOff />}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">SMS Notifications</Label>
                <p className="text-sm text-gray-500">Receive notifications via SMS</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleInputChange("notifications", "smsNotifications", !notificationSettings.smsNotifications)}
                className={`rounded-lg transition-all duration-200 ${
                  notificationSettings.smsNotifications 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {notificationSettings.smsNotifications ? <ToggleOn /> : <ToggleOff />}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Order Updates</Label>
                <p className="text-sm text-gray-500">Get notified about order status changes</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleInputChange("notifications", "orderUpdates", !notificationSettings.orderUpdates)}
                className={`rounded-lg transition-all duration-200 ${
                  notificationSettings.orderUpdates 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {notificationSettings.orderUpdates ? <ToggleOn /> : <ToggleOff />}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">System Alerts</Label>
                <p className="text-sm text-gray-500">Receive system and maintenance alerts</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleInputChange("notifications", "systemAlerts", !notificationSettings.systemAlerts)}
                className={`rounded-lg transition-all duration-200 ${
                  notificationSettings.systemAlerts 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {notificationSettings.systemAlerts ? <ToggleOn /> : <ToggleOff />}
              </Button>
            </div>

            <div className="flex items-center justify-between">
                <div>
                <Label className="text-sm font-medium">Marketing Emails</Label>
                <p className="text-sm text-gray-500">Receive promotional and marketing content</p>
                </div>
                <Button
                  variant="ghost"
                size="sm"
                onClick={() => handleInputChange("notifications", "marketingEmails", !notificationSettings.marketingEmails)}
                className={`rounded-lg transition-all duration-200 ${
                  notificationSettings.marketingEmails 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {notificationSettings.marketingEmails ? <ToggleOn /> : <ToggleOff />}
                </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Maintenance Reminders</Label>
                <p className="text-sm text-gray-500">Get reminded about scheduled maintenance</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleInputChange("notifications", "maintenanceReminders", !notificationSettings.maintenanceReminders)}
                className={`rounded-lg transition-all duration-200 ${
                  notificationSettings.maintenanceReminders 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {notificationSettings.maintenanceReminders ? <ToggleOn /> : <ToggleOff />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderSecurityTab = () => (
    <div className="space-y-6">
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
            <Security className="w-5 h-5 text-red-600" />
            <span>Security Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Two-Factor Authentication</Label>
                <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleInputChange("security", "twoFactorAuth", !securitySettings.twoFactorAuth)}
                className={`rounded-lg transition-all duration-200 ${
                  securitySettings.twoFactorAuth 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {securitySettings.twoFactorAuth ? <ToggleOn /> : <ToggleOff />}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Login Notifications</Label>
                <p className="text-sm text-gray-500">Get notified when someone logs into your account</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleInputChange("security", "loginNotifications", !securitySettings.loginNotifications)}
                className={`rounded-lg transition-all duration-200 ${
                  securitySettings.loginNotifications 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {securitySettings.loginNotifications ? <ToggleOn /> : <ToggleOff />}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Suspicious Activity Detection</Label>
                <p className="text-sm text-gray-500">Automatically detect and alert on suspicious activity</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleInputChange("security", "suspiciousActivity", !securitySettings.suspiciousActivity)}
                className={`rounded-lg transition-all duration-200 ${
                  securitySettings.suspiciousActivity 
                    ? "text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/30" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {securitySettings.suspiciousActivity ? <ToggleOn /> : <ToggleOff />}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sessionTimeout">Session Timeout</Label>
                <Input
                  id="sessionTimeout"
                  value={securitySettings.sessionTimeout}
                  onChange={(e) => handleInputChange("security", "sessionTimeout", e.target.value)}
                  placeholder="e.g., 8 hours"
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>
              <div>
                <Label htmlFor="passwordExpiry">Password Expiry</Label>
                <Input
                  id="passwordExpiry"
                  value={securitySettings.passwordExpiry}
                  onChange={(e) => handleInputChange("security", "passwordExpiry", e.target.value)}
                  placeholder="e.g., 90 days"
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAppearanceTab = () => (
    <div className="space-y-6">
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
            <Palette className="w-5 h-5 text-purple-600" />
            <span>Appearance & Preferences</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="theme">Theme</Label>
              <select
                id="theme"
                value={appearanceSettings.theme}
                onChange={(e) => handleInputChange("appearance", "theme", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 transition-colors duration-200"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto (System)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="language">Language</Label>
              <select
                id="language"
                value={appearanceSettings.language}
                onChange={(e) => handleInputChange("appearance", "language", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 transition-colors duration-200"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <select
                id="timezone"
                value={appearanceSettings.timezone}
                onChange={(e) => handleInputChange("appearance", "timezone", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 transition-colors duration-200"
              >
                <option value="Pacific Time (PT)">Pacific Time (PT)</option>
                <option value="Mountain Time (MT)">Mountain Time (MT)</option>
                <option value="Central Time (CT)">Central Time (CT)</option>
                <option value="Eastern Time (ET)">Eastern Time (ET)</option>
                <option value="West Africa Time (WAT)">West Africa Time (WAT)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
            <div>
              <Label htmlFor="dateFormat">Date Format</Label>
              <select
                id="dateFormat"
                value={appearanceSettings.dateFormat}
                onChange={(e) => handleInputChange("appearance", "dateFormat", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 transition-colors duration-200"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>

          <div>
              <Label htmlFor="currency">Currency</Label>
              <select
                id="currency"
                value={appearanceSettings.currency}
                onChange={(e) => handleInputChange("appearance", "currency", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 transition-colors duration-200"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD (C$)</option>
                <option value="SLE">SLE (NLe) - Sierra Leone Leone</option>
              </select>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderCompanyTab = () => (
    <div className="space-y-6">
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
            <Business className="w-5 h-5 text-green-600" />
            <span>Company Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div>
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              value={companySettingsState.companyName}
              onChange={(e) => handleInputChange("company", "companyName", e.target.value)}
              placeholder="Enter company name"
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="companyWebsite">Website</Label>
              <Input
                id="companyWebsite"
                value={companySettingsState.website}
                onChange={(e) => handleInputChange("company", "website", e.target.value)}
                placeholder="Enter website URL"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
            <div>
              <Label htmlFor="companyEmail">Email</Label>
              <Input
                id="companyEmail"
                type="email"
                value={companySettingsState.email}
                onChange={(e) => handleInputChange("company", "email", e.target.value)}
                placeholder="Enter company email"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="companyPhone">Phone</Label>
              <Input
                id="companyPhone"
                value={companySettingsState.phone}
                onChange={(e) => handleInputChange("company", "phone", e.target.value)}
                placeholder="Enter company phone"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
            <div>
              <Label htmlFor="companyLogo">Logo URL</Label>
              <Input
                id="companyLogo"
                value={companySettingsState.logoUrl}
                onChange={(e) => handleInputChange("company", "logoUrl", e.target.value)}
                placeholder="Enter logo URL"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="companyAddress">Address</Label>
            <Textarea
              id="companyAddress"
              value={companySettingsState.address}
              onChange={(e) => handleInputChange("company", "address", e.target.value)}
              placeholder="Enter company address"
              rows={3}
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="companyCurrency">Currency</Label>
              <select
                id="companyCurrency"
                value={companySettingsState.currency}
                onChange={(e) => handleInputChange("company", "currency", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 transition-colors duration-200"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD (C$)</option>
                <option value="SLE">SLE (NLe) - </option>
              </select>
            </div>
            <div>
              <Label htmlFor="companyTimezone">Timezone</Label>
              <select
                id="companyTimezone"
                value={companySettingsState.timezone}
                onChange={(e) => handleInputChange("company", "timezone", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 transition-colors duration-200"
              >
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="America/Denver">Mountain Time (MT)</option>
                <option value="America/Chicago">Central Time (CT)</option>
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="Africa/Freetown">West Africa Time (WAT) - Sierra Leone</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderUsersTab = () => (
    <div className="space-y-6">
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
            <Group className="w-5 h-5 text-purple-600" />
            <span>User Management</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">System Users</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Manage user accounts and permissions</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                💡 Users with active records (maintenance, tickets, orders, customer data) cannot be deleted. Use "Deactivate" instead.
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                onClick={fetchUsers} 
                variant="outline" 
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                title="Refresh users list"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </Button>
                          <Button 
              onClick={handleAddUser} 
              className="bg-purple-600 hover:bg-purple-700 text-white"
              disabled={!currentUser || currentUser.role !== 'admin'}
              title={!currentUser || currentUser.role !== 'admin' ? 'Only administrators can create users' : 'Add new user account'}
            >
              <Add className="w-4 h-4 mr-2" />
              Add User
            </Button>
            </div>
          </div>

          {/* User Messages */}
          {userMessage && (
            <div className={`mb-4 p-4 rounded-xl shadow-lg ${
              userMessage.type === 'success' 
                ? 'bg-gradient-to-r from-green-50 to-green-100 border border-green-200 text-green-800 dark:from-green-900/20 dark:to-green-800/20 dark:border-green-700 dark:text-green-200' 
                : 'bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-800 dark:from-red-900/20 dark:to-red-800/20 dark:border-red-700 dark:text-red-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {userMessage.type === 'success' ? (
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  ) : (
                    <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✕</span>
                    </div>
                  )}
                  <span className="font-medium">{userMessage.message}</span>
                </div>
                
                {userMessage.action && (
                  <Button
                    onClick={userMessage.action.onClick}
                    variant="outline"
                    size="sm"
                    className="ml-4 border-current text-current hover:bg-current hover:text-white transition-colors"
                  >
                    {userMessage.action.label}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Search and Filters */}
          <div className="flex items-center space-x-4 mb-4">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search users..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="w-full px-3 py-2 pl-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <select
              value={userFilterRole}
              onChange={(e) => setUserFilterRole(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
              <option value="customer">Customer</option>
            </select>
            
            <select
              value={userFilterStatus}
              onChange={(e) => setUserFilterStatus(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          {/* Users Table */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Last Active
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {usersLoading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                          <span className="text-gray-500 dark:text-gray-400">Loading users...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center">
                        <div className="text-center">
                          <Person className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No users found</h3>
                          <p className="text-gray-600 dark:text-gray-400 mb-4">Try adjusting your search or filter criteria.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              user.role === 'admin' ? 'bg-orange-100 dark:bg-orange-900/20' :
                              user.role === 'staff' ? 'bg-blue-100 dark:bg-blue-900/20' :
                              'bg-green-100 dark:bg-green-900/20'
                            }`}>
                              <Person className={`w-4 h-4 ${
                                user.role === 'admin' ? 'text-orange-600' :
                                user.role === 'staff' ? 'text-blue-600' :
                                'text-green-600'
                              }`} />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {user.first_name} {user.last_name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={`text-xs ${
                            user.role === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                            user.role === 'staff' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
                            'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                          }`}>
                            {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={`text-xs ${
                            user.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                            user.status === 'inactive' ? 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400' :
                            'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                          }`}>
                            {user.status?.charAt(0).toUpperCase() + user.status?.slice(1)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                              onClick={() => handleViewUser(user)}
                              title="View User"
                            >
                              <Visibility className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/20"
                              onClick={() => handleEditUser(user)}
                              title="Edit User"
                            >
                              <Edit className="w-4 h-4 text-blue-600" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                              onClick={() => handleToggleUserStatus(user)}
                              title={user.status === 'active' ? 'Deactivate User' : 'Activate User'}
                              disabled={isUserActionLoading}
                            >
                              {user.status === 'active' ? <Lock className="w-4 h-4 text-yellow-600" /> : <Visibility className="w-4 h-4 text-green-600" />}
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0 hover:bg-red-50 dark:hover:bg-red-900/20"
                              onClick={() => handleDeleteUser(user)}
                              title="Delete User"
                              disabled={isUserActionLoading}
                            >
                              <Delete className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}

                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center">
                    <Add className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">Add New User</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">Create new user accounts</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center">
                    <Lock className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-green-900 dark:text-green-100">Manage Permissions</h4>
                    <p className="text-sm text-green-700 dark:text-green-300">Control user access levels</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-700">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/40 rounded-full flex items-center justify-center">
                    <Group className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-purple-900 dark:text-purple-100">User Groups</h4>
                    <p className="text-sm text-purple-700 dark:text-purple-300">Organize users by roles</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return renderProfileTab();
      case "notifications":
        return renderNotificationsTab();
      case "security":
        return renderSecurityTab();
      case "appearance":
        return renderAppearanceTab();
      case "company":
        return renderCompanyTab();
      case "users":
        return renderUsersTab();
      default:
        return renderProfileTab();
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.back()}
                  className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                >
                  <ArrowBack className="w-5 h-5 mr-2" />
                  Back
                </Button>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
                  <p className="text-gray-600 dark:text-gray-400">Manage your account preferences and company settings</p>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
                
                {/* Test button to check database connection */}
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      const { data, error } = await supabase
                        .from('company_settings')
                        .select('*')
                        .limit(1);
                      if (error) {
                        alert(`Database error: ${error.message}`);
                      } else {
                        alert(`Database connected! Found ${data?.length || 0} company settings`);
                      }
                    } catch {
                      alert(`Test failed: Unknown error`);
                    }
                  }}
                  className="border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Test DB
                </Button>
              </div>
            </div>
          </div>

          {/* Save Message */}
          {saveMessage && (
            <div className={`mb-6 p-4 rounded-xl shadow-lg ${
              saveMessage.type === 'success' 
                ? 'bg-gradient-to-r from-green-50 to-green-100 border border-green-200 text-green-800 dark:from-green-900/20 dark:to-green-800/20 dark:border-green-700 dark:text-green-200' 
                : 'bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-800 dark:from-red-900/20 dark:to-red-800/20 dark:border-red-700 dark:text-red-200'
            }`}>
              <div className="flex items-center space-x-2">
                {saveMessage.type === 'success' ? (
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                ) : (
                  <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✕</span>
                  </div>
                )}
                <span className="font-medium">{saveMessage.message}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg">
                <CardContent className="p-4">
                  <nav className="space-y-2">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center space-x-3 px-4 py-3 text-left rounded-xl transition-all duration-200 ${
                          activeTab === tab.id
                            ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md"
                            : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 hover:scale-105"
                        }`}
                      >
                        <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-white' : 'text-orange-600'}`} />
                        <span className="font-medium">{tab.label}</span>
                      </button>
                    ))}
                  </nav>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Add New User</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Only administrators can create new user accounts
                </p>
              </div>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Close className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddUserSubmit} className="space-y-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  placeholder="Enter first name"
                  className="mt-1"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  placeholder="Enter last name"
                  className="mt-1"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter email address"
                  className="mt-1"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="password">Initial Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter initial password"
                  className="mt-1"
                  required
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  User will be able to change this password after first login
                </p>
              </div>
              
              <div>
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  name="role"
                  className="w-full px-3 py-2 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  required
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                  <option value="customer">Customer</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  name="status"
                  className="w-full px-3 py-2 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  required
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddUserModal(false)}
                  className="flex-1"
                  disabled={isUserActionLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                  disabled={isUserActionLoading}
                >
                  {isUserActionLoading ? 'Adding...' : 'Add User'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Edit User</h3>
              <button
                onClick={() => setShowEditUserModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Close className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditUserSubmit} className="space-y-4">
              <div>
                <Label htmlFor="editFirstName">First Name</Label>
                <Input
                  id="editFirstName"
                  name="editFirstName"
                  defaultValue={selectedUser.first_name}
                  placeholder="Enter first name"
                  className="mt-1"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="editLastName">Last Name</Label>
                <Input
                  id="editLastName"
                  name="editLastName"
                  defaultValue={selectedUser.last_name}
                  placeholder="Enter last name"
                  className="mt-1"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="editEmail">Email</Label>
                <Input
                  id="editEmail"
                  type="email"
                  defaultValue={selectedUser.email}
                  placeholder="Enter email address"
                  className="mt-1"
                  disabled
                />
              </div>
              
              <div>
                <Label htmlFor="editRole">Role</Label>
                <select
                  id="editRole"
                  name="editRole"
                  defaultValue={selectedUser.role}
                  className="w-full px-3 py-2 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  required
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                  <option value="customer">Customer</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor="editStatus">Status</Label>
                <select
                  id="editStatus"
                  name="editStatus"
                  defaultValue={selectedUser.status}
                  className="w-full px-3 py-2 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  required
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditUserModal(false)}
                  className="flex-1"
                  disabled={isUserActionLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                  disabled={isUserActionLoading}
                >
                  {isUserActionLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}
