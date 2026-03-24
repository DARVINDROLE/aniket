-- =====================================================
-- PRODUCTION-GRADE RLS POLICIES FOR ECOMMERCE
-- =====================================================
-- Run these in Supabase SQL Editor
-- These policies secure your ecommerce data

-- =====================================================
-- PROFILES TABLE POLICIES
-- =====================================================

-- Allow users to read their own profile
CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
USING (auth.uid() = id);

-- Allow admins to read all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'owner')
  )
);

-- Allow admins to update all profiles
CREATE POLICY "Admins can update all profiles"
ON public.profiles
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'owner')
  )
);

-- Allow service role to do anything (bypass RLS for admin operations)
-- NOTE: Only use service role in server-side code, never expose to client

-- =====================================================
-- CART ITEMS POLICIES
-- =====================================================

-- Users can view their own cart items
CREATE POLICY "Users can view own cart"
ON public.cart_items
FOR SELECT
USING (auth.uid() = user_id);

-- Users can add to their own cart
CREATE POLICY "Users can add to own cart"
ON public.cart_items
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own cart items
CREATE POLICY "Users can update own cart"
ON public.cart_items
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own cart items
CREATE POLICY "Users can delete own cart"
ON public.cart_items
FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- WISHLIST ITEMS POLICIES
-- =====================================================

-- Users can view their own wishlist
CREATE POLICY "Users can view own wishlist"
ON public.wishlist_items
FOR SELECT
USING (auth.uid() = user_id);

-- Users can add to their own wishlist
CREATE POLICY "Users can add to own wishlist"
ON public.wishlist_items
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete from their own wishlist
CREATE POLICY "Users can delete from own wishlist"
ON public.wishlist_items
FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- ORDERS POLICIES
-- =====================================================

-- Users can view their own orders
CREATE POLICY "Users can view own orders"
ON public.orders
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own orders
CREATE POLICY "Users can create own orders"
ON public.orders
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users cannot update their own orders (status is managed by admins)
-- But they can view the status

-- Admins can view all orders
CREATE POLICY "Admins can view all orders"
ON public.orders
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'owner')
  )
);

-- Admins can update order status
CREATE POLICY "Admins can update order status"
ON public.orders
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'owner')
  )
);

-- =====================================================
-- ORDER ITEMS POLICIES
-- =====================================================

-- Users can view their own order items
CREATE POLICY "Users can view own order items"
ON public.order_items
FOR SELECT
USING (
  auth.uid() IN (
    SELECT user_id FROM public.orders
    WHERE id = order_items.order_id
  )
);

-- System can insert order items (via triggers or admin)
CREATE POLICY "System can insert order items"
ON public.order_items
FOR INSERT
WITH CHECK (true);

-- =====================================================
-- REVIEWS POLICIES
-- =====================================================

-- Anyone can read reviews
CREATE POLICY "Anyone can read reviews"
ON public.reviews
FOR SELECT
USING (true);

-- Authenticated users can create reviews
CREATE POLICY "Users can create reviews"
ON public.reviews
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "Users can update own reviews"
ON public.reviews
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own reviews
CREATE POLICY "Users can delete own reviews"
ON public.reviews
FOR DELETE
USING (auth.uid() = user_id);

-- Admins can delete any reviews
CREATE POLICY "Admins can delete any reviews"
ON public.reviews
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'owner')
  )
);

-- =====================================================
-- PREMIUM MEMBERSHIPS POLICIES
-- =====================================================

-- Users can view their own premium membership
CREATE POLICY "Users can view own premium membership"
ON public.premium_memberships
FOR SELECT
USING (auth.uid() = user_id);

-- Admins can manage all memberships
CREATE POLICY "Admins can manage memberships"
ON public.premium_memberships
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'owner')
  )
);

-- =====================================================
-- CHATS & MESSAGES POLICIES (for premium chat)
-- =====================================================

-- Users can view their own chats
CREATE POLICY "Users can view own chats"
ON public.chats
FOR SELECT
USING (
  user_id_1 = auth.uid() OR 
  user_id_2 = auth.uid()
);

-- Users can create chats
CREATE POLICY "Users can create chats"
ON public.chats
FOR INSERT
WITH CHECK (
  user_id_1 = auth.uid() OR 
  user_id_2 = auth.uid()
);

-- Users can view their own messages
CREATE POLICY "Users can view own messages"
ON public.messages
FOR SELECT
USING (
  auth.uid() IN (
    SELECT user_id_1 FROM public.chats
    WHERE id = messages.chat_id
    UNION
    SELECT user_id_2 FROM public.chats
    WHERE id = messages.chat_id
  )
);

-- Users can send messages
CREATE POLICY "Users can send messages"
ON public.messages
FOR INSERT
WITH CHECK (
  auth.uid() IN (
    SELECT user_id_1 FROM public.chats
    WHERE id = messages.chat_id
    UNION
    SELECT user_id_2 FROM public.chats
    WHERE id = messages.chat_id
  )
);

-- =====================================================
-- VIDEO CALLS POLICIES
-- =====================================================

-- Premium users can create video calls
CREATE POLICY "Premium users can create video calls"
ON public.video_calls
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.premium_memberships
    WHERE user_id = auth.uid()
    AND is_active = true
  )
  OR
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'owner')
  )
);
