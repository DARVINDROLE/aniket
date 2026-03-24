'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import { Lock, CreditCard, Truck, Shield, ChevronLeft, Check, Loader2 } from 'lucide-react';
import { supabase, CartItem } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';
import { showToast } from '../components/Toast';

type Step = 'shipping' | 'payment' | 'review';

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<Step>('shipping');
  const [processing, setProcessing] = useState(false);

  // Form states
  const [shippingInfo, setShippingInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [sameAsBilling, setSameAsBilling] = useState(true);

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
    if (!user?.id) return;
    setLoading(true);
    try {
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

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = parseFloat(item.product_price.replace(/[^0-9.-]+/g, ''));
      return total + (price * item.quantity);
    }, 0);
  };

  const shippingCost = calculateSubtotal() > 5000 ? 0 : 250;
  const tax = calculateSubtotal() * 0.18; // 18% GST
  const total = calculateSubtotal() + shippingCost + tax;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep('payment');
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep('review');
  };

  const handlePlaceOrder = async () => {
    if (!user?.id) {
      showToast('Please sign in to place an order', 'error');
      return;
    }
    
    if (cartItems.length === 0) {
      showToast('Your cart is empty', 'error');
      router.push('/cart');
      return;
    }
    
    setProcessing(true);
    try {
      console.log('Placing order for user:', user.id);
      console.log('Cart items:', cartItems.length);
      console.log('Total:', total);
      
      const shippingAddress = `${shippingInfo.firstName} ${shippingInfo.lastName}, ${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.state} - ${shippingInfo.zipCode}, ${shippingInfo.country}`;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          user_email: user.email,
          user_name: `${shippingInfo.firstName} ${shippingInfo.lastName}`,
          total: total,
          status: 'pending',
          shipping_address: shippingAddress,
          payment_method: paymentMethod,
          payment_status: 'pending',
        })
        .select()
        .single();

      if (orderError) {
        console.error('Order error:', orderError);
        console.error('Order error details:', JSON.stringify(orderError));
        showToast('Order error: ' + orderError.message, 'error');
        setProcessing(false);
        return;
      }
      
      console.log('Order created successfully:', order.id);
      
      // Create order items
      for (const item of cartItems) {
        // Convert price string to number (remove currency symbols and commas)
        const priceNumber = parseFloat(item.product_price.replace(/[^0-9.-]+/g, ''));
        
        const { error: itemError } = await supabase.from('order_items').insert({
          order_id: order.id,
          product_id: item.product_id,
          product_name: item.product_name,
          product_price: priceNumber,
          product_image: item.product_image,
          quantity: item.quantity,
        });
        if (itemError) {
          console.error('Order item error:', itemError);
        } else {
          console.log('Order item created successfully:', item.product_name);
        }
      }
        
        // Clear cart
        for (const item of cartItems) {
          await supabase.from('cart_items').delete().eq('id', item.id);
        }

        // Send order confirmation email
        try {
          const orderItems = cartItems.map(item => ({
            name: item.product_name,
            quantity: item.quantity,
            price: parseFloat(item.product_price.replace(/[^0-9.-]+/g, '')),
          }));

          await fetch('/api/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: shippingInfo.email || user.email,
              subject: `Order Confirmed #${order.id.slice(0, 8)} - Tipash Luxuries`,
              text: `Thank you for your order! Your order ID is ${order.id}. We will notify you when it ships.`,
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <h2 style="color: #723c1a;">Order Confirmed - Tipash Luxuries</h2>
                  <p>Thank you for your order!</p>
                  <p><strong>Order ID:</strong> ${order.id}</p>
                  <p><strong>Shipping Address:</strong> ${shippingAddress}</p>
                  <p><strong>Total:</strong> ₹${total.toLocaleString('en-IN')}</p>
                  <p>We'll notify you when your order is shipped.</p>
                </div>
              `,
            }),
          });
        } catch (emailError) {
          console.error('Email sending failed:', emailError);
        }
       
        showToast('Order placed successfully!', 'success');
        router.push('/profile?tab=orders');
    } catch (error) {
      console.error('Error placing order:', error);
      showToast('Failed to place order. Please try again.', 'error');
    } finally {
      setProcessing(false);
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
    return null;
  }

  return (
    <div className="min-h-screen pt-[70px]" style={{ backgroundColor: '#f6f3e5' }}>
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back to Cart */}
        <button
          onClick={() => router.push('/cart')}
          className="flex items-center gap-2 mb-6 transition-colors"
          style={{ color: '#723c1a' }}
        >
          <ChevronLeft className="w-5 h-5" />
          Back to Cart
        </button>

        <h1 className="text-4xl font-bold mb-8" style={{ color: '#723c1a' }}>
          Checkout
        </h1>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-12">
          {['shipping', 'payment', 'review'].map((step, index) => (
            <div key={step} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  currentStep === step
                    ? 'text-white'
                    : ['shipping', 'payment', 'review'].indexOf(currentStep) > index
                    ? 'text-white'
                    : 'bg-gray-200'
                }`}
                style={{
                  backgroundColor: ['shipping', 'payment', 'review'].indexOf(currentStep) >= index ? '#723c1a' : '',
                }}
              >
                {['shipping', 'payment', 'review'].indexOf(currentStep) > index ? (
                  <Check className="w-5 h-5" />
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={`ml-2 capitalize hidden sm:inline ${
                  currentStep === step ? 'font-semibold' : ''
                }`}
                style={{ color: '#723c1a' }}
              >
                {step}
              </span>
              {index < 2 && (
                <div
                  className="w-12 sm:w-24 h-0.5 mx-2"
                  style={{
                    backgroundColor: ['shipping', 'payment', 'review'].indexOf(currentStep) > index ? '#723c1a' : '#e5e5e5',
                  }}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Shipping Step */}
            {currentStep === 'shipping' && (
              <form onSubmit={handleShippingSubmit} className="bg-white rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-semibold mb-6" style={{ color: '#723c1a' }}>
                  Shipping Information
                </h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.firstName}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, firstName: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: '#723c1a', '--tw-ring-color': '#723c1a' } as React.CSSProperties}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                      Last Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.lastName}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, lastName: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: '#723c1a' } as React.CSSProperties}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={shippingInfo.email}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: '#723c1a' } as React.CSSProperties}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                      Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={shippingInfo.phone}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: '#723c1a' } as React.CSSProperties}
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                    Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingInfo.address}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                    style={{ borderColor: '#723c1a' } as React.CSSProperties}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.city}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: '#723c1a' } as React.CSSProperties}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.state}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: '#723c1a' } as React.CSSProperties}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.zipCode}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, zipCode: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: '#723c1a' } as React.CSSProperties}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-full font-semibold text-white transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: '#723c1a' }}
                >
                  Continue to Payment
                </button>
              </form>
            )}

            {/* Payment Step */}
            {currentStep === 'payment' && (
              <form onSubmit={handlePaymentSubmit} className="bg-white rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-semibold mb-6" style={{ color: '#723c1a' }}>
                  Payment Method
                </h2>

                <div className="space-y-4 mb-6">
                  <label
                    className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === 'card' ? 'border-[#723c1a]' : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-4"
                    />
                    <CreditCard className="w-6 h-6 mr-3" style={{ color: '#723c1a' }} />
                    <div className="flex-1">
                      <p className="font-semibold" style={{ color: '#723c1a' }}>Credit/Debit Card</p>
                      <p className="text-sm" style={{ color: '#723c1a', opacity: 0.7 }}>Pay securely with your card</p>
                    </div>
                  </label>

                  <label
                    className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === 'upi' ? 'border-[#723c1a]' : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-4"
                    />
                    <div className="w-6 h-6 mr-3 rounded-full bg-[#723c1a] flex items-center justify-center text-white text-xs font-bold">
                      U
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold" style={{ color: '#723c1a' }}>UPI</p>
                      <p className="text-sm" style={{ color: '#723c1a', opacity: 0.7 }}>Pay using UPI ID</p>
                    </div>
                  </label>

                  <label
                    className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === 'cod' ? 'border-[#723c1a]' : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-4"
                    />
                    <Truck className="w-6 h-6 mr-3" style={{ color: '#723c1a' }} />
                    <div className="flex-1">
                      <p className="font-semibold" style={{ color: '#723c1a' }}>Cash on Delivery</p>
                      <p className="text-sm" style={{ color: '#723c1a', opacity: 0.7 }}>Pay when you receive</p>
                    </div>
                  </label>
                </div>

                {paymentMethod === 'card' && (
                  <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-xl">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                        Card Number
                      </label>
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                        style={{ borderColor: '#723c1a' } as React.CSSProperties}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                          style={{ borderColor: '#723c1a' } as React.CSSProperties}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                          CVV
                        </label>
                        <input
                          type="text"
                          placeholder="123"
                          className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2"
                          style={{ borderColor: '#723c1a' } as React.CSSProperties}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="mb-6 rounded-xl overflow-hidden" style={{ backgroundColor: '#f6f3e5' }}>
                    {/* QR Code Section */}
                    <div className="p-6 text-center">
                      <p className="text-sm font-medium mb-4" style={{ color: '#723c1a' }}>
                        Scan QR Code to Pay
                      </p>
                      
                      <div className="relative inline-block">
                        <div className="absolute inset-0 bg-white rounded-2xl" style={{ transform: 'rotate(0deg)' }}></div>
                        <div className="relative bg-white p-4 rounded-2xl shadow-lg">
                          <Image
                            src="/QR.jpeg"
                            alt="UPI QR Code"
                            width={200}
                            height={200}
                            className="w-48 h-48 object-contain"
                            unoptimized
                          />
                        </div>
                        {/* Decorative corners */}
                        <div className="absolute -top-2 -left-2 w-8 h-8 border-2 rounded-tl-lg" style={{ borderColor: '#723c1a' }}></div>
                        <div className="absolute -top-2 -right-2 w-8 h-8 border-2 rounded-tr-lg" style={{ borderColor: '#723c1a' }}></div>
                        <div className="absolute -bottom-2 -left-2 w-8 h-8 border-2 rounded-bl-lg" style={{ borderColor: '#723c1a' }}></div>
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 border-2 rounded-br-lg" style={{ borderColor: '#723c1a' }}></div>
                      </div>
                      
                      <p className="mt-4 text-sm font-medium" style={{ color: '#723c1a' }}>
                        Total Amount: <span className="font-bold text-lg">{formatPrice(total)}</span>
                      </p>
                    </div>
                    
                    {/* UPI ID Section */}
                    <div className="p-4 border-t" style={{ borderColor: '#723c1a', opacity: 0.2 }}>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#723c1a' }}>
                        Or enter UPI ID
                      </label>
                      <input
                        type="text"
                        placeholder="yourname@upi"
                        className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 bg-white"
                        style={{ borderColor: '#723c1a' } as React.CSSProperties}
                      />
                    </div>
                    
                    {/* Instructions */}
                    <div className="p-4 bg-white/50">
                      <p className="text-xs font-medium mb-2" style={{ color: '#723c1a' }}>How to pay:</p>
                      <ol className="text-xs space-y-1" style={{ color: '#723c1a', opacity: 0.7 }}>
                        <li>1. Open your UPI app (PhonePe, Paytm, GPay, etc.)</li>
                        <li>2. Scan the QR code or enter UPI ID</li>
                        <li>3. Enter amount and complete payment</li>
                        <li>4. Keep payment screenshot for reference</li>
                      </ol>
                    </div>
                  </div>
                )}

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setCurrentStep('shipping')}
                    className="flex-1 py-4 rounded-full font-semibold border-2 transition-all"
                    style={{ borderColor: '#723c1a', color: '#723c1a' }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 rounded-full font-semibold text-white transition-all hover:scale-[1.02]"
                    style={{ backgroundColor: '#723c1a' }}
                  >
                    Review Order
                  </button>
                </div>
              </form>
            )}

            {/* Review Step */}
            {currentStep === 'review' && (
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-semibold mb-6" style={{ color: '#723c1a' }}>
                  Review Your Order
                </h2>

                {/* Shipping Info Summary */}
                <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                  <h3 className="font-semibold mb-2" style={{ color: '#723c1a' }}>Shipping Address</h3>
                  <p style={{ color: '#723c1a', opacity: 0.8 }}>
                    {shippingInfo.firstName} {shippingInfo.lastName}<br />
                    {shippingInfo.address}<br />
                    {shippingInfo.city}, {shippingInfo.state} - {shippingInfo.zipCode}<br />
                    {shippingInfo.country}<br />
                    {shippingInfo.phone}
                  </p>
                </div>

                {/* Payment Method Summary */}
                <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                  <h3 className="font-semibold mb-2" style={{ color: '#723c1a' }}>Payment Method</h3>
                  <p style={{ color: '#723c1a', opacity: 0.8 }} className="capitalize">
                    {paymentMethod === 'card' ? 'Credit/Debit Card' : paymentMethod === 'upi' ? 'UPI' : 'Cash on Delivery'}
                  </p>
                </div>

                {/* Order Items */}
                <div className="mb-6">
                  <h3 className="font-semibold mb-4" style={{ color: '#723c1a' }}>Order Items</h3>
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex gap-4 p-3 bg-gray-50 rounded-xl">
                        <div className="w-20 h-20 relative rounded-lg overflow-hidden">
                          <Image
                            src={item.product_image}
                            alt={item.product_name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold" style={{ color: '#723c1a' }}>{item.product_name}</p>
                          <p className="text-sm" style={{ color: '#723c1a', opacity: 0.7 }}>Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold" style={{ color: '#723c1a' }}>{item.product_price}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setCurrentStep('payment')}
                    className="flex-1 py-4 rounded-full font-semibold border-2 transition-all"
                    style={{ borderColor: '#723c1a', color: '#723c1a' }}
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={processing}
                    className="flex-1 py-4 rounded-full font-semibold text-white transition-all hover:scale-[1.02] disabled:opacity-50"
                    style={{ backgroundColor: '#723c1a' }}
                  >
                    {processing ? 'Processing...' : `Place Order - ${formatPrice(total)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-lg sticky top-[90px]">
              <h2 className="text-xl font-semibold mb-6" style={{ color: '#723c1a' }}>
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-16 h-16 relative rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={item.product_image}
                        alt={item.product_name}
                        fill
                        className="object-cover"
                      />
                      <span
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs flex items-center justify-center text-white"
                        style={{ backgroundColor: '#723c1a' }}
                      >
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: '#723c1a' }}>
                        {item.product_name}
                      </p>
                      <p className="text-sm" style={{ color: '#723c1a', opacity: 0.7 }}>
                        {item.product_price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-3" style={{ borderColor: '#723c1a', opacity: 0.2 }}>
                <div className="flex justify-between">
                  <span style={{ color: '#723c1a' }}>Subtotal</span>
                  <span className="font-medium" style={{ color: '#723c1a' }}>{formatPrice(calculateSubtotal())}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: '#723c1a' }}>Shipping</span>
                  <span className="font-medium" style={{ color: shippingCost === 0 ? 'green' : '#723c1a' }}>
                    {shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: '#723c1a' }}>Tax (18% GST)</span>
                  <span className="font-medium" style={{ color: '#723c1a' }}>{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-3 border-t" style={{ borderColor: '#723c1a', color: '#723c1a' }}>
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 pt-6 border-t" style={{ borderColor: '#723c1a', opacity: 0.2 }}>
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-5 h-5" style={{ color: '#723c1a' }} />
                  <span className="text-sm" style={{ color: '#723c1a' }}>Secure Checkout</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5" style={{ color: '#723c1a' }} />
                  <span className="text-sm" style={{ color: '#723c1a' }}>SSL Encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}



