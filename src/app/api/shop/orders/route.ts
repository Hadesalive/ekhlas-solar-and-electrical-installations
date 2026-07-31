import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';



export async function POST(request: NextRequest) {
  try {
    // Get the request body
    const { customerEmail, items, totalAmount, shippingAddress, notes } = await request.json();
    
    if (!customerEmail || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: customerEmail and items are required' },
        { status: 400 }
      );
    }

    // First, find or create the customer
    let customerId: string;
    
    // Check if customer exists
    const { data: existingCustomer } = await supabase
      .from('customers')
      .select('id')
      .eq('email', customerEmail)
      .single();

    if (existingCustomer) {
      customerId = existingCustomer.id;
    } else {
      // Create new customer if doesn't exist
      const { data: newCustomer, error: createError } = await supabase
        .from('customers')
        .insert({
          customer_code: `CUST-${Date.now().toString().slice(-6)}`,
          first_name: customerEmail.split('@')[0], // Use email prefix as first name
          last_name: 'Customer', // Default last name
          email: customerEmail,
          phone: '',
          address: shippingAddress || '',
          status: 'active'
        })
        .select('id')
        .single();

      if (createError) {

        return NextResponse.json(
          { error: 'Failed to create customer' },
          { status: 500 }
        );
      }
      
      customerId = newCustomer.id;
    }

    // Create the order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: `ORD-${Date.now().toString().slice(-8)}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        customer_id: customerId,
        order_type: 'sale',
        status: 'pending',
        subtotal: totalAmount,
        total_amount: totalAmount,
        shipping_address: shippingAddress || '',
        notes: notes || '',
        payment_status: 'pending',
        created_by: null // Shop orders don't have a specific user
      })
      .select('id')
      .single();

    if (orderError) {
      return NextResponse.json(
        { error: 'Failed to create order', details: orderError },
        { status: 500 }
      );
    }

    // Create order items
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.product.id,
      quantity: item.quantity,
      unit_price: item.product.price,
      total_price: item.product.price * item.quantity
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {

      return NextResponse.json(
        { error: 'Failed to create order items', details: itemsError },
        { status: 500 }
      );
    }

    // Update product stock quantities
    for (const item of items) {
      const { error: stockError } = await supabase
        .from('products')
        .update({ 
          stock_quantity: item.product.stock_quantity - item.quantity,
          updated_at: new Date().toISOString()
        })
        .eq('id', item.product.id);

      if (stockError) {
        // Log stock update error but don't fail the order
      }
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      message: 'Order created successfully'
    });

  } catch {

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
