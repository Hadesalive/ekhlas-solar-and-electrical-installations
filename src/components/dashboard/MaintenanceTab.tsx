"use client";

import { useState } from 'react';
import { Wrench, Calendar, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import MaintenanceManagement from './MaintenanceManagement';
import MaintenanceRecords from './MaintenanceRecords';
import { SolarSystem } from '@/types/database';

interface MaintenanceTabProps {
  customerId: string;
  solarSystems: SolarSystem[];
}

type MaintenanceView = 'schedules' | 'records' | 'overview';

export default function MaintenanceTab({ customerId, solarSystems }: MaintenanceTabProps) {
  const [activeView, setActiveView] = useState<MaintenanceView>('overview');

  // Calculate maintenance statistics
  const getMaintenanceStats = () => {
    const totalSystems = solarSystems.length;
    const systemsNeedingMaintenance = solarSystems.filter(system => 
      system.status === 'maintenance'
    ).length;
    const overdueMaintenance = 0; // This would be calculated from actual maintenance schedules
    
    return {
      totalSystems,
      systemsNeedingMaintenance,
      overdueMaintenance,
      maintenancePercentage: totalSystems > 0 ? Math.round((systemsNeedingMaintenance / totalSystems) * 100) : 0
    };
  };

  const stats = getMaintenanceStats();

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                <Wrench className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Systems</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalSystems}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Need Maintenance</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.systemsNeedingMaintenance}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Overdue</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.overdueMaintenance}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
            <Wrench className="w-5 h-5 text-orange-600" />
            <span>Quick Actions</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 dark:text-gray-100">Maintenance Schedules</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Create and manage recurring maintenance schedules for solar systems.
              </p>
              <Button
                onClick={() => setActiveView('schedules')}
                variant="outline"
                className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Manage Schedules
              </Button>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 dark:text-gray-100">Maintenance Records</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Track completed maintenance work and manage service records.
              </p>
              <Button
                onClick={() => setActiveView('records')}
                variant="outline"
                className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
              >
                <FileText className="w-4 h-4 mr-2" />
                View Records
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
            <FileText className="w-5 h-5 text-purple-600" />
            <span>Recent Maintenance Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="space-y-4">
            {solarSystems.length === 0 ? (
              <div className="text-center py-8">
                <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  No Solar Systems Found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  This customer doesn't have any solar systems installed yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {solarSystems.slice(0, 5).map((system) => (
                  <div key={system.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        system.status === 'operational' ? 'bg-green-500' :
                        system.status === 'maintenance' ? 'bg-yellow-500' :
                        system.status === 'offline' ? 'bg-red-500' : 'bg-gray-500'
                      }`} />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          {system.system_type} ({system.capacity_kw}kW)
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Status: {system.status.charAt(0).toUpperCase() + system.status.slice(1)}
                        </p>
                      </div>
                    </div>
                    <Badge className={system.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'}>
                      {system.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Maintenance Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Keep solar systems running optimally with proactive maintenance
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl p-1.5 backdrop-blur-sm">
        <Button
          variant={activeView === 'overview' ? 'default' : 'ghost'}
          onClick={() => setActiveView('overview')}
          className={`rounded-xl ${
            activeView === 'overview'
              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-600 hover:text-white dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white hover:scale-105 transition-all duration-200'
          }`}
        >
          <Wrench className="w-4 h-4 mr-2" />
          Overview
        </Button>
        <Button
          variant={activeView === 'schedules' ? 'default' : 'ghost'}
          onClick={() => setActiveView('schedules')}
          className={`rounded-xl ${
            activeView === 'schedules'
              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-600 hover:text-white dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white hover:scale-105 transition-all duration-200'
          }`}
        >
          <Calendar className="w-4 h-4 mr-2" />
          Schedules
        </Button>
        <Button
          variant={activeView === 'records' ? 'default' : 'ghost'}
          onClick={() => setActiveView('records')}
          className={`rounded-xl ${
            activeView === 'records'
              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-600 hover:text-white dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white hover:scale-105 transition-all duration-200'
          }`}
        >
          <FileText className="w-4 h-4 mr-2" />
          Records
        </Button>
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {activeView === 'overview' && renderOverview()}
        {activeView === 'schedules' && (
          <MaintenanceManagement 
            solarSystems={solarSystems} 
          />
        )}
        {activeView === 'records' && (
          <MaintenanceRecords 
            solarSystems={solarSystems} 
          />
        )}
      </div>
    </div>
  );
}
