"use client";

import { useState, useEffect } from 'react';
import { 
  Calendar, 
  Wrench, 
  CheckCircle, 
  Plus,
  Edit,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  useCreateMaintenanceSchedule, 
  useUpdateMaintenanceSchedule 
} from '@/hooks/useAdvancedFeatures';
import { MaintenanceSchedule, SolarSystem } from '@/types/database';
import { supabase } from '@/lib/supabase';

interface MaintenanceManagementProps {
  customerId: string;
  solarSystems: SolarSystem[];
}

interface MaintenanceFormData {
  solar_system_id: string;
  schedule_type: 'monthly' | 'quarterly' | 'bi_annual' | 'annual';
  task_name: string;
  description: string;
  estimated_duration_hours: number;
  required_parts: string[];
  next_due_date: string;
  is_active: boolean;
  last_performed: string | null;
}

export default function MaintenanceManagement({ solarSystems }: Omit<MaintenanceManagementProps, 'customerId'>) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<MaintenanceSchedule | null>(null);
  const [formData, setFormData] = useState<MaintenanceFormData>({
    solar_system_id: '',
    schedule_type: 'annual',
    task_name: '',
    description: '',
    estimated_duration_hours: 2,
    required_parts: [],
    next_due_date: '',
    is_active: true,
    last_performed: null
  });

  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);

  // Fetch maintenance schedules for all solar systems
  useEffect(() => {
    const fetchSchedules = async () => {
      if (solarSystems.length === 0) return;
      
      try {
        const systemIds = solarSystems.map(system => system.id);
        const { data, error } = await supabase
          .from('maintenance_schedules')
          .select('*')
          .in('solar_system_id', systemIds)
          .eq('is_active', true)
          .order('next_due_date');
        
        if (error) throw error;
        setSchedules(data || []);
      } catch {
        // Handle error silently
      }
    };

    fetchSchedules();
  }, [solarSystems]);

  const createSchedule = useCreateMaintenanceSchedule();
  const updateSchedule = useUpdateMaintenanceSchedule();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingSchedule) {
        await updateSchedule.mutateAsync({
          id: editingSchedule.id,
          updates: formData
        });
        setEditingSchedule(null);
      } else {
        await createSchedule.mutateAsync(formData);
      }
      
      setShowAddForm(false);
      resetForm();
    } catch {
      // Handle error silently
    }
  };

  const resetForm = () => {
    setFormData({
      solar_system_id: '',
      schedule_type: 'annual',
      task_name: '',
      description: '',
      estimated_duration_hours: 2,
      required_parts: [],
      next_due_date: '',
      is_active: true,
      last_performed: null
    });
  };

  const handleEdit = (schedule: MaintenanceSchedule) => {
    setEditingSchedule(schedule);
    setFormData({
      solar_system_id: schedule.solar_system_id,
      schedule_type: schedule.schedule_type,
      task_name: schedule.task_name,
      description: schedule.description || '',
      estimated_duration_hours: schedule.estimated_duration_hours || 2,
      required_parts: schedule.required_parts || [],
      next_due_date: schedule.next_due_date || '',
      is_active: schedule.is_active,
      last_performed: schedule.last_performed
    });
    setShowAddForm(true);
  };

  const getScheduleTypeIcon = (type: string) => {
    switch (type) {
      case 'monthly': return <Calendar className="w-4 h-4" />;
      case 'quarterly': return <Clock className="w-4 h-4" />;
      case 'bi_annual': return <Wrench className="w-4 h-4" />;
      case 'annual': return <CheckCircle className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const getSystemName = (systemId: string) => {
    const system = solarSystems.find(s => s.id === systemId);
    return system ? `${system.system_type} (${system.capacity_kw}kW)` : 'Unknown System';
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Maintenance Management
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Schedule and track maintenance for solar systems
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(true)}
          className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Schedule
        </Button>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700">
            <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>{editingSchedule ? 'Edit Maintenance Schedule' : 'New Maintenance Schedule'}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="solarSystem">Solar System</Label>
                  <select
                    id="solarSystem"
                    value={formData.solar_system_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, solar_system_id: e.target.value }))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  >
                    <option value="">Select Solar System</option>
                    {solarSystems.map((system) => (
                      <option key={system.id} value={system.id}>
                        {system.system_type} ({system.capacity_kw}kW)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scheduleType">Schedule Type</Label>
                  <select
                    id="scheduleType"
                    value={formData.schedule_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, schedule_type: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="bi_annual">Bi-Annual</option>
                    <option value="annual">Annual</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="taskName">Task Name</Label>
                <Input
                  id="taskName"
                  value={formData.task_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, task_name: e.target.value }))}
                  placeholder="e.g., Panel Cleaning, Battery Check, Inverter Maintenance"
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detailed description of the maintenance task..."
                  rows={3}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">Estimated Duration (hours)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={formData.estimated_duration_hours}
                    onChange={(e) => setFormData(prev => ({ ...prev, estimated_duration_hours: parseFloat(e.target.value) }))}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nextDueDate">Next Due Date</Label>
                  <Input
                    id="nextDueDate"
                    type="date"
                    value={formData.next_due_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, next_due_date: e.target.value }))}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="requiredParts">Required Parts (comma-separated)</Label>
                <Input
                  id="requiredParts"
                  value={formData.required_parts.join(', ')}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    required_parts: e.target.value.split(',').map(part => part.trim()).filter(part => part)
                  }))}
                  placeholder="e.g., Cleaning supplies, Multimeter, Safety equipment"
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingSchedule(null);
                    resetForm();
                  }}
                  className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
                  disabled={createSchedule.isPending || updateSchedule.isPending}
                >
                  {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Maintenance Schedules List */}
      <div className="space-y-4">
        <h4 className="text-md font-medium text-gray-900 dark:text-gray-100">
          Maintenance Schedules ({schedules.length})
        </h4>
        
        {schedules.length === 0 ? (
          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-8 text-center">
              <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No Maintenance Schedules
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Create your first maintenance schedule to keep solar systems running optimally.
              </p>
              <Button
                onClick={() => setShowAddForm(true)}
                className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Schedule
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {schedules.map((schedule: MaintenanceSchedule) => (
              <Card 
                key={schedule.id} 
                className={`bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200 ${
                  isOverdue(schedule.next_due_date || '') 
                    ? 'ring-2 ring-red-200 dark:ring-red-700 bg-red-50/50 dark:bg-red-900/10' 
                    : ''
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center space-x-3">
                        {getScheduleTypeIcon(schedule.schedule_type)}
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-gray-100">
                            {schedule.task_name}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {getSystemName(schedule.solar_system_id)}
                          </p>
                        </div>
                      </div>
                      
                      {schedule.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {schedule.description}
                        </p>
                      )}
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{schedule.estimated_duration_hours}h</span>
                        </div>
                        
                        {schedule.next_due_date && (
                          <div className={`flex items-center space-x-1 ${
                            isOverdue(schedule.next_due_date) ? 'text-red-600 dark:text-red-400' : ''
                          }`}>
                            <Calendar className="w-4 h-4" />
                            <span>
                              {isOverdue(schedule.next_due_date) ? 'Overdue: ' : 'Due: '}
                              {new Date(schedule.next_due_date).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        
                        {schedule.required_parts && schedule.required_parts.length > 0 && (
                          <div className="flex items-center space-x-1">
                            <Wrench className="w-4 h-4" />
                            <span>{schedule.required_parts.length} parts</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(schedule)}
                        className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
