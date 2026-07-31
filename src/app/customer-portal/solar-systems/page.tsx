"use client";

import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { useCustomerByEmail, useCustomerSolarSystems } from '@/hooks/useCustomerPortal';
import { Sun, TrendingUp, Zap, Activity, AlertTriangle, CheckCircle, Clock, ArrowRight, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function SolarSystemsPage() {
  const { user } = useAuth();
  const { role } = useUserRole();
  
  // Find customer by user email
  const { data: customer, isLoading: customerLoading } = useCustomerByEmail(user?.email || '');
  const customerId = customer?.id;
  
  // Fetch solar systems data
  const { data: solarSystems, isLoading: systemsLoading, error: systemsError } = useCustomerSolarSystems(customerId || '');
  
  // Check if user is admin/staff trying to access customer portal
  const isAdminAccessing = role && ['admin', 'manager', 'staff'].includes(role);

  // Loading skeleton
  if (customerLoading || systemsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            {/* Header Skeleton */}
            <div className="mb-8">
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-4 w-96" />
            </div>
            
            {/* Stats Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-24 rounded-2xl" />
              ))}
            </div>
            
            {/* Systems Skeleton */}
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Admin access message
  if (isAdminAccessing) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Admin Access Detected
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              This page is for customer use only. Please use the admin dashboard to view solar systems.
            </p>
            <Button 
              onClick={() => window.location.href = '/dashboard'}
              className="bg-white border-blue-300 text-blue-700 hover:bg-blue-600 hover:border-blue-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
            >
              Go to Admin Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // No customer found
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

  // Error state
  if (systemsError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Error Loading Solar Systems
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              There was an error loading your solar systems data.
            </p>
            <Button 
              onClick={() => window.location.reload()}
              className="bg-white border-red-300 text-red-700 hover:bg-red-600 hover:border-red-500 hover:text-white dark:bg-gray-800 dark:border-red-600 dark:text-red-400 dark:hover:bg-red-700 dark:hover:border-red-600 dark:hover:text-white transition-all duration-200"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'maintenance': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
      case 'warning': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'offline': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational': return <CheckCircle className="w-4 h-4" />;
      case 'maintenance': return <Clock className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'offline': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Solar Systems
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor performance, track production, and manage maintenance for all your solar installations.
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-xl flex items-center justify-center shadow-sm">
                  <Zap className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Systems</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {solarSystems?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center shadow-sm">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Operational</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {solarSystems?.filter(s => s.status === 'operational').length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center shadow-sm">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Maintenance</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {solarSystems?.filter(s => s.status === 'maintenance').length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-orange-50 dark:bg-orange-900/20 rounded-xl flex items-center justify-center shadow-sm">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Capacity</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {solarSystems?.reduce((sum, s) => sum + (s.capacity_kw || 0), 0).toFixed(1)} kW
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Solar Systems List */}
        <div className="space-y-4">
          {!solarSystems || solarSystems.length === 0 ? (
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg">
              <CardContent className="p-12 text-center">
                <Sun className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  No Solar Systems Found
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  You don't have any solar systems installed yet.
                </p>
                <Button
                  onClick={() => window.location.href = '/customer-portal/report-issue'}
                  className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Report Issue
                </Button>
              </CardContent>
            </Card>
          ) : (
            solarSystems.map((system) => (
              <Card key={system.id} className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                          <Sun className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {system.system_type || 'Solar System'} - {system.capacity_kw} kW
                          </h3>
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(system.status || 'unknown')}>
                              <div className="flex items-center space-x-1">
                                {getStatusIcon(system.status || 'unknown')}
                                <span className="capitalize">{system.status || 'unknown'}</span>
                              </div>
                            </Badge>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              Installed: {new Date(system.installation_date || system.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center space-x-2">
                          <Activity className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Type: {system.system_type || 'Grid-Tied'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Zap className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Capacity: {system.capacity_kw} kW
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <TrendingUp className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Status: {system.status || 'Unknown'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Button
                        variant="outline"
                        onClick={() => window.location.href = `/customer-portal/tickets?system=${system.id}`}
                        className="bg-white border-blue-300 text-blue-700 hover:bg-blue-600 hover:border-blue-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Support
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => window.location.href = `/customer-portal/solar-systems/${system.id}`}
                        className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                      >
                        <ArrowRight className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
