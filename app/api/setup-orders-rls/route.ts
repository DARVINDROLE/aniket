import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createAdminClient();
    
    // Enable RLS on orders table
    await supabase.rpc('exec_sql', {
      sql_query: `ALTER TABLE orders ENABLE ROW LEVEL SECURITY;`
    });
    
    // Enable RLS on order_items table
    await supabase.rpc('exec_sql', {
      sql_query: `ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;`
    });
    
    // Create policies for orders table
    // Users can view their own orders
    await supabase.rpc('exec_sql', {
      sql_query: `DROP POLICY IF EXISTS "Users can view own orders" ON orders;`
    });
    await supabase.rpc('exec_sql', {
      sql_query: `CREATE POLICY "Users can view own orders" ON orders FOR SELECT USING (auth.uid() = user_id);`
    });
    
    // Users can insert their own orders
    await supabase.rpc('exec_sql', {
      sql_query: `DROP POLICY IF EXISTS "Users can create own orders" ON orders;`
    });
    await supabase.rpc('exec_sql', {
      sql_query: `CREATE POLICY "Users can create own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);`
    });
    
    // Users can update their own orders
    await supabase.rpc('exec_sql', {
      sql_query: `DROP POLICY IF EXISTS "Users can update own orders" ON orders;`
    });
    await supabase.rpc('exec_sql', {
      sql_query: `CREATE POLICY "Users can update own orders" ON orders FOR UPDATE USING (auth.uid() = user_id);`
    });
    
    // Owner can view all orders
    await supabase.rpc('exec_sql', {
      sql_query: `DROP POLICY IF EXISTS "Owner can view all orders" ON orders;`
    });
    await supabase.rpc('exec_sql', {
      sql_query: `CREATE POLICY "Owner can view all orders" ON orders FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'owner')
      );`
    });
    
    // Owner can update all orders
    await supabase.rpc('exec_sql', {
      sql_query: `DROP POLICY IF EXISTS "Owner can update all orders" ON orders;`
    });
    await supabase.rpc('exec_sql', {
      sql_query: `CREATE POLICY "Owner can update all orders" ON orders FOR UPDATE USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'owner')
      );`
    });
    
    // Create policies for order_items table
    // Users can view their own order items
    await supabase.rpc('exec_sql', {
      sql_query: `DROP POLICY IF EXISTS "Users can view own order items" ON order_items;`
    });
    await supabase.rpc('exec_sql', {
      sql_query: `CREATE POLICY "Users can view own order items" ON order_items FOR SELECT USING (
        EXISTS (SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid())
      );`
    });
    
    // Owner can view all order items
    await supabase.rpc('exec_sql', {
      sql_query: `DROP POLICY IF EXISTS "Owner can view all order items" ON order_items;`
    });
    await supabase.rpc('exec_sql', {
      sql_query: `CREATE POLICY "Owner can view all order items" ON order_items FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'owner')
        OR
        EXISTS (SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid())
      );`
    });
    
    return NextResponse.json({ 
      success: true,
      message: 'RLS policies created successfully'
    });
  } catch (error: unknown) {
    console.error('Error setting up RLS:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
