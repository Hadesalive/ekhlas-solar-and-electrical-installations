"use client";

import { useState, useEffect } from 'react';
import { 
  Calendar, 
  Wrench, 
  CheckCircle, 
  AlertTriangle, 
  Plus,
  Edit,
  DollarSign,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SolarSystem } from '@/types/database';
import { supabase } from '@/lib/supabase';

interface MaintenanceRecord {
  id: string;
  solar_system_id: string;
  maintenance_type: 'routine' | 'repair' | 'emergency' | 'upgrade';
  description: string;
  scheduled_date: string | null;
  completed_date: string | null;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  technician_id: string | null;
  cost: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface MaintenanceRecordsProps {
  customerId: string;
  solarSystems: SolarSystem[];
}

interface MaintenanceRecordFormData {
  solar_system_id: string;
  maintenance_type: 'routine' | 'repair' | 'emergency' | 'upgrade';
  description: string;
  scheduled_date: string;
  cost: number;
  notes: string;
}

export default function MaintenanceRecords({ solarSystems }: Omit<MaintenanceRecordsProps, 'customerId'>) {
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MaintenanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState<MaintenanceRecordFormData>({
    solar_system_id: '',
    maintenance_type: 'routine',
    description: '',
    scheduled_date: '',
    cost: 0,
    notes: ''
  });

  // Fetch maintenance records for customer's solar systems
  useEffect(() => {
    const fetchRecords = async () => {
      if (solarSystems.length === 0) return;
      
      try {
        const systemIds = solarSystems.map(system => system.id);
        const { data, error } = await supabase
          .from('maintenance_records')
          .select(`
            *,
            solar_systems(
              system_type,
              capacity_kw
            ),
            users!technician_id(
              first_name,
              last_name
            )
          `)
          .in('solar_system_id', systemIds)
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        setRecords(data || []);
      } catch {
        // Handle error silently
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [solarSystems]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingRecord) {
        const { error } = await supabase
          .from('maintenance_records')
          .update({
            ...formData,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingRecord.id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('maintenance_records')
          .insert({
            ...formData,
            status: 'scheduled'
          });
        
        if (error) throw error;
      }
      
      // Refresh records
      const systemIds = solarSystems.map(system => system.id);
      const { data, error } = await supabase
        .from('maintenance_records')
        .select(`
          *,
          solar_systems(
            system_type,
            capacity_kw
          ),
          users!technician_id(
            first_name,
            last_name
          )
        `)
        .in('solar_system_id', systemIds)
        .order('created_at', { ascending: false });
      
      if (!error) {
        setRecords(data || []);
      }
      
      setShowAddForm(false);
      setEditingRecord(null);
      resetForm();
    } catch {
      // console.error('Error saving maintenance record:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      solar_system_id: '',
      maintenance_type: 'routine',
      description: '',
      scheduled_date: '',
      cost: 0,
      notes: ''
    });
  };

  const handleEdit = (record: MaintenanceRecord) => {
    setEditingRecord(record);
    setFormData({
      solar_system_id: record.solar_system_id,
      maintenance_type: record.maintenance_type,
      description: record.description,
      scheduled_date: record.scheduled_date || '',
      cost: record.cost || 0,
      notes: record.notes || ''
    });
    setShowAddForm(true);
  };

  const updateRecordStatus = async (recordId: string, newStatus: string) => {
    try {
      const updates: any = { 
        status: newStatus,
        updated_at: new Date().toISOString()
      };
      
      if (newStatus === 'completed') {
        updates.completed_date = new Date().toISOString();
      }
      
      const { error } = await supabase
        .from('maintenance_records')
        .update(updates)
        .eq('id', recordId);
      
      if (error) throw error;
      
      // Refresh records
      const systemIds = solarSystems.map(system => system.id);
      const { data, error: fetchError } = await supabase
        .from('maintenance_records')
        .select(`
          *,
          solar_systems(
            system_type,
            capacity_kw
          ),
          users!technician_id(
            first_name,
            last_name
          )
        `)
        .in('solar_system_id', systemIds)
        .order('created_at', { ascending: false });
      
      if (!fetchError) {
        setRecords(data || []);
      }
    } catch {
      // console.error('Error updating record status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'scheduled': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getMaintenanceTypeIcon = (type: string) => {
    switch (type) {
      case 'routine': return <Wrench className="w-4 h-4" />;
      case 'repair': return <AlertTriangle className="w-4 h-4" />;
      case 'emergency': return <AlertTriangle className="w-4 h-4" />;
      case 'upgrade': return <CheckCircle className="w-4 h-4" />;
      default: return <Wrench className="w-4 h-4" />;
    }
  };

  const getSystemName = (systemId: string) => {
    const system = solarSystems.find(s => s.id === systemId);
    return system ? `${system.system_type} (${system.capacity_kw}kW)` : 'Unknown System';
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Maintenance Records
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Track completed and scheduled maintenance work
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(true)}
          className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Record
        </Button>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700">
            <CardTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
              <FileText className="w-5 h-5 text-purple-600" />
              <span>{editingRecord ? 'Edit Maintenance Record' : 'New Maintenance Record'}</span>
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
                  <Label htmlFor="maintenanceType">Maintenance Type</Label>
                  <select
                    id="maintenanceType"
                    value={formData.maintenance_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, maintenance_type: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  >
                    <option value="routine">Routine</option>
                    <option value="repair">Repair</option>
                    <option value="emergency">Emergency</option>
                    <option value="upgrade">Upgrade</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detailed description of the maintenance work..."
                  rows={3}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scheduledDate">Scheduled Date</Label>
                  <Input
                    id="scheduledDate"
                    type="date"
                    value={formData.scheduled_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, scheduled_date: e.target.value }))}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost">Estimated Cost ($)</Label>
                  <Input
                    id="cost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) => setFormData(prev => ({ ...prev, cost: parseFloat(e.target.value) }))}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes, special instructions, or observations..."
                  rows={2}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingRecord(null);
                    resetForm();
                  }}
                  className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
                >
                  {editingRecord ? 'Update Record' : 'Create Record'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Maintenance Records List */}
      <div className="space-y-4">
        <h4 className="text-md font-medium text-gray-900 dark:text-gray-100">
          Maintenance Records ({records.length})
        </h4>
        
        {records.length === 0 ? (
          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
            <CardContent className="p-8 text-center">
              <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No Maintenance Records
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Create your first maintenance record to track work performed on solar systems.
              </p>
              <Button
                onClick={() => setShowAddForm(true)}
                className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Record
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {records.map((record) => (
              <Card 
                key={record.id} 
                className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center space-x-3">
                        {getMaintenanceTypeIcon(record.maintenance_type)}
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-gray-100">
                            {record.description}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {getSystemName(record.solar_system_id)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {record.scheduled_date ? new Date(record.scheduled_date).toLocaleDateString() : 'No date set'}
                          </span>
                        </div>
                        
                        {record.completed_date && (
                          <div className="flex items-center space-x-1">
                            <CheckCircle className="w-4 h-4" />
                            <span>Completed: {new Date(record.completed_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        
                        {record.cost && record.cost > 0 && (
                          <div className="flex items-center space-x-1">
                            <DollarSign className="w-4 h-4" />
                            <span>${record.cost.toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                      
                      {record.notes && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                          {record.notes}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex flex-col items-end space-y-2 ml-4">
                      <Badge className={getStatusColor(record.status)}>
                        {record.status.replace('_', ' ')}
                      </Badge>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(record)}
                          className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        
                        {record.status === 'scheduled' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateRecordStatus(record.id, 'in_progress')}
                            className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                          >
                            Start
                          </Button>
                        )}
                        
                        {record.status === 'in_progress' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateRecordStatus(record.id, 'completed')}
                            className="bg-white border-green-300 text-green-700 hover:bg-green-600 hover:border-green-500 hover:text-white dark:bg-gray-800 dark:border-green-600 dark:text-green-400 dark:hover:bg-green-700 dark:hover:border-green-600 dark:hover:text-white transition-all duration-200"
                          >
                            Complete
                          </Button>
                        )}
                      </div>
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
