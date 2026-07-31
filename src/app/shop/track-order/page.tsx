"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

import { 
  Search, 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  ArrowLeft,
  Calendar,
  MapPin,
  DollarSign
} from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useToast, Toast } from '@/components/ui/toast';

interface OrderItem {
  id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  shipping_address: string;
  notes: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
  customer: {
    name: string;
    email: string;
  };
  order_items: OrderItem[];
}

export default function TrackOrderPage() {
  const router = useRouter();
  const { toast, toasts } = useToast();
  const [email, setEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Clock className="w-6 h-6 text-yellow-600" />;
      case 'processing':
        return <Package className="w-6 h-6 text-blue-600" />;
      case 'shipped':
        return <Truck className="w-6 h-6 text-purple-600" />;
      case 'delivered':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'cancelled':
        return <AlertCircle className="w-6 h-6 text-red-600" />;
      default:
        return <Clock className="w-6 h-6 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'processing':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'shipped':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'delivered':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusDescription = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'Your order has been received and is being reviewed.';
      case 'processing':
        return 'Your order is being prepared and will be shipped soon.';
      case 'shipped':
        return 'Your order is on its way! Track your package for updates.';
      case 'delivered':
        return 'Your order has been successfully delivered.';
      case 'cancelled':
        return 'Your order has been cancelled. Contact support for assistance.';
      default:
        return 'Your order status is being updated.';
    }
  };

  const handleTrackOrder = async () => {
    if (!email || !orderNumber) {
      setError('Please enter both email and order number');
      return;
    }

    // Clean the order number - extract just the ORD-XXXXXX-XXXX format
    const cleanOrderNumber = orderNumber.match(/ORD-\d{6,8}-[A-Z0-9]{3,4}/)?.[0];
    
    if (!cleanOrderNumber) {
      setError('Invalid order number format. Please enter the order number in format: ORD-XXXXXX-XXXX');
      return;
    }

    setIsSearching(true);
    setError('');
    setOrder(null);

    try {
      // Query the real database for the order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select(`
          *,
          customers(first_name, last_name, email),
          order_items(
            *,
            products(name, sku, price)
          )
        `)
        .eq('order_number', cleanOrderNumber)
        .single();

      if (orderError) {
        if (orderError.code === 'PGRST116') {
          setError('Order not found. Please check your order number.');
        } else {
          throw orderError;
        }
        return;
      }

      // Verify the email matches the customer
      if (orderData.customers?.email?.toLowerCase() !== email.toLowerCase()) {
        setError('Email does not match the order. Please check your email address.');
        return;
      }

      // Transform the database order to match the expected format
      const transformedOrder = {
        id: orderData.id,
        order_number: orderData.order_number,
        status: orderData.status,
        total_amount: orderData.total_amount,
        shipping_address: orderData.shipping_address || 'No shipping address provided',
        notes: orderData.notes || '',
        payment_status: orderData.payment_status,
        created_at: orderData.created_at,
        updated_at: orderData.updated_at,
        customer: {
          name: `${orderData.customers?.first_name || ''} ${orderData.customers?.last_name || ''}`.trim(),
          email: orderData.customers?.email || ''
        },
        order_items: orderData.order_items?.map((item: any) => ({
          id: item.id,
          product_name: item.products?.name || `Product ${item.id}`,
          quantity: item.quantity,
          unit_price: item.unit_price || item.products?.price || 0,
          total_price: item.total_price || (item.unit_price * item.quantity) || 0
        })) || []
      };
      
      setOrder(transformedOrder);
      toast.success('Order found!', 'Your order details are displayed below.');
      
    } catch (error) {
      console.error('Error tracking order:', error);
      setError('Failed to track order. Please try again.');
      toast.error('Tracking failed', 'There was an error while tracking your order.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Toast notifications */}
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} />
      ))}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/shop')}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Shop
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Track Your Order
          </h1>
        </div>

        {/* Search Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Enter Your Order Details
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Track your order status using your email address and order number. No account required!
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address *
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Order Number *
              </label>
              <Input
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g., ORD-123456-ABC"
                className="w-full"
                required
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Enter the order number exactly as shown (e.g., ORD-123456-ABC)
              </p>
            </div>
          </div>
          
          <Button
            onClick={handleTrackOrder}
            disabled={isSearching || !email || !orderNumber}
            className="w-full md:w-auto bg-orange-600 hover:bg-orange-700 text-white py-3 px-8 text-lg font-semibold rounded-xl"
          >
            {isSearching ? (
              <>
                <Search className="w-5 h-5 mr-2 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="w-5 h-5 mr-2" />
                Track Order
              </>
            )}
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-8">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 dark:text-red-400">{error}</p>
            </div>
          </div>
        )}

        {/* Order Details */}
        {order && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Order Header */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    Order #{order.order_number}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Placed on {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex items-center gap-3">
                  {getStatusIcon(order.status)}
                  <Badge className={`text-sm font-medium px-3 py-1 ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Order Status */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  {getStatusIcon(order.status)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Order Status: {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {getStatusDescription(order.status)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <Calendar className="w-4 h-4" />
                <span>Last updated: {new Date(order.updated_at).toLocaleString()}</span>
              </div>
            </div>

            {/* Customer & Shipping Info */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    Customer Information
                  </h3>
                  <div className="space-y-2">
                    <p className="text-gray-600 dark:text-gray-400">
                      <span className="font-medium">Name:</span> {order.customer.name}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">
                      <span className="font-medium">Email:</span> {order.customer.email}
                    </p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    Shipping Information
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                      <p className="text-gray-600 dark:text-gray-400">
                        {order.shipping_address || 'No shipping address provided'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Order Items
              </h3>
              
              <div className="space-y-3">
                {order.order_items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">
                        {item.product_name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Quantity: {item.quantity} × {formatCurrency(item.unit_price, 'SLE')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {formatCurrency(item.total_price, 'SLE')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Order Total
                </h3>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-orange-500" />
                  <span className="text-2xl font-bold text-orange-600">
                    {formatCurrency(order.total_amount, 'SLE')}
                  </span>
                </div>
              </div>
              
              {order.notes && (
                <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Notes:</span> {order.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mt-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Need Help?
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Can't find your order or have questions? We're here to help!
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              onClick={() => router.push('/shop')}
              className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Continue Shopping
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/shop/cart')}
              className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              View Cart
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
