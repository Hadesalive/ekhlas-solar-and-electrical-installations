import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET: Fetch customer tickets
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get('customerId');
    
    if (!customerId) {
      return NextResponse.json(
        { error: 'Customer ID is required' },
        { status: 400 }
      );
    }

    const { data: tickets, error } = await supabase
      .from('service_tickets')
      .select(`
        *,
        solar_systems (
          system_type,
          capacity_kw
        )
      `)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (error) {
      // console.error('Error fetching tickets:', error);
      return NextResponse.json(
        { error: 'Failed to fetch tickets' },
        { status: 500 }
      );
    }

    return NextResponse.json({ tickets: tickets || [] });
  } catch {
    // console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST: Create new ticket
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      customerId, 
      title, 
      description, 
      priority, 
      ticketType, 
      solarSystemId,
      customerNotes 
    } = body;

    // Validate required fields
    if (!customerId || !title || !description || !priority || !ticketType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate priority value (must match database enum)
    const validPriorities = ['low', 'medium', 'high', 'critical', 'emergency'];
    if (!validPriorities.includes(priority)) {
      return NextResponse.json(
        { error: 'Invalid priority value' },
        { status: 400 }
      );
    }

    // Validate ticket type value (must match database enum)
    const validTicketTypes = ['maintenance', 'repair', 'emergency', 'upgrade', 'consultation'];
    if (!validTicketTypes.includes(ticketType)) {
      return NextResponse.json(
        { error: 'Invalid ticket type value' },
        { status: 400 }
      );
    }

    // Generate ticket number (must be <= 20 characters)
    const timestamp = Date.now().toString().slice(-8); // Last 8 digits
    const random = Math.random().toString(36).substr(2, 4).toUpperCase(); // 4 chars
    const ticketNumber = `TKT-${timestamp}-${random}`; // Format: TKT-12345678-ABCD (19 chars)



    // Create ticket
    const { data: ticket, error } = await supabase
      .from('service_tickets')
      .insert({
        ticket_number: ticketNumber,
        customer_id: customerId,
        solar_system_id: solarSystemId || null,
        ticket_type: ticketType,
        priority: priority,
        status: 'open',
        title: title,
        description: description,
        customer_notes: customerNotes || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      // console.error('Error creating ticket:', error);
      return NextResponse.json(
        { error: 'Failed to create ticket' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      ticket,
      message: 'Ticket created successfully' 
    });
  } catch {
    // console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
