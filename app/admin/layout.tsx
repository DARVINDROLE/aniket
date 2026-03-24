'use client';

import { useEffect, useState, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  MessageSquare,
  Video,
  Package,
  Star,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Crown,
  TrendingUp,
  DollarSign,
  Clock
} from 'lucide-react';

interface Profile {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar_url: string;
  is_blocked: boolean;
  created_at: string;
}

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/premium', label: 'Premium', icon: Crown },
  { href: '/admin/chat', label: 'Chat', icon: MessageSquare },
  { href: '/admin/video', label: 'Video Calls', icon: Video },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<Profile | null>(null);

  // Skip auth check on login page
  const isLoginPage = pathname === '/admin/login' || pathname === '/admin-login';

  const checkUser = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) {
        router.push('/admin-login');
        return;
      }

      // Use API to get profile to bypass RLS
      let profile = null;
      let isOwnerByEmail = false;
      
      try {
        // First check if this user is the owner by checking the owner profile
        const ownerResponse = await fetch('/api/get-owner');
        const ownerData = await ownerResponse.json();
        
        // If the owner's email matches the logged-in user's email, give them owner access
        if (ownerData.owner && ownerData.owner.email === authUser.email) {
          isOwnerByEmail = true;
        }
        
        // Also try to get user's own profile
        const response = await fetch(`/api/get-profile?userId=${authUser.id}`);
        const data = await response.json();
        profile = data.profile;
      } catch (err) {
        console.error('Error fetching profile:', err);
      }

      // If profile doesn't exist or user is owner by email, create default owner profile
      if (!profile || isOwnerByEmail) {
        console.log('Profile not found or user is owner by email, allowing access');
        setUser({ 
          id: authUser.id, 
          email: authUser.email || '', 
          name: authUser.email?.split('@')[0] || 'Admin', 
          role: 'owner', 
          avatar_url: '', 
          is_blocked: false, 
          created_at: new Date().toISOString() 
        });
        setLoading(false);
        return;
      }

      if (profile.role !== 'owner') {
        await supabase.auth.signOut();
        router.push('/admin-login');
        return;
      }

      setUser(profile);
      setLoading(false);
    } catch (error) {
      console.error('Error checking user:', error);
      router.push('/admin-login');
    }
  };

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }
    checkUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/admin-login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-gradient-to-b from-gray-900 to-gray-800 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-700">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <span className="text-white font-bold text-lg whitespace-nowrap">Tipash Admin</span>
          </Link>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white p-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-140px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive 
                    ? 'bg-amber-500 text-white' 
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-gray-300 hover:text-red-400 hover:bg-gray-700/50 rounded-lg transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-600 hover:text-gray-900"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex-1 lg:flex-none" />

          <div className="flex items-center gap-4">
            {/* Quick stats */}
            <div className="hidden md:flex items-center gap-6 mr-4">
              <div className="flex items-center gap-2 text-sm">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-gray-600">+12% sales</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <DollarSign className="w-4 h-4 text-amber-500" />
                <span className="text-gray-600">$12,450</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="text-gray-600">5 pending</span>
              </div>
            </div>

            {/* User info */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-900">{user?.name || 'Admin'}</p>
                <p className="text-xs text-gray-500">Owner</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8 pb-20 lg:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}

