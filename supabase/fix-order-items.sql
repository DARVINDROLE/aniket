-- Disable RLS on order_items to allow users to view their order items
ALTER TABLE public.order_items DISABLE ROW LEVEL SECURITY;

-- Also verify orders table
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
