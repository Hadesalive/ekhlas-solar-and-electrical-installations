"use client";

import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { useCustomerPortalStats, useCustomerPortalActivity, useCustomerByEmail } from '@/hooks/useCustomerPortal';
import { Sun, FileText, MessageSquare, Plus, Clock, AlertTriangle, Wrench, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function CustomerPortalPage() {
  const { user } = useAuth();
  const { role } = useUserRole();
  
  // Find customer by user email
  const { data: customer, isLoading: customerLoading } = useCustomerByEmail(user?.email || '');
  const customerId = customer?.id;
  
  // Check if user is admin/staff trying to access customer portal
  const isAdminAccessing = role && ['admin', 'manager', 'staff'].includes(role);
  
  // Fetch customer portal data (only if we have a valid customer ID)
  const { stats, isLoading: statsLoading, error: statsError } = useCustomerPortalStats(customerId || '');
  const { activity, isLoading: activityLoading, error: activityError } = useCustomerPortalActivity(customerId || '');

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Header Skeleton */}
          <div className="mb-8">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>

          {/* Stats Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="bg-white dark:bg-gray-800 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                    <Skeleton className="w-12 h-12 rounded-xl" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick Actions Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-auto p-6 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Admin accessing customer portal - show admin view
  if (isAdminAccessing) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              Customer Portal - Admin View
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              You're viewing the customer portal as an administrator
            </p>
          </div>

          {/* Admin Info Card */}
          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardHeader className="border-b border-gray-200 dark:border-gray-700">
              <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
                <User className="w-5 h-5 text-blue-600" />
                <span>Administrator Access</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      {role?.charAt(0).toUpperCase() + role?.slice(1)} Account
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      You're currently logged in as an administrator
                    </p>
                  </div>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                    About This View
                  </h4>
                  <p className="text-blue-800 dark:text-blue-200 text-sm">
                    The customer portal is designed for customers to view their solar systems, 
                    orders, and support tickets. As an administrator, you should use the main 
                    dashboard to manage customers and view system-wide data.
                  </p>
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={() => window.location.href = '/dashboard'}
                    className="bg-white border-blue-300 text-blue-700 hover:bg-blue-600 hover:border-blue-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
                  >
                    Go to Admin Dashboard
                  </Button>
                  <Button
                    onClick={() => window.location.href = '/dashboard/customers'}
                    variant="outline"
                    className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                  >
                    Manage Customers
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Error state
  if (statsError || activityError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Error Loading Dashboard
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              There was an error loading your dashboard data. Please try refreshing the page.
            </p>
            <Button 
              onClick={() => window.location.reload()}
              className="bg-white border-red-300 text-red-700 hover:bg-red-600 hover:border-red-500 hover:text-white dark:bg-gray-800 dark:border-red-600 dark:text-red-400 dark:hover:bg-red-700 dark:hover:border-red-600 dark:hover:text-white transition-all duration-200"
            >
              Refresh Page
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show loading skeleton while data is loading
  if (customerLoading || statsLoading || activityLoading) {
    return <LoadingSkeleton />;
  }

  // If no customer found, show message
  if (!customer && user?.email) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Customer Account Not Found
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No customer account found for email: {user.email}
            </p>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Please contact support to link your account to a customer record.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // If no stats available, show empty state
  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <Sun className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Welcome to Your Customer Portal
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Your dashboard data will appear here once you have solar systems installed.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Customer Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Welcome back! Here's what's happening with your solar systems.
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Solar Systems</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {stats.solarSystems.total}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                  <Sun className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Tickets</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {stats.serviceTickets.open}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Orders</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {stats.orders.total}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Maintenance</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {stats.maintenanceSchedules.total}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
                  <Wrench className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Button
            onClick={() => window.location.href = '/customer-portal/report-issue'}
            className="h-auto p-6 bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
          >
            <div className="w-full text-center">
              <Plus className="h-8 w-8 mx-auto mb-2 text-orange-600" />
              <span className="block font-semibold">Report Issue</span>
            </div>
          </Button>

          <Button
            onClick={() => window.location.href = '/customer-portal/solar-systems'}
            className="h-auto p-6 bg-white border-blue-300 text-blue-700 hover:bg-blue-600 hover:border-blue-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
          >
            <div className="w-full text-center">
              <Sun className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <span className="block font-semibold">Solar Systems</span>
            </div>
          </Button>

          <Button
            onClick={() => window.location.href = '/customer-portal/tickets'}
            className="h-auto p-6 bg-white border-green-300 text-green-700 hover:bg-green-600 hover:border-green-500 hover:text-white dark:bg-gray-800 dark:border-green-600 dark:text-green-400 dark:hover:bg-green-700 dark:hover:border-green-600 dark:hover:text-white transition-all duration-200"
          >
            <div className="w-full text-center">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <span className="block font-semibold">Support Tickets</span>
            </div>
          </Button>

          <Button
            onClick={() => window.location.href = '/customer-portal/orders'}
            className="h-auto p-6 bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
          >
            <div className="w-full text-center">
              <FileText className="h-8 w-8 mx-auto mb-2 text-gray-600" />
              <span className="block font-semibold">Order History</span>
            </div>
          </Button>
        </div>

        {/* Recent Activity */}
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700">
            <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
              <Clock className="w-5 h-5 text-purple-600" />
              <span>Recent Activity</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {activity.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    No Recent Activity
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Your activity will appear here as you interact with our services.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activity.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        item.type === 'order' ? 'bg-blue-100 dark:bg-blue-600' :
                        item.type === 'ticket' ? 'bg-orange-100 dark:bg-orange-600' :
                        item.type === 'maintenance' ? 'bg-green-100 dark:bg-green-600' :
                        'bg-gray-100 dark:bg-gray-600'
                      }`}>
                        {item.type === 'order' && <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
                        {item.type === 'ticket' && <MessageSquare className="h-4 w-4 text-orange-600 dark:text-orange-400" />}
                        {item.type === 'maintenance' && <Wrench className="h-4 w-4 text-green-600 dark:text-green-400" />}
                        {item.type === 'interaction' && <Clock className="h-4 w-4 text-gray-600 dark:text-gray-400" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={
                          item.priority === 'critical' || item.priority === 'emergency' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                          item.priority === 'high' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400' :
                          item.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                        }>
                          {item.priority}
                        </Badge>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
