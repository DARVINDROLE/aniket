'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import { Package, ChevronRight, Clock, Truck, CheckCircle, XCircle, ShoppingBag, ArrowLeft, Eye, Download, AlertTriangle, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';
import { showToast } from '../components/Toast';

interface Order {
  id: string;
  created_at: string;
  total: number;
  status: string;
  payment_status: string;
  payment_method: string;
  shipping_address: string;
  user_name: string;
  user_email: string;
}

interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image: string;
  quantity: number;
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<Record<string, OrderItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [showCancelled, setShowCancelled] = useState(false);
  
  // Cancel order modal state
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [otherReason, setOtherReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  
  // Cancellation reasons
  const cancellationReasons = [
    { id: 'found_better_price', label: 'Found a better price elsewhere' },
    { id: 'changed_mind', label: 'Changed my mind' },
    { id: 'ordered_wrong_item', label: 'Ordered wrong item/size' },
    { id: 'delayed_delivery', label: 'Expected delivery time too long' },
    { id: 'no_longer_needed', label: 'No longer need the product' },
    { id: 'other', label: 'Other reason' },
  ];

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/signin');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      console.log('Fetching orders for user:', user.id);
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (ordersError) {
        console.error('Orders error:', ordersError);
        throw ordersError;
      }
      console.log('Orders fetched successfully:', ordersData?.length, 'orders');
      ordersData?.forEach((order: Order, index: number) => {
        console.log(`Order ${index + 1}:`, order.id, 'status:', order.status);
      });
      
      // Update orders state directly to ensure fresh data
      setOrders(ordersData || []);

      // Fetch order items for all orders
      if (ordersData && ordersData.length > 0) {
        const orderIds = ordersData.map((o: Order) => o.id);
        console.log('Order IDs:', orderIds);
        const { data: itemsData, error: itemsError } = await supabase
          .from('order_items')
          .select('*')
          .in('order_id', orderIds);

        console.log('Order items fetched:', itemsData);
        if (itemsError) {
          console.error('Items error:', itemsError);
        }
        if (itemsData) {
          const itemsByOrder: Record<string, OrderItem[]> = {};
          itemsData.forEach((item: OrderItem) => {
            if (!itemsByOrder[item.order_id]) {
              itemsByOrder[item.order_id] = [];
            }
            itemsByOrder[item.order_id].push(item);
          });
          console.log('Items by order:', itemsByOrder);
          setOrderItems(itemsByOrder);
        }
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!orderToCancel || !cancelReason) return;
    
    setCancelling(true);
    try {
      const finalReason = cancelReason === 'other' ? otherReason : cancelReason;
      
      console.log('Attempting to cancel order:', orderToCancel.id);
      console.log('Current order status:', orderToCancel.status);
      
      const { data, error: updateError } = await supabase
        .from('orders')
        .update({ 
          status: 'cancelled',
          cancellation_reason: finalReason,
          cancelled_at: new Date().toISOString()
        })
        .eq('id', orderToCancel.id)
        .select();

      if (updateError) {
        console.error('Database update error:', updateError);
        showToast(`Failed to cancel order: ${updateError.message}`, 'error');
        throw updateError;
      }

      console.log('Cancel update result:', data);
      
      // Verify the status was actually updated
      if (data && data.length > 0) {
        console.log('Verified status after update:', data[0].status);
        
        // Update local state immediately
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.id === orderToCancel.id 
              ? { ...order, status: 'cancelled' } 
              : order
          )
        );
      }
      
      showToast('Order cancelled successfully', 'success');
      setShowCancelModal(false);
      setOrderToCancel(null);
      setCancelReason('');
      setOtherReason('');
      
      // Refresh orders from server
      await fetchOrders();
    } catch (error) {
      console.error('Error cancelling order:', error);
      const err = error as Error;
      if (!err.message?.includes('Failed to cancel order')) {
        showToast('Failed to cancel order. Please try again.', 'error');
      }
    } finally {
      setCancelling(false);
    }
  };

  const openCancelModal = (order: Order) => {
    setOrderToCancel(order);
    setShowCancelModal(true);
    setCancelReason('');
    setOtherReason('');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'shipped':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600';
      case 'completed':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'processing':
        return <Package className="w-4 h-4" />;
      case 'shipped':
        return <Truck className="w-4 h-4" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  // Filter orders based on showCancelled toggle
  const filteredOrders = showCancelled 
    ? orders 
    : orders.filter(order => order.status !== 'cancelled');

  if (authLoading || loading) {
    return (
      <div className="min-h-screen pt-[70px]" style={{ backgroundColor: '#f6f3e5' }}>
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin w-12 h-12 border-4 border-[#723c1a] border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen pt-[70px]" style={{ backgroundColor: '#f6f3e5' }}>
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 mb-4 transition-colors hover:opacity-80"
            style={{ color: '#723c1a' }}
          >
            <ArrowLeft className="w-5 h-5" />
            Continue Shopping
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#723c1a' }}>
              <Package className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: '#723c1a' }}>
                My Orders
              </h1>
              <p className="text-gray-600 mt-1">
                Track and manage your orders
              </p>
            </div>
            {/* Filter Toggle */}
            {orders.some(o => o.status === 'cancelled') && (
              <div className="ml-auto flex items-center gap-2">
                <span className="text-sm text-gray-500">Show Cancelled</span>
                <label className="flex items-center cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={showCancelled}
                      onChange={(e) => setShowCancelled(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-11 h-6 rounded-full transition-colors ${showCancelled ? 'bg-[#723c1a]' : 'bg-gray-300'}`}></div>
                    <div className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${showCancelled ? 'translate-x-5' : 'translate-x-0'}`}></div>
                  </div>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 shadow-lg text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ backgroundColor: '#f6f3e5' }}>
              <ShoppingBag className="w-12 h-12" style={{ color: '#723c1a' }} />
            </div>
            {orders.length > 0 && !showCancelled ? (
              <>
                <h2 className="text-2xl font-semibold mb-3" style={{ color: '#723c1a' }}>
                  No Active Orders
                </h2>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  All your orders have been cancelled. Toggle to show cancelled orders above.
                </p>
                <button
                  onClick={() => setShowCancelled(true)}
                  className="px-8 py-4 rounded-full font-semibold text-white transition-all hover:scale-105 shadow-lg"
                  style={{ backgroundColor: '#723c1a' }}
                >
                  Show Cancelled Orders
                </button>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-semibold mb-3" style={{ color: '#723c1a' }}>
                  No Orders Yet
                </h2>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  You haven&apos;t placed any orders yet. Start shopping to see your orders here!
                </p>
                <button
                  onClick={() => router.push('/')}
                  className="px-8 py-4 rounded-full font-semibold text-white transition-all hover:scale-105 shadow-lg"
                  style={{ backgroundColor: '#723c1a' }}
                >
                  Start Shopping
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                {/* Order Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#f6f3e5' }}>
                        <Package className="w-6 h-6" style={{ color: '#723c1a' }} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">
                          Order Placed
                        </p>
                        <p className="font-semibold" style={{ color: '#723c1a' }}>
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Order Total</p>
                        <p className="text-xl font-bold" style={{ color: '#723c1a' }}>
                          {formatPrice(order.total)}
                        </p>
                      </div>
                      <div className={`px-4 py-2 rounded-full border flex items-center gap-2 ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span className="font-medium capitalize">{order.status}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-6 mt-4 pt-4 border-t border-gray-100">
                    <div>
                      <p className="text-sm text-gray-500">Order ID</p>
                      <p className="font-mono text-sm" style={{ color: '#723c1a' }}>#{order.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Payment</p>
                      <p className={`font-medium capitalize ${getPaymentStatusColor(order.payment_status)}`}>
                        {order.payment_status}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Method</p>
                      <p className="font-medium" style={{ color: '#723c1a' }}>
                        {order.payment_method === 'cod' ? 'Cash on Delivery' : 
                         order.payment_method === 'upi' ? 'UPI' : 'Card'}
                      </p>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Shipping Address</p>
                      <p className="text-sm text-gray-700 line-clamp-1">{order.shipping_address}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {order.status === 'pending' || order.status === 'processing' ? (
                        <button
                          onClick={() => openCancelModal(order)}
                          className="flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all hover:scale-105 cursor-pointer border-2 border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4" />
                          Cancel
                        </button>
                      ) : null}
                      <button
                        onClick={() => {
                          setSelectedOrder(selectedOrder === order.id ? null : order.id);
                        }}
                        className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer border-2 border-transparent hover:border-[#723c1a]"
                        style={{ backgroundColor: '#723c1a', color: '#ffffff' }}
                      >
                        <Eye className="w-5 h-5" />
                        {selectedOrder === order.id ? 'Hide Items' : 'View Items'}
                        <ChevronRight className={`w-5 h-5 transition-transform ${selectedOrder === order.id ? 'rotate-90' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                {selectedOrder === order.id && (
                  <div className="p-6 bg-gray-50">
                    {orderItems[order.id] && orderItems[order.id].length > 0 ? (
                      <>
                        <h3 className="font-semibold mb-4" style={{ color: '#723c1a' }}>
                          Order Items ({orderItems[order.id].length})
                        </h3>
                        <div className="space-y-4">
                          {orderItems[order.id].map((item) => (
                            <div
                              key={item.id}
                              className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                              onClick={() => router.push(`/product?id=${item.product_id}`)}
                            >
                              <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                                {item.product_image ? (
                                  <Image
                                    src={item.product_image}
                                    alt={item.product_name}
                                    width={80}
                                    height={80}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Package className="w-8 h-8 text-gray-400" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-gray-800 truncate">{item.product_name}</h4>
                                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold" style={{ color: '#723c1a' }}>
                                  ₹{Number(item.product_price).toLocaleString('en-IN')}
                                </p>
                                <p className="text-sm text-gray-500">
                                  Subtotal: ₹{(Number(item.product_price) * item.quantity).toLocaleString('en-IN')}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <Package className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                        <p className="text-gray-500">No items found for this order</p>
                        <p className="text-sm text-gray-400 mt-1">Order ID: {order.id}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Order Timeline - Hide for cancelled orders */}
                {order.status !== 'cancelled' && (
                  <div className="px-6 py-4 bg-gradient-to-r from-[#723c1a]/5 to-transparent">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span className="text-sm text-gray-600">Order Confirmed</span>
                      </div>
                      {order.status !== 'pending' && (
                        <>
                          <div className="flex-1 h-0.5 bg-gray-200 max-w-[100px]"></div>
                          <div className={`flex items-center gap-2 ${['shipped', 'delivered'].includes(order.status) ? 'text-green-600' : 'text-gray-400'}`}>
                            <div className={`w-3 h-3 rounded-full ${['shipped', 'delivered'].includes(order.status) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                            <span className="text-sm">Processing</span>
                          </div>
                        </>
                      )}
                      {['shipped', 'delivered'].includes(order.status) && (
                        <>
                          <div className="flex-1 h-0.5 bg-gray-200 max-w-[100px]"></div>
                          <div className={`flex items-center gap-2 ${order.status === 'delivered' ? 'text-green-600' : 'text-gray-400'}`}>
                            <div className={`w-3 h-3 rounded-full ${order.status === 'delivered' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                            <span className="text-sm">Shipped</span>
                          </div>
                        </>
                      )}
                      {order.status === 'delivered' && (
                        <>
                          <div className="flex-1 h-0.5 bg-gray-200 max-w-[100px]"></div>
                          <div className="flex items-center gap-2 text-green-600">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-sm">Delivered</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Cancelled Order Timeline */}
                {order.status === 'cancelled' && (
                  <div className="px-6 py-4 bg-gradient-to-r from-red-50 to-transparent">
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <span className="text-sm font-medium text-red-600">Order Cancelled</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Order Modal */}
      {showCancelModal && orderToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowCancelModal(false)}
          />
          
          {/* Modal Content */}
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setShowCancelModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
            
            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold" style={{ color: '#723c1a' }}>
                Cancel Order?
              </h2>
              <p className="text-gray-600 mt-2">
                Are you sure you want to cancel this order? This action cannot be undone.
              </p>
            </div>

            {/* Order Summary */}
            <div className="bg-gray-50 rounded-2xl p-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Order ID</span>
                <span className="font-mono" style={{ color: '#723c1a' }}>#{orderToCancel.id.slice(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-gray-500">Amount</span>
                <span className="font-semibold" style={{ color: '#723c1a' }}>₹{orderToCancel.total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Cancellation Reason */}
            <div className="mb-6">
              <h3 className="font-semibold mb-3" style={{ color: '#723c1a' }}>
                Why are you cancelling?
              </h3>
              <div className="space-y-2">
                {cancellationReasons.map((reason) => (
                  <label
                    key={reason.id}
                    className={`flex items-center p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      cancelReason === reason.id 
                        ? 'border-[#723c1a] bg-[#723c1a]/5' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancelReason"
                      value={reason.id}
                      checked={cancelReason === reason.id}
                      onChange={(e) => setCancelReason(e.target.value)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                      cancelReason === reason.id 
                        ? 'border-[#723c1a]' 
                        : 'border-gray-300'
                    }`}>
                      {cancelReason === reason.id && (
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#723c1a' }} />
                      )}
                    </div>
                    <span className="text-gray-700">{reason.label}</span>
                  </label>
                ))}
              </div>

              {/* Other Reason Textarea */}
              {cancelReason === 'other' && (
                <div className="mt-4">
                  <textarea
                    value={otherReason}
                    onChange={(e) => setOtherReason(e.target.value)}
                    placeholder="Please specify your reason..."
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#723c1a] focus:outline-none resize-none"
                    rows={3}
                  />
                </div>
              )}
            </div>

            {/* Warning Message */}
            {cancelReason && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Your refund will be processed within 5-7 business days depending on your payment method.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 px-6 py-3 rounded-full font-semibold border-2 border-gray-200 hover:border-gray-300 transition"
              >
                Keep Order
              </button>
              <button
                onClick={handleCancelOrder}
                disabled={!cancelReason || (cancelReason === 'other' && !otherReason.trim()) || cancelling}
                className={`flex-1 px-6 py-3 rounded-full font-semibold transition-all ${
                  cancelReason && !(cancelReason === 'other' && !otherReason.trim())
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {cancelling ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Cancelling...
                  </span>
                ) : (
                  'Confirm Cancellation'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
