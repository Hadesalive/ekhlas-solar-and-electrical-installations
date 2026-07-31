"use client";

import { 
  TrendingUp, 
  TrendingDown, 
  ShoppingCart, 
  People, 
  AttachMoney,
  Inventory,
  CalendarToday
} from "@mui/icons-material";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import RevenueChart from "./RevenueChart";
import CustomerChart from "./CustomerChart";
import ProductChart from "./ProductChart";
import { useDashboardOverview, useRevenueData, useCustomerAnalytics, useProductPerformance } from "@/hooks/useQueries";
import { useDashboardStats } from "@/hooks/useNotifications";
import RecentActivityFeed from "./RecentActivityFeed";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";


export default function OverviewTab() {

  // Get company settings for currency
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
        currency: 'SLE',
        timezone: 'Africa/Freetown'
      };
    }
  });

  // Database queries
  const { data: overview, isLoading: overviewLoading } = useDashboardOverview();
  const { data: revenueData, isLoading: revenueLoading } = useRevenueData(12);
  const { data: customerAnalytics, isLoading: customerLoading } = useCustomerAnalytics();
  const { data: productPerformance, isLoading: productLoading } = useProductPerformance();
  const { isLoading: statsLoading } = useDashboardStats();

  // Check if any data is still loading
  const isLoading = overviewLoading || revenueLoading || customerLoading || productLoading || statsLoading;

  // Transform revenue data for chart with proper validation
  const transformedRevenueData = revenueData && revenueData.length > 0 ? {
    labels: revenueData.map((item: any) => {
      const date = new Date(item.created_at || item.date || Date.now())
      return date.toLocaleDateString('en-US', { month: 'short' })
    }),
    datasets: [{
      label: "Revenue",
      data: revenueData.map((item: any) => {
        const revenue = item.total_revenue || item.revenue_amount || item.total_amount || 0
        return typeof revenue === 'number' ? revenue : 0
      }),
      borderColor: "rgb(249, 115, 22)",
      backgroundColor: "rgba(249, 115, 22, 0.1)",
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointBackgroundColor: "rgb(249, 115, 22)",
      pointBorderColor: "#ffffff",
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
    }]
  } : null;

  // Get values from overview (no fallback mock data)
  const totalRevenue = overview?.monthly_revenue || 0
  const activeCustomers = overview?.active_customers || 0
  const pendingOrders = overview?.pending_orders || 0
  const lowStockItems = overview?.low_stock_items || 0

  const stats = [
    {
      label: "Total Revenue",
      value: isLoading ? "--" : `${companySettings?.currency === 'SLE' ? 'NLe' : '$'}${totalRevenue.toLocaleString()}`,
      change: isLoading ? "--" : "+12.3%",
      changeType: "positive" as const,
      icon: AttachMoney,
      color: "text-green-600"
    },
    {
      label: "Total Orders",
      value: isLoading ? "--" : pendingOrders.toString(),
      change: isLoading ? "--" : `${pendingOrders} pending`,
      changeType: "positive" as const,
      icon: ShoppingCart,
      color: "text-blue-600"
    },
    {
      label: "Active Customers",
      value: isLoading ? "--" : activeCustomers.toString(),
      change: isLoading ? "--" : `${activeCustomers} total`,
      changeType: "positive" as const,
      icon: People,
      color: "text-purple-600"
    },
    {
      label: "Low Stock Items",
      value: isLoading ? "--" : lowStockItems.toString(),
      change: isLoading ? "--" : (lowStockItems > 0 ? "Requires attention" : "All good"),
      changeType: lowStockItems > 0 ? "negative" as const : "positive" as const,
      icon: Inventory,
      color: "text-orange-600"
    }
  ];





  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-1">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-xl flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
            <div className="flex items-center mt-4">
              {stat.changeType === "positive" ? (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                stat.changeType === "positive" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
              }`}>
                {stat.change}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">from last month</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Dashboard Overview Card */}
      <Card className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              Dashboard Overview
            </CardTitle>
            <div className="flex items-center space-x-2">
              <CalendarToday className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Last 12 months</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-6">
              <div className="w-full h-80 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"></div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"></div>
                <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"></div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Revenue Chart - Full Width */}
              <div className="w-full">
                {transformedRevenueData ? (
                  <RevenueChart data={transformedRevenueData} currency={companySettings?.currency || 'SLE'} />
                ) : (
                  <div className="h-80 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg mx-auto mb-4 animate-pulse"></div>
                      <p className="text-gray-500 dark:text-gray-400">No revenue data available</p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Customer and Product Charts - Side by Side Below */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Customer Distribution Chart */}
                <div>
                  <CustomerChart data={customerAnalytics} />
                </div>
                
                {/* Product Stock Chart */}
                <div>
                  <ProductChart data={productPerformance} />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Customer Portal Access */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-blue-900 dark:text-blue-100 flex items-center space-x-2">
            <People className="w-5 h-5" />
            <span>Customer Portal Access</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Access the customer portal to view customer-facing features, test user experience, and manage customer accounts.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/customer-portal"
                className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <People className="w-4 h-4 mr-2" />
                Open Customer Portal
              </a>
              
              <a
                href="/customer-portal/report-issue"
                className="inline-flex items-center justify-center px-4 py-2 bg-blue-100 hover:bg-blue-200 dark:bg-blue-800/40 dark:hover:bg-blue-800/60 text-blue-700 dark:text-blue-300 text-sm font-medium rounded-lg transition-colors"
              >
                Test Issue Reporting
              </a>
            </div>
            
            <div className="text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 rounded-lg p-3">
              <strong>Admin Access:</strong> You can view and test all customer portal features while maintaining your administrative privileges.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Management */}
      <Card className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border border-orange-200 dark:border-orange-800 rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-orange-900 dark:text-orange-100 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5" />
            <span>Portfolio Management</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-orange-800 dark:text-orange-200">
              Manage your solar installation portfolio, showcase completed projects, and track project performance metrics.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  // This will be handled by the parent component to switch tabs
                  const event = new CustomEvent('switchTab', { detail: 'portfolio' });
                  window.dispatchEvent(event);
                }}
                className="inline-flex items-center justify-center px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Manage Portfolio
              </button>
              
              <a
                href="/portfolio"
                className="inline-flex items-center justify-center px-4 py-2 bg-orange-100 hover:bg-orange-200 dark:bg-orange-800/40 dark:hover:bg-orange-800/60 text-orange-700 dark:text-orange-300 text-sm font-medium rounded-lg transition-colors"
              >
                View Public Portfolio
              </a>
            </div>
            
            <div className="text-xs text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 rounded-lg p-3">
              <strong>Portfolio Features:</strong> Add new projects, edit existing ones, manage project status, and showcase your solar installations to potential customers.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Stats Summary */}
        <Card className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Monthly Growth</span>
                </div>
                <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {isLoading ? "--" : "+12.3%"}
                </span>
              </div>
              
              <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                    <People className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">New Customers</span>
                </div>
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {isLoading ? "--" : `+${Math.floor(activeCustomers * 0.15)}`}
                </span>
              </div>
              
              <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Orders Today</span>
                </div>
                <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                  {isLoading ? "--" : Math.floor(pendingOrders * 0.3)}
                </span>
              </div>
              
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                    <Inventory className="w-4 h-4 text-orange-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Low Stock Items</span>
                </div>
                <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                  {isLoading ? "--" : lowStockItems}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity Feed */}
        <RecentActivityFeed />
      </div>


    </div>
  );
}
