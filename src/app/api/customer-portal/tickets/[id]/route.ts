import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET: Fetch single ticket with full details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ticketId } = await params;
    
    if (!ticketId) {
      return NextResponse.json(
        { error: 'Ticket ID is required' },
        { status: 400 }
      );
    }

    const { data: ticket, error } = await supabase
      .from('service_tickets')
      .select(`
        *,
        solar_systems (
          id,
          system_type,
          capacity_kw,
          status
        ),
        customers (
          first_name,
          last_name,
          email,
          phone
        )
      `)
      .eq('id', ticketId)
      .single();

    if (error) {
      // console.error('Error fetching ticket:', error);
      return NextResponse.json(
        { error: 'Failed to fetch ticket' },
        { status: 500 }
      );
    }

    if (!ticket) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ticket });
  } catch {
    // console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT: Update ticket details
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ticketId } = await params;
    const body = await request.json();
    const { title, description, priority, ticketType, solarSystemId, customerNotes } = body;

    if (!ticketId) {
      return NextResponse.json(
        { error: 'Ticket ID is required' },
        { status: 400 }
      );
    }

    // Update ticket
    const { data: ticket, error } = await supabase
      .from('service_tickets')
      .update({
        title: title || undefined,
        description: description || undefined,
        priority: priority || undefined,
        ticket_type: ticketType || undefined,
        solar_system_id: solarSystemId || undefined,
        customer_notes: customerNotes || undefined,
        updated_at: new Date().toISOString()
      })
      .eq('id', ticketId)
      .select()
      .single();

    if (error) {
      // console.error('Error updating ticket:', error);
      return NextResponse.json(
        { error: 'Failed to update ticket' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      ticket,
      message: 'Ticket updated successfully' 
    });
  } catch {
    // console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH: Update ticket status or add customer comment
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ticketId } = await params;
    const body = await request.json();
    const { status, customerComment } = body;

    if (!ticketId) {
      return NextResponse.json(
        { error: 'Ticket ID is required' },
        { status: 400 }
      );
    }

    const updateData: any = {
      updated_at: new Date().toISOString()
    };

    if (status) {
      updateData.status = status;
    }

    if (customerComment) {
      // Append new comment to existing notes
      const { data: currentTicket } = await supabase
        .from('service_tickets')
        .select('customer_notes')
        .eq('id', ticketId)
        .single();

      const existingNotes = currentTicket?.customer_notes || '';
      const timestamp = new Date().toLocaleString();
      const newComment = `[${timestamp}] ${customerComment}`;
      
      updateData.customer_notes = existingNotes 
        ? `${existingNotes}\n\n${newComment}`
        : newComment;
    }

    // Update ticket
    const { data: ticket, error } = await supabase
      .from('service_tickets')
      .update(updateData)
      .eq('id', ticketId)
      .select()
      .single();

    if (error) {
      // console.error('Error updating ticket:', error);
      return NextResponse.json(
        { error: 'Failed to update ticket' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      ticket,
      message: 'Ticket updated successfully' 
    });
  } catch {
    // console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
