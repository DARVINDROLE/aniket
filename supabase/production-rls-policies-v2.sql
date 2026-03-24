-- =====================================================
-- PRODUCTION RLS POLICIES - ALTERNATIVE VERSION
-- =====================================================
-- Use this if policies already exist
-- This file adds missing policies without duplicates

-- =====================================================
-- CART ITEMS POLICIES (if not exist)
-- =====================================================

-- Create cart policies if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own cart' AND tablename = 'cart_items'
  ) THEN
    CREATE POLICY "Users can view own cart"
    ON public.cart_items
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can add to own cart' AND tablename = 'cart_items'
  ) THEN
    CREATE POLICY "Users can add to own cart"
    ON public.cart_items
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can update own cart' AND tablename = 'cart_items'
  ) THEN
    CREATE POLICY "Users can update own cart"
    ON public.cart_items
    FOR UPDATE
    USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete own cart' AND tablename = 'cart_items'
  ) THEN
    CREATE POLICY "Users can delete own cart"
    ON public.cart_items
    FOR DELETE
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- =====================================================
-- WISHLIST ITEMS POLICIES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own wishlist' AND tablename = 'wishlist_items'
  ) THEN
    CREATE POLICY "Users can view own wishlist"
    ON public.wishlist_items
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can add to own wishlist' AND tablename = 'wishlist_items'
  ) THEN
    CREATE POLICY "Users can add to own wishlist"
    ON public.wishlist_items
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete from own wishlist' AND tablename = 'wishlist_items'
  ) THEN
    CREATE POLICY "Users can delete from own wishlist"
    ON public.wishlist_items
    FOR DELETE
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- =====================================================
-- ORDERS POLICIES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own orders' AND tablename = 'orders'
  ) THEN
    CREATE POLICY "Users can view own orders"
    ON public.orders
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can create own orders' AND tablename = 'orders'
  ) THEN
    CREATE POLICY "Users can create own orders"
    ON public.orders
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admins can view all orders' AND tablename = 'orders'
  ) THEN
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
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admins can update order status' AND tablename = 'orders'
  ) THEN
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
  END IF;
END $$;

-- =====================================================
-- ORDER ITEMS POLICIES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own order items' AND tablename = 'order_items'
  ) THEN
    CREATE POLICY "Users can view own order items"
    ON public.order_items
    FOR SELECT
    USING (
      auth.uid() IN (
        SELECT user_id FROM public.orders
        WHERE id = order_items.order_id
      )
    );
  END IF;
END $$;

-- =====================================================
-- REVIEWS POLICIES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can read reviews' AND tablename = 'reviews'
  ) THEN
    CREATE POLICY "Anyone can read reviews"
    ON public.reviews
    FOR SELECT
    USING (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can create reviews' AND tablename = 'reviews'
  ) THEN
    CREATE POLICY "Users can create reviews"
    ON public.reviews
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- =====================================================
-- PREMIUM MEMBERSHIPS POLICIES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own premium membership' AND tablename = 'premium_memberships'
  ) THEN
    CREATE POLICY "Users can view own premium membership"
    ON public.premium_memberships
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage memberships' AND tablename = 'premium_memberships'
  ) THEN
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
  END IF;
END $$;

-- =====================================================
-- CHATS & MESSAGES POLICIES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own chats' AND tablename = 'chats'
  ) THEN
    CREATE POLICY "Users can view own chats"
    ON public.chats
    FOR SELECT
    USING (
      user_id_1 = auth.uid() OR 
      user_id_2 = auth.uid()
    );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own messages' AND tablename = 'messages'
  ) THEN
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
  END IF;
END $$;

-- =====================================================
-- VIDEO CALLS POLICIES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Premium users can create video calls' AND tablename = 'video_calls'
  ) THEN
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
  END IF;
END $$;
