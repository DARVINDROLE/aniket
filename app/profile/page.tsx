'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { supabase, CartItem, WishlistItem } from '@/lib/supabase';
import { showToast } from '../components/Toast';
import { 
  User, Package, Heart, MapPin, CreditCard, Bell, Shield, 
  LogOut, Loader2, ChevronRight, ShoppingBag, Clock, CheckCircle,
  Edit2, Trash2, Plus, Settings, Mail, Phone, Lock, Eye, EyeOff,
  Save, X, Camera, Star, Truck, RotateCcw, DollarSign, PlusCircle,
  MinusCircle, Trash, AlertCircle, Check
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

type TabType = 'overview' | 'orders' | 'wishlist' | 'addresses' | 'settings' | 'payment' | 'notifications' | 'security';

interface Order {
  id: string;
  total: number;
  status: string;
  created_at: string;
  items?: OrderItem[];
}

interface OrderItem {
  id: string;
  product_name: string;
  product_image: string;
  quantity: number;
  price: number;
}

interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  is_default: boolean;
}

interface PaymentMethod {
  id: string;
  user_id: string;
  card_brand: string;
  last_four: string;
  expiry_month: string;
  expiry_year: string;
  cardholder_name: string;
  is_default: boolean;
  created_at: string;
}

export default function ProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const params = use(searchParams);
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [googleAvatar, setGoogleAvatar] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [showAddPaymentMethod, setShowAddPaymentMethod] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    cardholderName: '',
    setAsDefault: false,
  });
  const [showPaymentCvv, setShowPaymentCvv] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
  });
  const [addressForm, setAddressForm] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip_code: '',
    country: 'India',
  });
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    orderUpdates: true,
    promotions: false,
    newsletter: true,
  });
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [isPremium, setIsPremium] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/signin');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const getTab = async () => {
      const resolvedParams = await searchParams;
      if (resolvedParams?.tab) {
        setActiveTab(resolvedParams.tab as TabType);
      }
    };
    getTab();
  }, [searchParams]);

  useEffect(() => {
    if (user?.id) {
      fetchData();
    }
  }, [user?.id]);

  useEffect(() => {
    if (user) {
      const avatar = localStorage.getItem('google_avatar_url');
      if (avatar) {
        setGoogleAvatar(avatar);
      }
      setProfileForm({
        name: user.user_metadata?.name || '',
        phone: user.user_metadata?.phone || '',
      });
    }
  }, [user]);

  const fetchData = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      // Fetch orders with items
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      // Fetch order items for each order
      const ordersWithItems = await Promise.all(
        (ordersData || []).map(async (order: Order) => {
          const { data: items } = await supabase
            .from('order_items')
            .select('*')
            .eq('order_id', order.id);
          return { ...order, items: items || [] };
        })
      );
      setOrders(ordersWithItems);

      // Fetch wishlist
      const { data: wishlist } = await supabase
        .from('wishlist_items')
        .select('*')
        .eq('user_id', user.id);
      setWishlistItems(wishlist || []);

      // Fetch cart
      const { data: cart } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id);
      setCartItems(cart || []);

      // Fetch addresses
      const { data: addressData } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id);
      setAddresses(addressData || []);

      // Fetch payment methods
      const { data: paymentData } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('user_id', user.id);
      setPaymentMethods(paymentData || []);

      // Fetch notification preferences
      const { data: notifData } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();
      if (notifData) {
        setNotifications({
          email: notifData.email_notifications ?? true,
          push: notifData.push_notifications ?? true,
          sms: notifData.sms_notifications ?? false,
          orderUpdates: notifData.order_updates ?? true,
          promotions: notifData.promotions ?? false,
          newsletter: notifData.newsletter ?? true,
        });
      }

      // Check if user is premium
      const { data: profileData } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      setIsPremium(profileData?.role === 'premium');
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const updateProfile = async () => {
    if (!user) return;
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          name: profileForm.name,
          phone: profileForm.phone,
        }
      });
      if (error) throw error;
      setShowEditProfile(false);
      showToast('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating profile:', error);
      showToast('Failed to update profile', 'error');
    }
  };

  const saveAddress = async () => {
    if (!user) return;
    try {
      if (editingAddress) {
        await supabase
          .from('addresses')
          .update(addressForm)
          .eq('id', editingAddress.id);
      } else {
        await supabase
          .from('addresses')
          .insert({ ...addressForm, user_id: user.id });
      }
      setShowAddAddress(false);
      setEditingAddress(null);
      setAddressForm({
        name: '',
        phone: '',
        street: '',
        city: '',
        state: '',
        zip_code: '',
        country: 'India',
      });
      fetchData();
    } catch (error) {
      console.error('Error saving address:', error);
      showToast('Failed to save address', 'error');
    }
  };

  const deleteAddress = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
      await supabase.from('addresses').delete().eq('id', id);
      fetchData();
    } catch (error) {
      console.error('Error deleting address:', error);
    }
  };

  const getCardBrandIcon = (brand: string) => {
    switch (brand?.toLowerCase()) {
      case 'visa':
        return (
          <div className="w-12 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm">VISA</div>
        );
      case 'mastercard':
      case 'master card':
        return (
          <div className="w-12 h-8 bg-gradient-to-r from-red-600 to-orange-500 rounded flex items-center justify-center">
            <div className="w-3 h-3 bg-white rounded-full mr-1"></div>
            <div className="w-3 h-3 bg-white rounded-full ml-1 opacity-70"></div>
          </div>
        );
      case 'amex':
      case 'american express':
        return (
          <div className="w-12 h-8 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">AMEX</div>
        );
      case 'discover':
        return (
          <div className="w-12 h-8 bg-orange-500 rounded flex items-center justify-center text-white text-xs font-bold">DISC</div>
        );
      default:
        return <CreditCard className="w-8 h-8 text-gray-500" />;
    }
  };

  const detectCardBrand = (cardNumber: string): string => {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (/^4/.test(cleaned)) return 'Visa';
    if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) return 'Mastercard';
    if (/^3[47]/.test(cleaned)) return 'Amex';
    if (/^6(?:011|5)/.test(cleaned)) return 'Discover';
    return 'Card';
  };

  const addPaymentMethod = async () => {
    if (!user) return;
    
    const cleanedCardNumber = paymentForm.cardNumber.replace(/\s/g, '');
    
    if (cleanedCardNumber.length < 13 || cleanedCardNumber.length > 19) {
      showToast('Please enter a valid card number', 'error');
      return;
    }
    
    if (!paymentForm.expiryMonth || !paymentForm.expiryYear || !paymentForm.cvv || !paymentForm.cardholderName) {
      showToast('Please fill in all card details', 'error');
      return;
    }

    try {
      const cardBrand = detectCardBrand(cleanedCardNumber);
      const lastFour = cleanedCardNumber.slice(-4);
      
      // If setting as default, unset other defaults
      if (paymentForm.setAsDefault) {
        await supabase
          .from('payment_methods')
          .update({ is_default: false })
          .eq('user_id', user.id);
      }

      const { error } = await supabase.from('payment_methods').insert({
        user_id: user.id,
        card_brand: cardBrand,
        last_four: lastFour,
        expiry_month: paymentForm.expiryMonth,
        expiry_year: paymentForm.expiryYear,
        cardholder_name: paymentForm.cardholderName,
        is_default: paymentForm.setAsDefault,
      });

      if (error) throw error;

      showToast('Payment method added successfully', 'success');
      setShowAddPaymentMethod(false);
      setPaymentForm({
        cardNumber: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: '',
        cardholderName: '',
        setAsDefault: false,
      });
      fetchData();
    } catch (error) {
      console.error('Error adding payment method:', error);
      showToast('Failed to add payment method', 'error');
    }
  };

  const deletePaymentMethod = async (id: string) => {
    if (!confirm('Are you sure you want to delete this payment method?')) return;
    try {
      await supabase.from('payment_methods').delete().eq('id', id);
      fetchData();
      showToast('Payment method deleted', 'success');
    } catch (error) {
      console.error('Error deleting payment method:', error);
      showToast('Failed to delete payment method', 'error');
    }
  };

  const setDefaultPaymentMethod = async (id: string) => {
    if (!user) return;
    try {
      // Unset all defaults
      await supabase
        .from('payment_methods')
        .update({ is_default: false })
        .eq('user_id', user.id);
      
      // Set the selected one as default
      await supabase
        .from('payment_methods')
        .update({ is_default: true })
        .eq('id', id);
      
      fetchData();
      showToast('Default payment method updated', 'success');
    } catch (error) {
      console.error('Error setting default payment method:', error);
      showToast('Failed to update default payment method', 'error');
    }
  };

  const saveNotificationPreference = async (key: string, value: boolean) => {
    if (!user) return;
    setSavingNotifications(true);
    try {
      const newNotifications = { ...notifications, [key]: value };
      setNotifications(newNotifications);

      // Check if preferences exist
      const { data: existing } = await supabase
        .from('notification_preferences')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (existing) {
        // Update existing preferences
        await supabase
          .from('notification_preferences')
          .update({
            email_notifications: newNotifications.email,
            push_notifications: newNotifications.push,
            sms_notifications: newNotifications.sms,
            order_updates: newNotifications.orderUpdates,
            promotions: newNotifications.promotions,
            newsletter: newNotifications.newsletter,
          })
          .eq('user_id', user.id);
      } else {
        // Insert new preferences
        await supabase
          .from('notification_preferences')
          .insert({
            user_id: user.id,
            email_notifications: newNotifications.email,
            push_notifications: newNotifications.push,
            sms_notifications: newNotifications.sms,
            order_updates: newNotifications.orderUpdates,
            promotions: newNotifications.promotions,
            newsletter: newNotifications.newsletter,
          });
      }
    } catch (error) {
      console.error('Error saving notification preference:', error);
      showToast('Failed to save preference', 'error');
    } finally {
      setSavingNotifications(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'delivered':
        return 'bg-green-100 text-green-700';
      case 'shipped':
        return 'bg-blue-100 text-blue-700';
      case 'processing':
      case 'pending':
        return 'bg-amber-100 text-amber-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f6f3e5' }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#723c1a' }} />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const menuItems = [
    { icon: User, label: 'Overview', description: 'Your account overview', tab: 'overview', color: 'bg-amber-100 text-amber-700' },
    { icon: Package, label: 'My Orders', description: 'Track, return or buy again', tab: 'orders', color: 'bg-amber-100 text-amber-700' },
    { icon: Heart, label: 'My Wishlist', description: 'Your saved items', tab: 'wishlist', color: 'bg-rose-100 text-rose-700' },
    { icon: MapPin, label: 'Delivery Addresses', description: 'Manage delivery addresses', tab: 'addresses', color: 'bg-blue-100 text-blue-700' },
    { icon: CreditCard, label: 'Payment Methods', description: 'Manage payment options', tab: 'payment', color: 'bg-green-100 text-green-700' },
    { icon: Bell, label: 'Notifications', description: 'Manage your preferences', tab: 'notifications', color: 'bg-purple-100 text-purple-700' },
    { icon: Shield, label: 'Privacy & Security', description: 'Password and security', tab: 'security', color: 'bg-gray-100 text-gray-700' },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f6f3e5' }}>
      <Navbar />
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r" style={{ backgroundColor: '#723c1a' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center relative">
              {user.user_metadata?.avatar_url || user.user_metadata?.picture || user.user_metadata?.avatar || user.user_metadata?.provider_picture || googleAvatar ? (
                <img 
                  src={user.user_metadata?.avatar_url || user.user_metadata?.picture || user.user_metadata?.avatar || user.user_metadata?.provider_picture || googleAvatar || ''}
                  alt={user.user_metadata?.name || 'User'}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-white" />
              )}
              <button 
                onClick={() => setShowEditProfile(true)}
                className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 shadow-md hover:bg-gray-100"
              >
                <Camera className="w-4 h-4" style={{ color: '#723c1a' }} />
              </button>
            </div>
            <div className="text-white">
              <h1 className="text-2xl font-serif font-bold">
                {user.user_metadata?.name || 'Welcome Back'}
              </h1>
              <p className="text-white/80">{user.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-white/60">
                  Member since {new Date(user.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </span>
                {isPremium && (
                  <span className="px-2 py-0.5 bg-amber-500 text-xs rounded-full font-medium">Premium</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
              <nav className="p-2">
                {menuItems.map((item) => (
                  <Link
                    key={item.tab}
                    href={`/profile?tab=${item.tab}`}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition group ${
                      activeTab === item.tab ? 'bg-amber-50' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.color}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                  </Link>
                ))}
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition"
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-red-100">
                    <LogOut className="w-5 h-5" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium">Sign Out</p>
                    <p className="text-xs text-red-400">Log out of your account</p>
                  </div>
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <>
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center bg-amber-100">
                        <Package className="w-6 h-6" style={{ color: '#723c1a' }} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Total Orders</p>
                        <p className="text-2xl font-bold" style={{ color: '#723c1a' }}>{orders.length}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center bg-rose-100">
                        <Heart className="w-6 h-6" style={{ color: '#723c1a' }} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Wishlist Items</p>
                        <p className="text-2xl font-bold" style={{ color: '#723c1a' }}>{wishlistItems.length}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center bg-green-100">
                        <ShoppingBag className="w-6 h-6" style={{ color: '#723c1a' }} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Cart Items</p>
                        <p className="text-2xl font-bold" style={{ color: '#723c1a' }}>{cartItems.length}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Profile Information */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Profile Information</h2>
                    <button 
                      onClick={() => setShowEditProfile(true)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition"
                      style={{ backgroundColor: '#723c1a', color: 'white' }}
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit Profile
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                        <p className="text-gray-900 font-medium">{user.user_metadata?.name || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                        <p className="text-gray-900 font-medium">{user.email}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                        <p className="text-gray-900 font-medium">{user.user_metadata?.phone || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Account Type</label>
                        <p className="text-gray-900 font-medium">
                          {isPremium ? (
                            <span className="inline-flex items-center gap-1">
                              Premium Member
                              <Star className="w-4 h-4 text-amber-500 fill-current" />
                            </span>
                          ) : 'Regular Member'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Recent Orders</h2>
                    <Link href="/profile?tab=orders" className="text-sm font-medium hover:underline" style={{ color: '#723c1a' }}>
                      View All →
                    </Link>
                  </div>
                  <div className="p-6">
                    {orders.length > 0 ? (
                      <div className="space-y-4">
                        {orders.slice(0, 3).map((order) => (
                          <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                                <Package className="w-6 h-6" style={{ color: '#723c1a' }} />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">Order #{order.id?.slice(0, 8)}</p>
                                <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString('en-IN')}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">₹{order.total?.toLocaleString()}</p>
                              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                {order.status || 'Processing'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                          <ShoppingBag className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 mb-4">No orders yet</p>
                        <Link href="/" className="inline-flex items-center px-4 py-2 rounded-lg text-white font-medium transition" style={{ backgroundColor: '#723c1a' }}>
                          Start Shopping
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {/* Member Benefits */}
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
                  <h2 className="text-xl font-semibold mb-4" style={{ color: '#723c1a' }}>Member Benefits</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                        <Clock className="w-5 h-5" style={{ color: '#723c1a' }} />
                      </div>
                      <div>
                        <p className="font-medium" style={{ color: '#723c1a' }}>Early Access</p>
                        <p className="text-sm text-gray-600">Get early access to new collections</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                        <Truck className="w-5 h-5" style={{ color: '#723c1a' }} />
                      </div>
                      <div>
                        <p className="font-medium" style={{ color: '#723c1a' }}>Free Shipping</p>
                        <p className="text-sm text-gray-600">On all orders above ₹500</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                        <Shield className="w-5 h-5" style={{ color: '#723c1a' }} />
                      </div>
                      <div>
                        <p className="font-medium" style={{ color: '#723c1a' }}>Secure Payments</p>
                        <p className="text-sm text-gray-600">100% secure transaction</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold" style={{ color: '#723c1a' }}>My Orders</h2>
                  <p className="text-sm text-gray-500">Track, return or buy again</p>
                </div>
                <div className="p-6">
                  {orders.length > 0 ? (
                    <div className="space-y-6">
                      {orders.map((order) => (
                        <div key={order.id} className="border border-gray-200 rounded-xl overflow-hidden">
                          <div className="p-4 bg-gray-50 flex items-center justify-between">
                            <div>
                              <p className="font-semibold">Order #{order.id?.slice(0, 8)}</p>
                              <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold" style={{ color: '#723c1a' }}>₹{order.total?.toLocaleString()}</p>
                              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                {order.status || 'Processing'}
                              </span>
                            </div>
                          </div>
                          <div className="p-4">
                            <div className="flex items-center gap-4 overflow-x-auto pb-2">
                              {order.items?.map((item) => (
                                <div key={item.id} className="flex-shrink-0 w-20">
                                  <div className="w-20 h-20 rounded-lg bg-gray-100 overflow-hidden">
                                    {item.product_image ? (
                                      <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center">
                                        <Package className="w-8 h-8 text-gray-300" />
                                      </div>
                                    )}
                                  </div>
                                  <p className="text-xs text-gray-500 mt-1 truncate">{item.product_name}</p>
                                  <p className="text-xs" style={{ color: '#723c1a' }}>₹{item.price?.toLocaleString()}</p>
                                </div>
                              ))}
                            </div>
                            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                              <Link href={`/orders`} className="flex-1 px-4 py-2 text-center rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition">
                                View Details
                              </Link>
                              {order.status === 'delivered' && (
                                <button className="flex-1 px-4 py-2 text-center rounded-lg text-white transition" style={{ backgroundColor: '#723c1a' }}>
                                  Buy Again
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                        <Package className="w-10 h-10 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
                      <p className="text-gray-500 mb-4">When you place orders, they will appear here</p>
                      <Link href="/" className="inline-flex items-center px-4 py-2 rounded-lg text-white font-medium transition" style={{ backgroundColor: '#723c1a' }}>
                        Start Shopping
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Wishlist Tab */}
            {activeTab === 'wishlist' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold" style={{ color: '#723c1a' }}>My Wishlist</h2>
                  <p className="text-sm text-gray-500">Items you've saved for later</p>
                </div>
                <div className="p-6">
                  {wishlistItems.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {wishlistItems.map((item) => (
                        <div key={item.id} className="group">
                          <div className="aspect-square rounded-lg bg-gray-100 overflow-hidden relative">
                            {item.product_image ? (
                              <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Heart className="w-8 h-8 text-gray-300" />
                              </div>
                            )}
                            <button 
                              onClick={async () => {
                                await supabase.from('wishlist_items').delete().eq('id', item.id);
                                fetchData();
                              }}
                              className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </button>
                          </div>
                          <p className="text-sm font-medium text-gray-900 mt-2 truncate">{item.product_name}</p>
                          <p className="text-sm" style={{ color: '#723c1a' }}>{item.product_price}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                        <Heart className="w-10 h-10 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Your wishlist is empty</h3>
                      <p className="text-gray-500 mb-4">Save items you love to your wishlist</p>
                      <Link href="/" className="inline-flex items-center px-4 py-2 rounded-lg text-white font-medium transition" style={{ backgroundColor: '#723c1a' }}>
                        Explore Products
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Addresses Tab */}
            {activeTab === 'addresses' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Delivery Addresses</h2>
                    <p className="text-sm text-gray-500">Manage your delivery addresses</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      setEditingAddress(null);
                      setAddressForm({ name: '', phone: '', street: '', city: '', state: '', zip_code: '', country: 'India' });
                      setShowAddAddress(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition" 
                    style={{ backgroundColor: '#723c1a' }}
                  >
                    <Plus className="w-4 h-4" />
                    Add Address
                  </button>
                </div>
                <div className="p-6">
                  {addresses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {addresses.map((address) => (
                        <div key={address.id} className="border border-gray-200 rounded-xl p-4 relative">
                          {address.is_default && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full">Default</span>
                          )}
                          <div className="flex items-start gap-3 mb-3">
                            <MapPin className="w-5 h-5" style={{ color: '#723c1a' }} />
                            <div>
                              <p className="font-medium">{address.name}</p>
                              <p className="text-sm text-gray-500">{address.phone}</p>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-4">{address.street}, {address.city}, {address.state} {address.zip_code}</p>
                          <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                            <button 
                              onClick={() => {
                                setEditingAddress(address);
                                setAddressForm({
                                  name: address.name,
                                  phone: address.phone,
                                  street: address.street,
                                  city: address.city,
                                  state: address.state,
                                  zip_code: address.zip_code,
                                  country: address.country,
                                });
                                setShowAddAddress(true);
                              }}
                              className="flex-1 px-3 py-2 text-center rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm"
                            >
                              Edit
                            </button>
                            <button 
                              onClick={() => deleteAddress(address.id)}
                              className="px-3 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 text-sm"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                        <MapPin className="w-10 h-10 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No addresses saved</h3>
                      <p className="text-gray-500 mb-4">Add an address for faster checkout</p>
                      <button 
                        type="button"
                        onClick={() => {
                          setEditingAddress(null);
                          setAddressForm({ name: '', phone: '', street: '', city: '', state: '', zip_code: '', country: 'India' });
                          setShowAddAddress(true);
                        }}
                        className="inline-flex items-center px-4 py-2 rounded-lg text-white font-medium transition" 
                        style={{ backgroundColor: '#723c1a' }}
                      >
                        Add Address
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Payment Tab */}
            {activeTab === 'payment' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Payment Methods</h2>
                    <p className="text-sm text-gray-500">Manage your saved cards</p>
                  </div>
                  <button
                    onClick={() => setShowAddPaymentMethod(true)}
                    className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Card
                  </button>
                </div>
                <div className="p-6">
                  {paymentMethods.length === 0 ? (
                    <div className="p-8 border-2 border-dashed border-gray-300 rounded-xl text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CreditCard className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-600 font-medium mb-2">No payment methods added</p>
                      <p className="text-sm text-gray-400 mb-4">Add a debit or credit card for faster checkout</p>
                      <button
                        onClick={() => setShowAddPaymentMethod(true)}
                        className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
                      >
                        Add Your First Card
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {paymentMethods.map((method) => (
                        <div
                          key={method.id}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            method.is_default
                              ? 'border-amber-500 bg-amber-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              {getCardBrandIcon(method.card_brand)}
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-gray-900">
                                    •••• •••• •••• {method.last_four}
                                  </p>
                                  {method.is_default && (
                                    <span className="px-2 py-0.5 bg-amber-600 text-white text-xs rounded-full">
                                      Default
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-500">
                                  {method.cardholder_name} • Expires {method.expiry_month}/{method.expiry_year}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {!method.is_default && (
                                <button
                                  onClick={() => setDefaultPaymentMethod(method.id)}
                                  className="px-3 py-1.5 text-sm text-amber-600 hover:bg-amber-50 rounded-lg"
                                >
                                  Set as Default
                                </button>
                              )}
                              <button
                                onClick={() => deletePaymentMethod(method.id)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Security Note */}
                  <div className="mt-6 p-4 bg-gray-50 rounded-xl flex items-start gap-3">
                    <Lock className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Secure Payment</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Your card information is encrypted and secure. We never store your full card details.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Add Payment Method Modal */}
            {showAddPaymentMethod && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl max-w-md w-full p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Add Payment Method</h3>
                    <button
                      onClick={() => setShowAddPaymentMethod(false)}
                      className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                      <input
                        type="text"
                        value={paymentForm.cardNumber}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim();
                          setPaymentForm({ ...paymentForm, cardNumber: value.slice(0, 19) });
                        }}
                        placeholder="1234 5678 9012 3456"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        value={paymentForm.cardholderName}
                        onChange={(e) => setPaymentForm({ ...paymentForm, cardholderName: e.target.value })}
                        placeholder="Name on card"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                        <select
                          value={paymentForm.expiryMonth}
                          onChange={(e) => setPaymentForm({ ...paymentForm, expiryMonth: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        >
                          <option value="">MM</option>
                          {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                              {String(i + 1).padStart(2, '0')}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                        <select
                          value={paymentForm.expiryYear}
                          onChange={(e) => setPaymentForm({ ...paymentForm, expiryYear: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        >
                          <option value="">YYYY</option>
                          {Array.from({ length: 10 }, (_, i) => (
                            <option key={2024 + i} value={String(2024 + i)}>
                              {2024 + i}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                        <div className="relative">
                          <input
                            type={showPaymentCvv ? 'text' : 'password'}
                            value={paymentForm.cvv}
                            onChange={(e) => setPaymentForm({ ...paymentForm, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                            placeholder="123"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPaymentCvv(!showPaymentCvv)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                          >
                            {showPaymentCvv ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <input
                        type="checkbox"
                        id="setAsDefault"
                        checked={paymentForm.setAsDefault}
                        onChange={(e) => setPaymentForm({ ...paymentForm, setAsDefault: e.target.checked })}
                        className="w-4 h-4 text-amber-600 rounded"
                      />
                      <label htmlFor="setAsDefault" className="text-sm text-gray-600">
                        Set as default payment method
                      </label>
                    </div>

                    <button
                      onClick={addPaymentMethod}
                      className="w-full py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-medium"
                    >
                      Add Card
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Notification Preferences</h2>
                  <p className="text-sm text-gray-500">Choose how you want to be notified</p>
                </div>
                <div className="p-6">
                  <div className="space-y-6">
                    {[
                      { key: 'orderUpdates', label: 'Order Updates', desc: 'Get notified about order status changes' },
                      { key: 'promotions', label: 'Promotions & Deals', desc: 'Receive special offers and discounts' },
                      { key: 'newsletter', label: 'Newsletter', desc: 'Monthly newsletter with new arrivals' },
                      { key: 'email', label: 'Email Notifications', desc: 'Receive notifications via email' },
                      { key: 'sms', label: 'SMS Notifications', desc: 'Receive notifications via text message' },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-100">
                        <div>
                          <p className="font-medium text-gray-900">{item.label}</p>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                        <button
                          onClick={() => saveNotificationPreference(item.key, !notifications[item.key as keyof typeof notifications])}
                          disabled={savingNotifications}
                          className={`w-14 h-7 rounded-full transition-colors relative ${notifications[item.key as keyof typeof notifications] ? 'bg-amber-600' : 'bg-gray-300'} ${savingNotifications ? 'opacity-50' : ''}`}
                        >
                          <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifications[item.key as keyof typeof notifications] ? 'translate-x-8' : 'translate-x-1'}`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Security Settings</h2>
                  <p className="text-sm text-gray-500">Manage your account security</p>
                </div>
                <div className="p-6 space-y-6">
                  {/* Change Password */}
                  <div className="p-4 border border-gray-200 rounded-xl">
                    <div className="flex items-center gap-3 mb-4">
                      <Lock className="w-5 h-5" style={{ color: '#723c1a' }} />
                      <div>
                        <p className="font-medium">Change Password</p>
                        <p className="text-sm text-gray-500">Update your password regularly</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <input
                          type={showPassword.current ? 'text' : 'password'}
                          placeholder="Current Password"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                        />
                      </div>
                      <div>
                        <input
                          type={showPassword.new ? 'text' : 'password'}
                          placeholder="New Password"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                        />
                      </div>
                      <div>
                        <input
                          type={showPassword.confirm ? 'text' : 'password'}
                          placeholder="Confirm New Password"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                        />
                      </div>
                      <button 
                        className="w-full px-4 py-2 rounded-lg text-white font-medium transition" 
                        style={{ backgroundColor: '#723c1a' }}
                        onClick={async () => {
                          if (!passwordForm.currentPassword || !passwordForm.newPassword) {
                            showToast('Please fill in all password fields', 'error');
                            return;
                          }
                          if (passwordForm.newPassword !== passwordForm.confirmPassword) {
                            showToast('Passwords do not match!', 'error');
                            return;
                          }
                          if (passwordForm.newPassword.length < 6) {
                            showToast('Password must be at least 6 characters', 'error');
                            return;
                          }
                          try {
                            const { error } = await supabase.auth.updateUser({
                              password: passwordForm.newPassword
                            });
                            if (error) throw error;
                            showToast('Password updated successfully!', 'success');
                            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                          } catch (error: any) {
                            console.error('Error updating password:', error);
                            showToast(error.message || 'Failed to update password', 'error');
                          }
                        }}
                      >
                        Update Password
                      </button>
                    </div>
                  </div>

                  {/* Two-Factor Auth */}
                  <div className="p-4 border border-gray-200 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Shield className="w-5 h-5" style={{ color: '#723c1a' }} />
                        <div>
                          <p className="font-medium">Two-Factor Authentication</p>
                          <p className="text-sm text-gray-500">
                            {twoFactorEnabled ? 'Your account is protected' : 'Add an extra layer of security'}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          if (twoFactorEnabled) {
                            if (confirm('Are you sure you want to disable Two-Factor Authentication?')) {
                              setTwoFactorEnabled(false);
                              showToast('Two-Factor Authentication disabled', 'success');
                            }
                          } else {
                            setShowTwoFactorModal(true);
                          }
                        }}
                        className={`px-4 py-2 text-sm rounded-lg transition ${twoFactorEnabled ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-amber-600 text-white hover:bg-amber-700'}`}
                      >
                        {twoFactorEnabled ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Edit Profile</h3>
              <button onClick={() => setShowEditProfile(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button 
                onClick={() => setShowEditProfile(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={updateProfile}
                className="flex-1 px-4 py-2 rounded-lg text-white font-medium transition" 
                style={{ backgroundColor: '#723c1a' }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Address Modal */}
      {showAddAddress && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold" style={{ color: '#723c1a' }}>
                {editingAddress ? 'Edit Address' : 'Add New Address'}
              </h3>
              <button onClick={() => setShowAddAddress(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={addressForm.name}
                  onChange={(e) => setAddressForm({...addressForm, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({...addressForm, phone: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                <input
                  type="text"
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({...addressForm, street: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({...addressForm, city: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({...addressForm, state: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                  <input
                    type="text"
                    value={addressForm.zip_code}
                    onChange={(e) => setAddressForm({...addressForm, zip_code: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={addressForm.country}
                    onChange={(e) => setAddressForm({...addressForm, country: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button 
                onClick={() => setShowAddAddress(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={saveAddress}
                className="flex-1 px-4 py-2 rounded-lg text-white font-medium transition" 
                style={{ backgroundColor: '#723c1a' }}
              >
                {editingAddress ? 'Update Address' : 'Add Address'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Two-Factor Authentication Modal */}
      {showTwoFactorModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold" style={{ color: '#723c1a' }}>Enable Two-Factor Authentication</h3>
              <button onClick={() => setShowTwoFactorModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="text-center mb-6">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
                  <Shield className="w-10 h-10" style={{ color: '#723c1a' }} />
                </div>
                <p className="text-gray-600">Two-Factor Authentication adds an extra layer of security to your account.</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Verification Code</label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-center text-2xl tracking-widest"
                />
                <p className="text-xs text-gray-500 mt-1">For demo: enter any 6 digits (e.g., 123456)</p>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button 
                onClick={() => setShowTwoFactorModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  if (verificationCode.length !== 6) {
                    showToast('Please enter a valid 6-digit code', 'error');
                    return;
                  }
                  // Simulate verification
                  setTwoFactorEnabled(true);
                  setShowTwoFactorModal(false);
                  setVerificationCode('');
                  showToast('Two-Factor Authentication enabled successfully!', 'success');
                }}
                className="flex-1 px-4 py-2 rounded-lg text-white font-medium transition" 
                style={{ backgroundColor: '#723c1a' }}
              >
                Verify & Enable
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
