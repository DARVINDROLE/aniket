import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createAdminClient();
    
    // Create orders table
    const { error: ordersError } = await supabase.rpc('exec_sql', {
      sql_query: `
        CREATE TABLE IF NOT EXISTS orders (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
          user_email TEXT,
          user_name TEXT NOT NULL,
          total DOUBLE PRECISION NOT NULL,
          status TEXT DEFAULT 'pending',
          payment_method TEXT,
          payment_status TEXT DEFAULT 'pending',
          shipping_address TEXT,
          tracking_id TEXT,
          delivery_partner TEXT,
          estimated_delivery TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `
    });
    
    if (ordersError) {
      console.log('Orders table creation attempt 1:', ordersError.message);
    }
    
    // Create order_items table
    const { error: itemsError } = await supabase.rpc('exec_sql', {
      sql_query: `
        CREATE TABLE IF NOT EXISTS order_items (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
          product_id INTEGER,
          product_name TEXT NOT NULL,
          product_price DOUBLE PRECISION NOT NULL,
          product_image TEXT,
          quantity INTEGER DEFAULT 1,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `
    });
    
    if (itemsError) {
      console.log('Order_items table creation attempt 1:', itemsError.message);
    }
    
    // Check if tables exist
    const { data: ordersCheck, error: ordersCheckError } = await supabase
      .from('orders')
      .select('id')
      .limit(1);
    
    const { data: itemsCheck, error: itemsCheckError } = await supabase
      .from('order_items')
      .select('id')
      .limit(1);
    
    const ordersTableExists = !ordersCheckError;
    const itemsTableExists = !itemsCheckError;
    
    return NextResponse.json({ 
      success: true,
      ordersTableExists,
      itemsTableExists,
      message: ordersTableExists && itemsTableExists 
        ? 'Tables are ready' 
        : 'Some tables may need manual creation'
    });
  } catch (error: unknown) {
    console.error('Error in setup-orders API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
