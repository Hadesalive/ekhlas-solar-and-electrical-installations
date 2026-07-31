"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Delete, 
  TrendingUp, 
  Person,
  AttachMoney,
  ShoppingCart,
  Event,
  Warning,
  Schedule,
  CheckCircle,
  Cancel
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useOrder, useDeleteOrder } from "@/hooks/useQueries";

import LoadingSkeleton from "@/components/dashboard/LoadingSkeleton";
import { formatCurrency } from "@/lib/currency";

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Data queries
  const { data: order, isLoading, error } = useOrder(orderId);
  const deleteOrder = useDeleteOrder();

  // Show loading state
  if (isLoading) return <LoadingSkeleton type="cards" rows={5} />;
  
  // Show error state
  if (error) return <div className="text-red-600">Error loading order: {error.message}</div>;
  
  // Handle case when order is undefined
  if (!order) return <div>Order not found</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'processing': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'shipped': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'refunded': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Schedule className="w-4 h-4" />;
      case 'processing': return <TrendingUp className="w-4 h-4" />;
      case 'shipped': return <ShoppingCart className="w-4 h-4" />;
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <Cancel className="w-4 h-4" />;
      case 'refunded': return <AttachMoney className="w-4 h-4" />;
      default: return <Schedule className="w-4 h-4" />;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'partial': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };





  const handleDelete = async () => {
    try {
      await deleteOrder.mutateAsync(orderId);
      router.push('/dashboard/orders');
    } catch {
      // console.error('Failed to delete order:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{order.order_number}</h1>
                <p className="text-gray-600 dark:text-gray-400">Order Details & Status</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                <AttachMoney className="w-4 h-4 mr-2" />
                Generate Invoice
              </Button>

            </div>
          </div>

          {/* Order Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                    {order.order_items?.length || 0}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">items</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Order Items</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <AttachMoney className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(order.total_amount, 'SLE')}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">total amount</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Total Amount</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                  <Person className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {order.customers?.first_name} {order.customers?.last_name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">customer</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Customer</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                  <Event className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">order date</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Order Date</p>
            </div>
          </div>

          {/* Order Details & Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Order Information */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
                  <ShoppingCart className="w-5 h-5" />
                  <span>Order Information</span>
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Order Number</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{order.order_number}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Order Type</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{order.order_type}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Subtotal</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{formatCurrency(order.subtotal, 'SLE')}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Tax Amount</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{formatCurrency(order.tax_amount, 'SLE')}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Discount</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{formatCurrency(order.discount_amount, 'SLE')}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Total</label>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-1">{formatCurrency(order.total_amount, 'SLE')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Created</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Last Updated</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">
                      {new Date(order.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {order.notes && (
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Notes</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{order.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Order Status & Payment */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>Status & Payment</span>
                </h3>
              </div>
              <div className="p-6 space-y-6">
                {/* Order Status */}
                <div>
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3 block">Order Status</label>
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                    </div>
                    <div>
                      <Badge className={`${getStatusColor(order.status)} text-sm font-medium`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Current status</p>
                    </div>
                  </div>
                </div>

                {/* Payment Status */}
                <div>
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3 block">Payment Status</label>
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getPaymentStatusColor(order.payment_status)}`}>
                      <AttachMoney className="w-5 h-5" />
                    </div>
                    <div>
                      <Badge className={`${getPaymentStatusColor(order.payment_status)} text-sm font-medium`}>
                        {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                      </Badge>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Payment status</p>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                {order.payment_method && (
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Payment Method</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{order.payment_method}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5" />
                <span>Order Items</span>
              </h3>
            </div>
            <div className="p-6">
              {order.order_items && order.order_items.length > 0 ? (
                <div className="space-y-4">
                  {order.order_items.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                          <ShoppingCart className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {item.service_name || `Product ${index + 1}`}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Qty: {item.quantity} × {formatCurrency(item.unit_price, 'SLE')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                          {formatCurrency(item.total_price, 'SLE')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">No order items found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <Warning className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Delete Order</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Remove order from system</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="text-center">
                <p className="text-gray-900 dark:text-gray-100 mb-2">
                  Are you sure you want to delete <strong>{order.order_number}</strong>?
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  This action cannot be undone. The order will be permanently removed from your system.
                </p>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleDelete}
                  disabled={deleteOrder.isPending}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Delete className="w-4 h-4 mr-2" />
                  {deleteOrder.isPending ? 'Deleting...' : 'Delete Order'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
