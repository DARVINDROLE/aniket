/**
 * Supabase Browser Client
 * 
 * This is the main entry point for Supabase client for CLIENT-SIDE usage.
 * For SSR, import directly from lib/supabase/server.ts
 * 
 * DO NOT import server functions from this file!
 */

// Re-export from client for consistency
export { supabase, getClient } from '@/lib/supabase/client'
export type { Database } from '@/lib/supabase/client'

// Legacy types for backwards compatibility
export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  image_url: string;
  category: string;
  description: string;
}

export interface ProductData {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  images: string[];
  category: string;
  subcategory?: string;
  in_stock: boolean;
  stock_quantity: number;
  created_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image: string;
  quantity: number;
  created_at?: string;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image: string;
  created_at?: string;
}

export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: string;
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  user_name?: string;
  image_url?: string;
}
