-- RLS Policies for Orders and Order Items Tables
-- Run this in Supabase Dashboard > SQL Editor

-- Enable RLS on orders table
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Enable RLS on order_items table  
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Orders: Users can view their own orders
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
CREATE POLICY "Users can view own orders" ON orders 
FOR SELECT USING (auth.uid() = user_id);

-- Orders: Users can insert their own orders
DROP POLICY IF EXISTS "Users can create own orders" ON orders;
CREATE POLICY "Users can create own orders" ON orders 
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Orders: Users can update their own orders
DROP POLICY IF EXISTS "Users can update own orders" ON orders;
CREATE POLICY "Users can update own orders" ON orders 
FOR UPDATE USING (auth.uid() = user_id);

-- Orders: Owner can view all orders
DROP POLICY IF EXISTS "Owner can view all orders" ON orders;
CREATE POLICY "Owner can view all orders" ON orders 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'owner')
);

-- Orders: Owner can update all orders
DROP POLICY IF EXISTS "Owner can update all orders" ON orders;
CREATE POLICY "Owner can update all orders" ON orders 
FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'owner')
);

-- Order Items: Users can view their own order items
DROP POLICY IF EXISTS "Users can view own order items" ON order_items;
CREATE POLICY "Users can view own order items" ON order_items 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid())
);

-- Order Items: Owner can view all order items
DROP POLICY IF EXISTS "Owner can view all order items" ON order_items;
CREATE POLICY "Owner can view all order items" ON order_items 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'owner')
  OR
  EXISTS (SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid())
);

-- Grant permissions
GRANT ALL ON orders TO anon, authenticated;
GRANT ALL ON order_items TO anon, authenticated;

SELECT 'RLS policies created successfully!' as result;
