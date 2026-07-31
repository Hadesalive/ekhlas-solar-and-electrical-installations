import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { email, orderNumber } = await request.json();
    

    
    if (!email || !orderNumber) {
      return NextResponse.json(
        { error: 'Email and order number are required' },
        { status: 400 }
      );
    }

    // First find the customer by email (case insensitive)
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('id, first_name, last_name, email')
      .ilike('email', email)
      .single();

    if (customerError || !customer) {
      return NextResponse.json(
        { error: 'Customer not found with this email address.' },
        { status: 404 }
      );
    }

    // Find the order by order number and customer ID
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        id,
        order_number,
        status,
        total_amount,
        shipping_address,
        notes,
        payment_status,
        created_at,
        updated_at,
        customer_id
      `)
      .eq('order_number', orderNumber)
      .eq('customer_id', customer.id)
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: 'Order not found. Please check your email and order number.' },
        { status: 404 }
      );
    }

    // Get order items with product names
    const { data: orderItems, error: itemsError } = await supabase
      .from('order_items')
      .select(`
        id,
        quantity,
        unit_price,
        total_price,
        product_id
      `)
      .eq('order_id', order.id);

    if (itemsError) {

      return NextResponse.json(
        { error: 'Failed to fetch order details' },
        { status: 500 }
      );
    }

    // Get product names for the order items
    const productIds = orderItems.map(item => item.product_id);
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name')
      .in('id', productIds);

    if (productsError) {

      return NextResponse.json(
        { error: 'Failed to fetch product details' },
        { status: 500 }
      );
    }

    // Create a map of product names
    const productMap = new Map(products.map(p => [p.id, p.name]));

    // Format the response
    const formattedOrder = {
      id: order.id,
      order_number: order.order_number,
      status: order.status,
      total_amount: order.total_amount,
      shipping_address: order.shipping_address,
      notes: order.notes,
      payment_status: order.payment_status,
      created_at: order.created_at,
      updated_at: order.updated_at,
      customer: {
        name: `${customer.first_name} ${customer.last_name}`,
        email: customer.email
      },
      order_items: orderItems.map(item => ({
        id: item.id,
        product_name: productMap.get(item.product_id) || 'Unknown Product',
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price
      }))
    };

    return NextResponse.json({
      success: true,
      order: formattedOrder
    });

  } catch {

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
