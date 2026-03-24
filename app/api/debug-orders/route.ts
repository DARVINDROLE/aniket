import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createAdminClient();
    
    // Get all orders (using admin client to bypass RLS)
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);
    
    if (ordersError) {
      return NextResponse.json({ 
        error: 'Error fetching orders',
        details: ordersError.message,
        code: ordersError.code
      }, { status: 500 });
    }
    
    // Get order count
    const { count, error: countError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });
    
    return NextResponse.json({ 
      success: true,
      orders: orders || [],
      totalCount: count || 0
    });
  } catch (error: unknown) {
    console.error('Debug orders error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function POST() {
  try {
    const supabase = await createAdminClient();
    
    // Create a test order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: '00000000-0000-0000-0000-000000000001', // Test user ID
        user_email: 'test@example.com',
        user_name: 'Test User',
        total: 1000,
        status: 'pending',
        shipping_address: 'Test Address',
        payment_method: 'card',
        payment_status: 'pending',
      })
      .select()
      .single();
    
    if (orderError) {
      return NextResponse.json({ 
        error: 'Error creating test order',
        details: orderError.message,
        code: orderError.code,
        hint: orderError.hint
      }, { status: 500 });
    }
    
    // Add a test order item
    const { error: itemError } = await supabase
      .from('order_items')
      .insert({
        order_id: order.id,
        product_id: 1,
        product_name: 'Test Product',
        product_price: 1000,
        product_image: '/test.jpg',
        quantity: 1,
      });
    
    if (itemError) {
      return NextResponse.json({ 
        success: true,
        order: order,
        itemError: itemError.message
      });
    }
    
    return NextResponse.json({ 
      success: true,
      order: order,
      message: 'Test order created successfully'
    });
  } catch (error: unknown) {
    console.error('Debug orders error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
