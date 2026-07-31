"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { useCustomerByEmail } from '@/hooks/useCustomerPortal';
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  ArrowLeft, 
  Edit,
  Send,
  Sun,
  User,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';

interface Ticket {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  ticket_type: string;
  customer_notes: string | null;
  created_at: string;
  updated_at: string;
  solar_system_id: string | null;
  solar_systems?: {
    system_type: string;
    capacity_kw: number;
    status: string;
  };
  customers?: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
  };
}

export default function TicketDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { role } = useUserRole();
  
  const ticketId = params.id as string;
  
  // Find customer by user email
  const { data: customer, isLoading: customerLoading } = useCustomerByEmail(user?.email || '');
  const customerId = customer?.id;
  
  // Ticket state
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  // Edit form state
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    priority: '',
    ticketType: '',
    solarSystemId: ''
  });

  // Check if user is admin/staff trying to access customer portal
  const isAdminAccessing = role && ['admin', 'manager', 'staff'].includes(role);

  // Fetch ticket data
  useEffect(() => {
    if (ticketId && customerId) {
      fetchTicket();
    }
  }, [ticketId, customerId]);

  const fetchTicket = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/customer-portal/tickets/${ticketId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch ticket');
      }
      
      const data = await response.json();
      setTicket(data.ticket);
      
      // Initialize edit form
      setEditForm({
        title: data.ticket.title || '',
        description: data.ticket.description || '',
        priority: data.ticket.priority || '',
        ticketType: data.ticket.ticket_type || '',
        solarSystemId: data.ticket.solar_system_id || ''
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !ticket) return;
    
    try {
      setSubmitting(true);
      const response = await fetch(`/api/customer-portal/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerComment: newComment })
      });
      
      if (!response.ok) {
        throw new Error('Failed to add comment');
      }
      
      // Refresh ticket data
      await fetchTicket();
      setNewComment('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateTicket = async () => {
    if (!ticket) return;
    
    try {
      setSubmitting(true);
      const response = await fetch(`/api/customer-portal/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update ticket');
      }
      
      // Refresh ticket data
      await fetchTicket();
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
      case 'assigned': return 'text-purple-600 bg-purple-50 dark:bg-purple-900/20';
      case 'in_progress': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'waiting_customer': return 'text-orange-600 bg-orange-50 dark:bg-orange-900/20';
      case 'resolved': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'closed': return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <Clock className="w-4 h-4" />;
      case 'assigned': return <User className="w-4 h-4" />;
      case 'in_progress': return <AlertTriangle className="w-4 h-4" />;
      case 'waiting_customer': return <MessageSquare className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      case 'closed': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'emergency': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      case 'critical': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      case 'high': return 'text-orange-600 bg-orange-50 dark:bg-orange-900/20';
      case 'medium': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'low': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  // Loading skeleton
  if (customerLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            {/* Header Skeleton */}
            <div className="mb-8">
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-4 w-96" />
            </div>
            
            {/* Ticket Content Skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-48 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Admin Access Detected
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              This page is for customer use only. Please use the admin dashboard to view service tickets.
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {error ? 'Error Loading Ticket' : 'Ticket Not Found'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {error || 'The requested ticket could not be found.'}
            </p>
            <Button 
              onClick={() => router.back()}
              className="bg-white border-red-300 text-red-700 hover:bg-red-600 hover:border-red-500 hover:text-white dark:bg-gray-800 dark:border-red-600 dark:text-red-400 dark:hover:bg-red-700 dark:hover:border-red-600 dark:hover:text-white transition-all duration-200"
            >
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsEditing(!isEditing)}
              className="bg-white border-blue-300 text-blue-700 hover:bg-blue-600 hover:border-blue-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
            >
              <Edit className="w-4 h-4 mr-2" />
              {isEditing ? 'Cancel Edit' : 'Edit Ticket'}
            </Button>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Ticket #{ticket.ticket_number}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {ticket.title}
          </p>
        </div>

        {/* Ticket Status & Priority */}
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center gap-4">
              <Badge className={getStatusColor(ticket.status)}>
                <div className="flex items-center space-x-1">
                  {getStatusIcon(ticket.status)}
                  <span className="capitalize">{ticket.status.replace('_', ' ')}</span>
                </div>
              </Badge>
              
              <Badge className={getPriorityColor(ticket.priority)}>
                {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
              </Badge>
              
              <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                {ticket.ticket_type.charAt(0).toUpperCase() + ticket.ticket_type.slice(1)}
              </Badge>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <Calendar className="w-4 h-4" />
                <span>Created: {new Date(ticket.created_at).toLocaleDateString()}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                <span>Updated: {new Date(ticket.updated_at).toLocaleDateString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ticket Details */}
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <span>Ticket Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <Textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Priority
                    </label>
                    <select
                      value={editForm.priority}
                      onChange={(e) => setEditForm(prev => ({ ...prev, priority: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                      <option value="emergency">Emergency</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Type
                    </label>
                    <select
                      value={editForm.ticketType}
                      onChange={(e) => setEditForm(prev => ({ ...prev, ticketType: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    >
                      <option value="maintenance">Maintenance</option>
                      <option value="repair">Repair</option>
                      <option value="emergency">Emergency</option>
                      <option value="upgrade">Upgrade</option>
                      <option value="consultation">Consultation</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <Button
                    onClick={handleUpdateTicket}
                    disabled={submitting}
                    className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200"
                  >
                    {submitting ? 'Updating...' : 'Update Ticket'}
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Description
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {ticket.description}
                  </p>
                </div>
                
                {ticket.solar_systems && (
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2 flex items-center">
                      <Sun className="w-4 h-4 mr-2 text-blue-600" />
                      Related Solar System
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Type:</span>
                        <span className="ml-2 text-gray-900 dark:text-gray-100">{ticket.solar_systems.system_type}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Capacity:</span>
                        <span className="ml-2 text-gray-900 dark:text-gray-100">{ticket.solar_systems.capacity_kw} kW</span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Status:</span>
                        <span className="ml-2 text-gray-900 dark:text-gray-100 capitalize">{ticket.solar_systems.status}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Customer Comments */}
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-green-600" />
              <span>Customer Comments</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {ticket.customer_notes ? (
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-4">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300 font-sans">
                  {ticket.customer_notes}
                </pre>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                No customer comments yet.
              </p>
            )}
            
            <div className="space-y-3">
              <Textarea
                placeholder="Add a comment or update..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
              <Button
                onClick={handleAddComment}
                disabled={!newComment.trim() || submitting}
                className="bg-white border-green-300 text-green-700 hover:bg-green-600 hover:border-green-500 hover:text-white dark:bg-gray-800 dark:border-green-600 dark:text-green-400 dark:hover:bg-green-700 dark:hover:border-green-600 dark:hover:text-white transition-all duration-200"
              >
                <Send className="w-4 h-4 mr-2" />
                {submitting ? 'Adding...' : 'Add Comment'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
