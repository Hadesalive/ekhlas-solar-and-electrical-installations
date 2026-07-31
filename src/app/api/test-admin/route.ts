import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Check if service role key is available
    const hasServiceRoleKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY;
    const hasSupabaseUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
    
    return NextResponse.json({
      success: true,
      environment: {
        hasServiceRoleKey,
        hasSupabaseUrl,
        serviceRoleKeyLength: process.env.SUPABASE_SERVICE_ROLE_KEY?.length || 0,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL
      },
      message: 'Admin API test endpoint is working'
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Test endpoint failed', details: error },
      { status: 500 }
    );
  }
}
