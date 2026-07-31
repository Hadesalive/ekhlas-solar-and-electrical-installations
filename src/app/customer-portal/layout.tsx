"use client";

import { ReactNode, useContext } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import AuthContext from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { useTheme } from '@/contexts/ThemeContext';
import { Sun, LogOut, ChevronDown, User, Moon } from 'lucide-react';

interface CustomerPortalLayoutProps {
  children: ReactNode;
}

export default function CustomerPortalLayout({ children }: CustomerPortalLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  
  // Use direct context consumption for reliable auth state access
  const authContext = useContext(AuthContext);
  if (!authContext) {
    throw new Error('CustomerPortalLayout must be used within an AuthProvider');
  }
  
  const { user, loading: authLoading } = authContext;
  const { role, firstName, isCustomer, loading: roleLoading } = useUserRole();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  // Check if a tab is active
  const isTabActive = (path: string) => {
    if (path === '/customer-portal') return pathname === '/customer-portal';
    return pathname.startsWith(path);
  };

  useEffect(() => {
    console.log('CustomerPortal: Auth state changed:', { 
      user: user?.id, 
      authLoading, 
      role, 
      roleLoading,
      isAuthorized 
    });
    
    // If we have a user and no auth loading, proceed with role check
    if (user && !authLoading) {
      if (role && (isCustomer() || role === 'admin' || role === 'manager')) {
        console.log('CustomerPortal: User is customer or admin/manager, setting authorized');
        setIsAuthorized(true);
      } else if (role) {
        console.log('CustomerPortal: User is not authorized, redirecting to dashboard');
        // User is not authorized for customer portal, redirect to appropriate dashboard
        if (role === 'staff') {
          router.push('/dashboard');
        } else {
          // Unknown role, redirect to login
          router.push('/auth/login?role=customer');
        }
      } else {
        console.log('CustomerPortal: No role yet, waiting...');
      }
      // If no role yet, keep waiting (roleLoading will handle this)
    } else if (!user && !authLoading) {
      console.log('CustomerPortal: No user, redirecting to login');
      // No user and auth is done loading, redirect to login
      router.push('/auth/login?role=customer');
    }
  }, [user, authLoading, role, roleLoading, router, isAuthorized, isCustomer]);

  const handleLogout = async () => {
    try {
      console.log('Starting logout process...');
      
      // Clear local state first
      setIsAuthorized(false);
      setIsDropdownOpen(false);
      
      console.log('Local state cleared, signing out from Supabase...');
      
      // Sign out from Supabase Auth
      await authContext.signOut();
      
      console.log('Supabase signout completed, redirecting to login...');
      
      // Force a hard refresh to the login page to ensure all state is cleared
      window.location.replace('/auth/login?role=customer');
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if logout fails, force redirect to login
      window.location.replace('/auth/login?role=customer');
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (isDropdownOpen) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Show loading while checking auth or role
  if (authLoading && !user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Sun className="w-8 h-8 text-white" />
          </div>
          <div className="space-y-4">
            <div className="w-32 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
            <div className="w-48 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">Loading...</p>
          <p className="text-xs text-gray-400 mt-2">Verifying your account</p>
        </div>
      </div>
    );
  }

  // If we have a user but role is still loading, show a different loading state
  if (user && roleLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Sun className="w-8 h-8 text-white" />
          </div>
          <div className="space-y-4">
            <div className="w-32 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
            <div className="w-48 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">Loading...</p>
          <p className="text-xs text-gray-400 mt-2">Loading your profile</p>
        </div>
      </div>
    );
  }

  // Show unauthorized message
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Sun className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Access Denied
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
            You don't have permission to access the customer portal.
          </p>
          <button
            onClick={() => router.push('/auth/login?role=customer')}
            className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Sign In as Customer
          </button>
        </div>
      </div>
    );
  }

  // Show the actual portal
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            {/* Left - Brand */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-sm">
                <Sun className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 leading-tight">
                  UPS Systems
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-tight">Customer Portal</p>
              </div>
            </div>
            
            {/* Center - Navigation Tabs */}
            <div className="flex items-center space-x-1 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl p-1.5 backdrop-blur-sm">
              <a
                href="/customer-portal"
                className={`px-4 lg:px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isTabActive('/customer-portal')
                    ? 'text-orange-600 bg-white dark:bg-gray-700 shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                Dashboard
              </a>
              <a
                href="/customer-portal/solar-systems"
                className={`px-4 lg:px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isTabActive('/customer-portal/solar-systems')
                    ? 'text-orange-600 bg-white dark:bg-gray-700 shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                Solar Systems
              </a>
              <a
                href="/customer-portal/tickets"
                className={`px-4 lg:px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isTabActive('/customer-portal/tickets')
                    ? 'text-orange-600 bg-white dark:bg-gray-700 shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                Support Tickets
              </a>
              <a
                href="/customer-portal/orders"
                className={`px-4 lg:px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isTabActive('/customer-portal/orders')
                    ? 'text-orange-600 bg-white dark:bg-gray-700 shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                Order History
              </a>
            </div>
            
            {/* Right - Theme Toggle + Avatar Dropdown */}
            <div className="flex items-center space-x-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </button>
              
              <div className="relative">
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-3 z-10">
                    {/* User Info Header */}
                    <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 mb-2">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {firstName || (role === 'admin' || role === 'manager' ? 'Admin' : 'Customer')}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {user?.email}
                      </p>
                      {role === 'admin' || role === 'manager' ? (
                        <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                          Admin Access
                        </p>
                      ) : (
                        <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                          Customer
                        </p>
                      )}
                    </div>
                    
                    {/* Menu Items */}
                    {(role === 'admin' || role === 'manager') && (
                      <a
                        href="/dashboard"
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        <span>Admin Dashboard</span>
                      </a>
                    )}
                    
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-8">
          {children}
        </div>
      </div>
    </div>
  );
}