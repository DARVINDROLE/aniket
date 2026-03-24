'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { supabase, CartItem } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';
import ConfirmModal from '../components/ConfirmModal';
import { showToast } from '../components/Toast';

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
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
      fetchCartItems();
    }
  }, [user]);

  const fetchCartItems = async () => {
    setLoading(true);
    try {
      if (!user?.id) return;
      const { data, error } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCartItems(data || []);
    } catch (error) {
      console.error('Error fetching cart items:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    // Optimistic update - update UI immediately
    setCartItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    ));
    
    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', itemId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating quantity:', error);
      // Revert on error
      fetchCartItems();
    }
  };

  const removeItem = async () => {
    if (!confirmModal.itemId) return;
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', confirmModal.itemId);

      if (error) throw error;
      showToast('Item removed from cart', 'success');
      fetchCartItems();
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

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = parseFloat(item.product_price.replace(/[^0-9.-]+/g, ''));
      return total + (price * item.quantity);
    }, 0);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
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
          <p className="text-xl mb-4" style={{ color: '#723c1a' }}>Please sign in to view your cart</p>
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
        message="Are you sure you want to remove this item from your cart?"
        confirmText="Remove"
        onConfirm={removeItem}
        onCancel={() => setConfirmModal({ isOpen: false, itemId: null })}
        type="danger"
      />
      
      <div className="max-w-6xl mx-auto px-2 sm:px-4 py-6 sm:py-12">
        <h1 className="text-2xl sm:text-4xl font-bold mb-4 sm:mb-8" style={{ color: '#723c1a' }}>
          Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-20 h-20 mx-auto mb-4" style={{ color: '#723c1a', opacity: 0.5 }} />
            <p className="text-xl mb-4" style={{ color: '#723c1a' }}>Your cart is empty</p>
            <button
              onClick={() => router.push('/Allcollection')}
              className="px-8 py-3 rounded-full font-semibold text-white transition-all hover:scale-105"
              style={{ backgroundColor: '#723c1a' }}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3 sm:space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-md flex flex-col sm:flex-row gap-2 sm:gap-4"
                  style={{ border: '1px solid rgba(114, 60, 26, 0.1)' }}
                >
                  {/* Product Image */}
                  <div className="relative w-full sm:w-24 h-32 sm:h-32 rounded-lg sm:rounded-xl overflow-hidden flex-shrink-0">
                    <Image
                      src={item.product_image}
                      alt={item.product_name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-sm sm:text-lg" style={{ color: '#723c1a' }}>
                        {item.product_name}
                      </h3>
                      <p className="text-xs sm:text-sm" style={{ color: '#723c1a', opacity: 0.7 }}>
                        {item.product_price}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2 sm:mt-0">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 sm:gap-3">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={updating}
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all hover:scale-105"
                          style={{ backgroundColor: '#f6f3e5', color: '#723c1a' }}
                        >
                          <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>
                        <span className="font-semibold w-6 sm:w-8 text-center text-sm" style={{ color: '#723c1a' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={updating}
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all hover:scale-105"
                          style={{ backgroundColor: '#f6f3e5', color: '#723c1a' }}
                        >
                          <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemoveClick(item.id)}
                        className="p-1.5 sm:p-2 rounded-full hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                      </button>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="flex-shrink-0 text-right sm:hidden">
                    <p className="font-bold text-sm" style={{ color: '#723c1a' }}>
                      {formatPrice(parseFloat(item.product_price.replace(/[^0-9.-]+/g, '')) * item.quantity)}
                    </p>
                  </div>
                  <div className="hidden sm:flex flex-shrink-0 text-right">
                    <p className="font-bold text-lg" style={{ color: '#723c1a' }}>
                      {formatPrice(parseFloat(item.product_price.replace(/[^0-9.-]+/g, '')) * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1 order-first lg:order-last">
              <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg lg:sticky lg:top-24" style={{ border: '1px solid rgba(114, 60, 26, 0.1)' }}>
                <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4" style={{ color: '#723c1a' }}>
                  Order Summary
                </h2>
                
                <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                  <div className="flex justify-between text-sm sm:text-base">
                    <span style={{ color: '#723c1a', opacity: 0.8 }}>Subtotal</span>
                    <span className="font-semibold" style={{ color: '#723c1a' }}>{formatPrice(calculateTotal())}</span>
                  </div>
                  <div className="flex justify-between text-sm sm:text-base">
                    <span style={{ color: '#723c1a', opacity: 0.8 }}>Shipping</span>
                    <span className="font-semibold" style={{ color: '#723c1a' }}>Free</span>
                  </div>
                  <div className="border-t pt-2 sm:pt-3 flex justify-between">
                    <span className="font-bold text-sm sm:text-base" style={{ color: '#723c1a' }}>Total</span>
                    <span className="font-bold text-lg sm:text-xl" style={{ color: '#723c1a' }}>{formatPrice(calculateTotal())}</span>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/checkout')}
                  className="w-full flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-4 rounded-full font-semibold text-white transition-all hover:scale-105 text-sm sm:text-base"
                  style={{ backgroundColor: '#723c1a' }}
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                <button
                  onClick={() => router.push('/Allcollection')}
                  className="w-full mt-2 sm:mt-3 flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-full font-semibold transition-all border-2 text-sm sm:text-base"
                  style={{ borderColor: '#723c1a', color: '#723c1a' }}
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
