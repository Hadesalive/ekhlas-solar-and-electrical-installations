"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { NavBar } from '@/components/ui/tubelight-navbar';
import { 
  ShoppingCart,
  CreditCard,
  Truck,
  CheckCircle,
  ArrowLeft,
  Package
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatCurrency } from '@/lib/currency';
import { useCreateOrder } from '@/hooks/useQueries';
import { supabase } from '@/lib/supabase';
import { useToast, Toast } from '@/components/ui/toast';

interface CartItem {
  product: {
    image_urls: any;
    primary_image_url: any;
    id: string;
    name: string;
    price: number;
    sku: string;
    stock_quantity: number;
  };
  quantity: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { toast, toasts } = useToast();
  const createOrder = useCreateOrder();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Sierra Leone',
    paymentMethod: 'card'
  });

  // Load cart from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('shop-cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    }
  }, []);

  const cartTotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  const shippingCost = 50; // Fixed shipping cost
  const taxAmount = cartTotal * 0.15; // 15% tax
  const grandTotal = cartTotal + shippingCost + taxAmount;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // First, check if customer exists or create new one
      let customerId: string;
      
      // Check if customer exists by email
      const { data: existingCustomer, error: customerError } = await supabase
        .from('customers')
        .select('id')
        .eq('email', formData.email)
        .single();
      
      if (existingCustomer) {
        customerId = existingCustomer.id;
        // Update customer information
        await supabase
          .from('customers')
          .update({
            first_name: formData.firstName,
            last_name: formData.lastName,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            zip_code: formData.zipCode,
            country: formData.country,
            updated_at: new Date().toISOString()
          })
          .eq('id', customerId);
      } else {
        // Create new customer
        const { data: newCustomer, error: createError } = await supabase
          .from('customers')
          .insert({
            first_name: formData.firstName,
            last_name: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            zip_code: formData.zipCode,
            country: formData.country,
            status: 'active',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select('id')
          .single();
        
        if (createError) throw createError;
        customerId = newCustomer.id;
      }
      
      // Generate order number
      const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
      
      // Create order in database
      const orderData = {
        customer_id: customerId,
        order_number: orderNumber,
        status: 'pending',
        total_amount: grandTotal,
        payment_status: 'pending',
        shipping_address: `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}, ${formData.country}`,
        notes: `Payment Method: ${formData.paymentMethod}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();
      
      if (orderError) throw orderError;
      
      // Create order items
      const orderItems = cart.map(item => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.price,
        total_price: item.product.price * item.quantity,
        created_at: new Date().toISOString()
      }));
      
      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);
      
      if (itemsError) throw itemsError;
      
      // Update product stock quantities
      for (const item of cart) {
        const { error: stockError } = await supabase
          .from('products')
          .update({ 
            stock_quantity: item.product.stock_quantity - item.quantity,
            updated_at: new Date().toISOString()
          })
          .eq('id', item.product.id);
        
        if (stockError) {
          console.error('Failed to update stock for product:', item.product.id);
        }
      }
      
      // Generate order details for display
      const newOrderDetails = {
        orderId: order.order_number,
        orderDate: new Date(order.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        customerInfo: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country
        },
        items: cart,
        subtotal: cartTotal,
        shipping: shippingCost,
        tax: taxAmount,
        total: grandTotal,
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        paymentMethod: formData.paymentMethod,
        status: 'Pending'
      };
      
      setOrderDetails(newOrderDetails);
      
      // Clear cart and show success
      localStorage.removeItem('shop-cart');
      setCart([]);
      setOrderPlaced(true);
      
      toast.success('Order placed successfully!', 'Your order has been created and is being processed.');
      
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Failed to place order', 'Please try again or contact support.');
    } finally {
      setIsLoading(false);
    }
  };

  const goBackToShop = () => {
    router.push('/shop');
  };

  if (cart.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen bg-black">
        <NavBar />
        <div className="pt-32 pb-16">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <ShoppingCart className="w-20 h-20 text-white/30 mx-auto mb-6" />
            <h1 className="text-3xl font-light text-white mb-4">Your cart is empty</h1>
            <p className="text-white/60 mb-8 text-lg">Add some products to your cart before checkout.</p>
            <Button 
              onClick={goBackToShop}
              className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-8 py-4 text-lg rounded-none"
            >
              <ArrowLeft className="w-5 h-5 mr-3" />
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (orderPlaced && orderDetails) {
    return (
      <div className="min-h-screen bg-black">
        <NavBar />
        <div className="pt-32 pb-16">
          <div className="max-w-6xl mx-auto px-6">
            {/* Success Header */}
            <div className="text-center mb-12">
              <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-6" />
              <h1 className="text-4xl font-light text-white mb-4">Order Placed Successfully!</h1>
              <p className="text-white/60 text-lg">Your order has been confirmed and is being processed</p>
            </div>

            {/* Order Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Order Summary */}
              <div className="space-y-8">
                {/* Order Info Card */}
                <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-light text-white">Order Information</h2>
                    <Badge className="bg-green-500/20 text-green-400 px-3 py-1 rounded-none">
                      {orderDetails.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-white/60 text-sm mb-1">Order ID</p>
                      <p className="text-white font-mono text-lg">{orderDetails.orderId}</p>
                    </div>
                    <div>
                      <p className="text-white/60 text-sm mb-1">Order Date</p>
                      <p className="text-white text-lg">{orderDetails.orderDate}</p>
                    </div>
                    <div>
                      <p className="text-white/60 text-sm mb-1">Payment Method</p>
                      <p className="text-white text-lg capitalize">{orderDetails.paymentMethod}</p>
                    </div>
                    <div>
                      <p className="text-white/60 text-sm mb-1">Estimated Delivery</p>
                      <p className="text-white text-lg">{orderDetails.estimatedDelivery}</p>
                    </div>
                  </div>
                </div>

                {/* Customer Information */}
                <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                  <h3 className="text-xl font-light text-white mb-4">Shipping Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-white/60 text-sm mb-1">Name</p>
                      <p className="text-white">{orderDetails.customerInfo.name}</p>
                    </div>
                    <div>
                      <p className="text-white/60 text-sm mb-1">Email</p>
                      <p className="text-white">{orderDetails.customerInfo.email}</p>
                    </div>
                    <div>
                      <p className="text-white/60 text-sm mb-1">Phone</p>
                      <p className="text-white">{orderDetails.customerInfo.phone}</p>
                    </div>
                    <div>
                      <p className="text-white/60 text-sm mb-1">Country</p>
                      <p className="text-white">{orderDetails.customerInfo.country}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-white/60 text-sm mb-1">Address</p>
                      <p className="text-white">{orderDetails.customerInfo.address}</p>
                      <p className="text-white">{orderDetails.customerInfo.city}, {orderDetails.customerInfo.state} {orderDetails.customerInfo.zipCode}</p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                  <h3 className="text-xl font-light text-white mb-4">Order Items</h3>
                  <div className="space-y-4">
                    {orderDetails.items.map((item: any) => (
                      <div key={item.product.id} className="flex items-center justify-between py-3 border-b border-gray-700 last:border-b-0">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gray-700 rounded-none flex items-center justify-center">
                            <Package className="w-6 h-6 text-orange-400" />
                          </div>
                          <div>
                            <h4 className="text-white font-medium">{item.product.name}</h4>
                            <p className="text-white/60 text-sm">SKU: {item.product.sku}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-white/60 text-sm">Qty: {item.quantity}</p>
                          <p className="text-white font-medium">{formatCurrency(item.product.price * item.quantity, 'SLE')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary Sidebar */}
              <div className="space-y-8">
                {/* Order Summary */}
                <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                  <h3 className="text-xl font-light text-white mb-4">Order Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-white/60">Subtotal</span>
                      <span className="text-white">{formatCurrency(orderDetails.subtotal, 'SLE')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Shipping</span>
                      <span className="text-white">{formatCurrency(orderDetails.shipping, 'SLE')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Tax (15%)</span>
                      <span className="text-white">{formatCurrency(orderDetails.tax, 'SLE')}</span>
                    </div>
                    <div className="flex justify-between text-lg font-medium border-t border-gray-700 pt-3">
                      <span className="text-white">Total</span>
                      <span className="text-orange-400">{formatCurrency(orderDetails.total, 'SLE')}</span>
                    </div>
                  </div>
                </div>

                {/* Next Steps */}
                <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                  <h3 className="text-lg font-medium text-white mb-4">What's Next?</h3>
                  <div className="space-y-3 text-sm text-white/60">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0"></div>
                      <p>Order confirmation sent to your email</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0"></div>
                      <p>Order processing begins within 24 hours</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0"></div>
                      <p>Tracking number provided once shipped</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0"></div>
                      <p>Estimated delivery: {orderDetails.estimatedDelivery}</p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button 
                    onClick={goBackToShop}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 py-4 text-lg rounded-none"
                  >
                    Continue Shopping
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => window.print()}
                    className="w-full border-2 border-white/20 text-white hover:bg-white/10 rounded-none py-4 text-lg"
                  >
                    Print Order Details
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <NavBar />
      {/* Toast notifications */}
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} />
      ))}
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={goBackToShop}
              className="text-white/70 hover:text-white hover:bg-white/10 rounded-none"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Shop
            </Button>
            <h1 className="text-2xl font-light text-white">Checkout</h1>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>
        </div>
      </div>

      <div className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Checkout Form */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light text-white mb-2">Shipping Information</h2>
                <p className="text-white/60">Enter your delivery details</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="firstName" className="text-white/80 mb-2 block">First Name</Label>
                    <Input
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName" className="text-white/80 mb-2 block">Last Name</Label>
                    <Input
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="email" className="text-white/80 mb-2 block">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-white/80 mb-2 block">Phone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address" className="text-white/80 mb-2 block">Address</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    className="bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="city" className="text-white/80 mb-2 block">City</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state" className="text-white/80 mb-2 block">State</Label>
                    <Input
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12"
                    />
                  </div>
                  <div>
                    <Label htmlFor="zipCode" className="text-white/80 mb-2 block">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="country" className="text-white/80 mb-2 block">Country</Label>
                  <select
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="w-full bg-gray-800 border border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12 px-4"
                  >
                    <option value="Sierra Leone">Sierra Leone</option>
                    <option value="Ghana">Ghana</option>
                    <option value="Nigeria">Nigeria</option>
                    <option value="Kenya">Kenya</option>
                    <option value="South Africa">South Africa</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="paymentMethod" className="text-white/80 mb-2 block">Payment Method</Label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                    className="w-full bg-gray-800 border border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12 px-4"
                  >
                    <option value="card">Credit/Debit Card</option>
                    <option value="bank">Bank Transfer</option>
                    <option value="mobile">Mobile Money</option>
                  </select>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 py-4 text-lg font-semibold rounded-none shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      Processing Order...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-3" />
                      Place Order - {formatCurrency(grandTotal, 'SLE')}
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Order Summary */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-light text-white mb-2">Order Summary</h2>
                <p className="text-white/60">Review your items and total</p>
              </div>

              <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                <div className="space-y-4 mb-6">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex items-center justify-between py-3 border-b border-gray-700 last:border-b-0">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-none overflow-hidden flex-shrink-0">
                          {item.product.primary_image_url || (item.product.image_urls && item.product.image_urls.length > 0) ? (
                            <img
                              src={item.product.primary_image_url || item.product.image_urls![0]}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                              <Package className="w-6 h-6 text-orange-400" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="text-white font-medium">{item.product.name}</h4>
                          <p className="text-white/60 text-sm">SKU: {item.product.sku}</p>
                          <p className="text-white/60 text-sm">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-medium">{formatCurrency(item.product.price * item.quantity, 'SLE')}</p>
                        <p className="text-white/60 text-sm">{formatCurrency(item.product.price, 'SLE')} each</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 border-t border-gray-700 pt-4">
                  <div className="flex justify-between">
                    <span className="text-white/60">Subtotal</span>
                    <span className="text-white">{formatCurrency(cartTotal, 'SLE')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Shipping</span>
                    <span className="text-white">{formatCurrency(shippingCost, 'SLE')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Tax (15%)</span>
                    <span className="text-white">{formatCurrency(taxAmount, 'SLE')}</span>
                  </div>
                  <div className="flex justify-between text-lg font-medium border-t border-gray-700 pt-3">
                    <span className="text-white">Total</span>
                    <span className="text-orange-400">{formatCurrency(grandTotal, 'SLE')}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Truck className="w-6 h-6 text-orange-400" />
                  <h3 className="text-lg font-medium text-white">Shipping Information</h3>
                </div>
                <div className="space-y-2 text-sm text-white/60">
                  <p>• Standard delivery: 3-5 business days</p>
                  <p>• Express delivery: 1-2 business days (additional fee)</p>
                  <p>• Free shipping on orders over 1000 SLE</p>
                  <p>• Tracking number provided via email</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
