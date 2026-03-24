'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import { Trash2, Heart, ShoppingCart, ArrowRight } from 'lucide-react';
import { supabase, WishlistItem } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';
import { showToast } from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    itemId: string | null;
  }>({ isOpen: false, itemId: null });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/signin');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchWishlistItems();
    }
  }, [user]);

  const fetchWishlistItems = async () => {
    setLoading(true);
    try {
      if (!user?.id) return;
      const { data, error } = await supabase
        .from('wishlist_items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWishlistItems(data || []);
    } catch (error) {
      console.error('Error fetching wishlist items:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async () => {
    if (!confirmModal.itemId) return;
    try {
      const { error } = await supabase
        .from('wishlist_items')
        .delete()
        .eq('id', confirmModal.itemId);

      if (error) throw error;
      showToast('Item removed from wishlist', 'success');
      fetchWishlistItems();
    } catch (error) {
      console.error('Error removing item:', error);
      showToast('Failed to remove item', 'error');
    } finally {
      setConfirmModal({ isOpen: false, itemId: null });
    }
  };

  const handleRemoveClick = (itemId: string) => {
    setConfirmModal({ isOpen: true, itemId });
  };

  const moveToCart = async (item: WishlistItem) => {
    if (!user) return;
    
    try {
      // Check if already in cart
      const { data: existingItem } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', item.product_id)
        .single();

      if (existingItem) {
        // Update quantity
        await supabase
          .from('cart_items')
          .update({ quantity: existingItem.quantity + 1 })
          .eq('id', existingItem.id);
      } else {
        // Add to cart
        await supabase.from('cart_items').insert({
          user_id: user.id,
          product_id: item.product_id,
          product_name: item.product_name,
          product_price: item.product_price,
          product_image: item.product_image,
          quantity: 1,
        });
      }

      // Remove from wishlist
      await supabase
        .from('wishlist_items')
        .delete()
        .eq('id', item.id);

      showToast('Item moved to cart!', 'success');
      fetchWishlistItems();
    } catch (error) {
      console.error('Error moving to cart:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen pt-[70px] flex items-center justify-center" style={{ backgroundColor: '#f6f3e5' }}>
        <div className="animate-spin w-8 h-8 border-4 border-[#723c1a] border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-[70px] flex items-center justify-center" style={{ backgroundColor: '#f6f3e5' }}>
        <div className="text-center">
          <p className="text-xl mb-4" style={{ color: '#723c1a' }}>Please sign in to view your wishlist</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-[70px]" style={{ backgroundColor: '#f6f3e5' }}>
      <Navbar />
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title="Remove Item"
        message="Are you sure you want to remove this item from your wishlist?"
        confirmText="Remove"
        onConfirm={removeItem}
        onCancel={() => setConfirmModal({ isOpen: false, itemId: null })}
        type="danger"
      />
      
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8" style={{ color: '#723c1a' }}>
          My Wishlist
        </h1>

        {wishlistItems.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-20 h-20 mx-auto mb-4" style={{ color: '#723c1a', opacity: 0.5 }} />
            <p className="text-xl mb-4" style={{ color: '#723c1a' }}>Your wishlist is empty</p>
            <button
              onClick={() => router.push('/Allcollection')}
              className="px-8 py-3 rounded-full font-semibold text-white transition-all hover:scale-105"
              style={{ backgroundColor: '#723c1a' }}
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {wishlistItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all group"
                style={{ border: '1px solid rgba(114, 60, 26, 0.1)' }}
              >
                {/* Product Image */}
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={item.product_image}
                    alt={item.product_name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemoveClick(item.id)}
                    className="absolute top-3 right-3 p-2 bg-white/90 rounded-full hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-1 truncate" style={{ color: '#723c1a' }}>
                    {item.product_name}
                  </h3>
                  <p className="font-bold text-lg mb-4" style={{ color: '#723c1a' }}>
                    {item.product_price}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => moveToCart(item)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-full font-semibold text-white transition-all hover:scale-105 text-sm"
                      style={{ backgroundColor: '#723c1a' }}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </button>
                    <button
                      onClick={() => router.push(`/product?id=${item.product_id}`)}
                      className="flex items-center justify-center px-4 py-2 rounded-full font-semibold transition-all border-2 hover:scale-105 text-sm"
                      style={{ borderColor: '#723c1a', color: '#723c1a' }}
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {wishlistItems.length > 0 && (
          <div className="mt-8 text-center">
            <button
              onClick={() => router.push('/Allcollection')}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full font-semibold transition-all border-2 hover:scale-105"
              style={{ borderColor: '#723c1a', color: '#723c1a' }}
            >
              Continue Shopping
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
