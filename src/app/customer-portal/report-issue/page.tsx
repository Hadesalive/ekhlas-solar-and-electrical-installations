"use client";

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { useCustomerByEmail, useCustomerSolarSystems } from '@/hooks/useCustomerPortal';
import { AlertTriangle, Send, ArrowLeft, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { Skeleton } from '@/components/ui/skeleton';

export default function ReportIssuePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { role } = useUserRole();
  
  // Check if editing existing ticket
  const editingTicketId = searchParams.get('ticket');
  
  // Find customer by user email
  const { data: customer, isLoading: customerLoading } = useCustomerByEmail(user?.email || '');
  const customerId = customer?.id;
  
  // Fetch customer's solar systems for selection
  const { data: solarSystems, isLoading: systemsLoading } = useCustomerSolarSystems(customerId || '');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    ticketType: 'maintenance',
    systemId: '',
    customerNotes: ''
  });

  // Check if user is admin/staff trying to access customer portal
  const isAdminAccessing = role && ['admin', 'manager', 'staff'].includes(role);

  // Loading skeleton
  if (customerLoading || systemsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            {/* Header Skeleton */}
            <div className="mb-8">
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-4 w-96" />
            </div>
            
            {/* Form Skeleton */}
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
              This page is for customer use only. Please use the admin dashboard to create service tickets.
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      const requestBody = {
        customerId: customerId,
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        ticketType: formData.ticketType,
        solarSystemId: formData.systemId || null,
        customerNotes: formData.customerNotes || null
      };
      
      // Debug logging
      console.log('Submitting ticket with data:', requestBody);
      
      const response = await fetch('/api/customer-portal/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create ticket');
      }

      await response.json();
      setSubmitted(true);
      
      // Redirect to tickets page after a short delay
      setTimeout(() => {
        router.push('/customer-portal/tickets');
      }, 2000);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while creating the ticket');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Success state
  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Ticket Created Successfully!
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Your service ticket has been submitted and our team will review it shortly.
            </p>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Redirecting to tickets page...
            </p>
            <Button
              onClick={() => router.push('/customer-portal/tickets')}
              className="bg-white border-green-300 text-green-700 hover:bg-green-600 hover:border-green-500 hover:text-white dark:bg-gray-800 dark:border-green-600 dark:text-green-400 dark:hover:bg-green-700 dark:hover:border-green-600 dark:hover:text-white transition-all duration-200"
            >
              View All Tickets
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
        <div className="flex items-center space-x-4 mb-8">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">
              {editingTicketId ? 'Update Issue' : 'Report an Issue'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {editingTicketId 
                ? 'Update your existing service ticket'
                : 'Let us know about any problems with your solar system'
              }
            </p>
          </div>
        </div>

        {/* Form */}
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">
                  Issue Details
                </h2>
                <p className="text-orange-100 text-sm">
                  Provide as much detail as possible for faster resolution
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Error Display */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <span className="text-red-800 dark:text-red-200 font-medium">Error</span>
                </div>
                <p className="text-red-700 dark:text-red-300 mt-1">{error}</p>
              </div>
            )}

            {/* Title */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                Issue Title *
              </label>
              <Input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Brief description of the issue"
                className="w-full bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                Detailed Description *
              </label>
              <Textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Please describe the issue in detail, including when it started, any error messages, and what you've already tried."
                rows={4}
                className="w-full bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                required
              />
            </div>

            {/* Category and Priority */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                  Issue Type *
                </label>
                <select
                  value={formData.ticketType}
                  onChange={(e) => handleInputChange('ticketType', e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-gray-100"
                  required
                >
                  <option value="maintenance">Maintenance</option>
                  <option value="repair">Repair</option>
                  <option value="emergency">Emergency</option>
                  <option value="upgrade">Upgrade</option>
                  <option value="consultation">Consultation</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                  Priority Level *
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => handleInputChange('priority', e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-gray-100"
                  required
                >
                  <option value="low">Low - Minor issue, non-urgent</option>
                  <option value="medium">Medium - Standard issue</option>
                  <option value="high">High - Important issue</option>
                  <option value="critical">Critical - System partially down</option>
                  <option value="emergency">Emergency - System completely down</option>
                </select>
              </div>
            </div>

            {/* Solar System Selection */}
            {solarSystems && solarSystems.length > 0 && (
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                  Related Solar System (Optional)
                </label>
                <select
                  value={formData.systemId}
                  onChange={(e) => handleInputChange('systemId', e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-gray-100"
                >
                  <option value="">Select a solar system (optional)</option>
                  {solarSystems.map((system) => (
                    <option key={system.id} value={system.id}>
                      {system.system_type} - {system.capacity_kw} kW ({system.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Additional Notes */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                Additional Notes (Optional)
              </label>
              <Textarea
                value={formData.customerNotes}
                onChange={(e) => handleInputChange('customerNotes', e.target.value)}
                placeholder="Any additional information that might help our team resolve the issue faster."
                rows={3}
                className="w-full bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white transition-all duration-200 px-8 py-3"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-600 mr-2"></div>
                    Creating Ticket...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    {editingTicketId ? 'Update Ticket' : 'Create Ticket'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
