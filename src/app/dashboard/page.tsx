"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

// Import all the dashboard components the user built
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import OverviewTab from '@/components/dashboard/OverviewTab';
import CustomersTab from '@/components/dashboard/CustomersTab';
import OrdersTab from '@/components/dashboard/OrdersTab';
import ProductsTab from '@/components/dashboard/ProductsTab';
import PortfolioTab from '@/components/dashboard/PortfolioTab';
import InvoicesTab from '@/components/dashboard/InvoicesTab';
import ServiceTicketsTab from '@/components/dashboard/ServiceTicketsTab';
import SearchModal from '@/components/dashboard/SearchModal';
import DashboardModals from '@/components/dashboard/DashboardModals';
import FloatingActionButton from '@/components/dashboard/FloatingActionButton';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { role, loading: roleLoading } = useUserRole();
  const router = useRouter();
  

  
  // Dashboard state
  const [activeTab, setActiveTab] = useState('overview');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  
  // Modal states
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  // CLIENT-SIDE SECURITY: Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login?role=admin');
      return;
    }
    
    if (!roleLoading && role && !['admin', 'manager', 'staff'].includes(role)) {
      router.push('/auth/login?role=admin');
      return;
    }
  }, [user, authLoading, role, roleLoading, router]);

  // Handle tab switching from overview
  useEffect(() => {
    const handleTabSwitch = (event: CustomEvent) => {
      setActiveTab(event.detail);
    };

    window.addEventListener('switchTab', handleTabSwitch as any);
    
    return () => {
      window.removeEventListener('switchTab', handleTabSwitch as any);
    };
  }, []);

  // Show loading while checking auth
  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Checking authentication...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show unauthorized message if user doesn't have access
  if (!user || !role || !['admin', 'manager', 'staff'].includes(role)) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You don't have permission to access the dashboard.
            </p>
            <Button 
              onClick={() => router.push('/auth/login?role=admin')}
              className="bg-white border-red-300 text-red-700 hover:bg-red-600 hover:border-red-500 hover:text-white dark:bg-gray-800 dark:border-red-600 dark:text-red-400 dark:hover:bg-red-700 dark:hover:border-red-600 dark:hover:text-white transition-all duration-200"
            >
              Go to Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Handle tab changes
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
  };

  // Handle search modal
  const handleSearchClick = () => {
    setIsSearchModalOpen(true);
  };

  // Render the appropriate tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'customers':
        return <CustomersTab />;
      case 'orders':
        return <OrdersTab />;
      case 'products':
        return <ProductsTab 
          onAddProduct={() => setShowAddProduct(true)} 
          onEditProduct={(product) => {
            setEditingProduct(product);
            setShowAddProduct(true);
          }}
        />;
      case 'portfolio':
        return <PortfolioTab />;
      case 'invoices':
        return <InvoicesTab />;
      case 'tickets':
        return <ServiceTicketsTab />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header with Navigation Tabs */}
        <DashboardHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onSearchClick={handleSearchClick}
        />

        {/* Tab Content */}
        <div className="mt-8">
          {renderTabContent()}
        </div>

        {/* Floating Action Button */}
        <FloatingActionButton />

        {/* Modals and Panels */}
        <SearchModal 
          isOpen={isSearchModalOpen} 
          onClose={() => setIsSearchModalOpen(false)}
          onResultClick={(result) => {
            // Navigate to the result URL
            if (result.url) {
              router.push(result.url);
            }
            setIsSearchModalOpen(false);
          }}
        />
        
        <DashboardModals 
          showAddProduct={showAddProduct}
          editingProduct={editingProduct}
          onCloseAddProduct={() => {
            setShowAddProduct(false);
            setEditingProduct(null);
          }}
          showAddCustomer={showAddCustomer}
          onCloseAddCustomer={() => setShowAddCustomer(false)}
        />
      </div>
    </div>
  );
}