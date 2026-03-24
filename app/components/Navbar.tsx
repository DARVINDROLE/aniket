'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Heart, ShoppingCart, User, Menu, LogOut, Package, Settings, Crown, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import NotificationPermission from './NotificationPermission';

interface NavLink {
  name: string;
  hasDropdown: boolean;
  href: string;
}

export default function Navbar() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null);
  const [showWestern, setShowWestern] = useState(false);
  const [showIndian, setShowIndian] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchHistory, setSearchHistory] = useState<{query: string; href: string}[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const { user, loading, signOut } = useAuth();
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Fetch cart count
  const fetchCartCount = async () => {
    if (!user) {
      setCartCount(0);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select('id', { count: 'exact' })
        .eq('user_id', user.id);
      
      if (!error && data) {
        setCartCount(data.length);
      }
    } catch (err) {
      console.error('Error fetching cart count:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCartCount();
    }
  }, [user]);

  // Listen for cart updates
  useEffect(() => {
    const handleCartUpdate = () => {
      fetchCartCount();
    };
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  // Load search history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('search_history');
    if (savedHistory) {
      // eslint-disable-next-line react-hooks/setState-in-effect
      setSearchHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save search to history
  const saveToSearchHistory = (query: string, href: string) => {
    const newEntry = { query, href };
    // Remove duplicate if exists
    const filtered = searchHistory.filter(item => item.query.toLowerCase() !== query.toLowerCase());
    // Add new entry at the beginning and keep max 10 items
    const updated = [newEntry, ...filtered].slice(0, 10);
    setSearchHistory(updated);
    localStorage.setItem('search_history', JSON.stringify(updated));
  };

  // Clear search history
  const clearSearchHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('search_history');
  };

  // Search suggestions data
  const searchSuggestions = [
    { name: 'Rings', searchTerms: ['ring', 'rings', 'ring'], category: 'Rings', href: '/rings', types: [
      { name: 'Solitaire', href: '/rings?type=solitaire' },
      { name: 'Statement', href: '/rings?type=statement' },
      { name: 'Stackable', href: '/rings?type=stackable' },
    ]},
    { name: 'Necklaces', searchTerms: ['necklace', 'necklaces', 'necklac'], category: 'Necklaces', href: '/necklaces', types: [
      { name: 'Pendant', href: '/necklaces?type=pendant' },
      { name: 'Chain', href: '/necklaces?type=chain' },
      { name: 'Choker', href: '/necklaces?type=choker' },
      { name: 'Meenakari', href: '/necklaces?type=meenakari' },
      { name: 'Kundan', href: '/necklaces?type=kundan' },
      { name: 'Pearl', href: '/necklaces?type=pearl' },
    ]},
    { name: 'Earrings', searchTerms: ['earring', 'earrings', 'earing'], category: 'Earrings', href: '/earrings', types: [
      { name: 'Jhumka', href: '/earrings?type=jhumka' },
      { name: 'Studs', href: '/earrings?type=studs' },
      { name: 'Hoops', href: '/earrings?type=hoops' },
      { name: 'Hangings', href: '/earrings?type=hangings' },
    ]},
    { name: 'Bracelets', searchTerms: ['bracelet', 'bracelets', 'bracelet'], category: 'Bracelets', href: '/bracelets', types: [
      { name: 'Tennis', href: '/bracelets?type=tennis' },
      { name: 'Cuff', href: '/bracelets?type=cuff' },
      { name: 'Charm', href: '/bracelets?type=charm' },
    ]},
    { name: 'Mangalsutra', searchTerms: ['mangalsutra', 'mangal', 'sutra'], category: 'Mangalsutra', href: '/mangalsutra', types: [
      { name: 'Traditional', href: '/mangalsutra?type=traditional' },
      { name: 'Moderne', href: '/mangalsutra?type=moderne' },
    ]},
    { name: 'Western', searchTerms: ['western', 'west'], category: 'Collection', href: '/collections/western', types: [] },
    { name: 'Indian', searchTerms: ['indian', 'indi'], category: 'Collection', href: '/collections/indian', types: [] },
    { name: 'Bridal', searchTerms: ['bridal', 'bride', 'wedding'], category: 'Collection', href: '/collections/bridal', types: [] },
  ];

  // Filter suggestions based on search query
  const filteredSuggestions = searchQuery.trim()
    ? searchSuggestions.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.searchTerms.some(term => term.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.types.some(type => type.name.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  // Get first matching result for Enter key
  const getFirstMatch = () => {
    if (!searchQuery.trim()) return null;
    
    // First check for exact match
    const exactMatch = searchSuggestions.find(item => 
      item.name.toLowerCase() === searchQuery.toLowerCase() ||
      item.searchTerms.some(term => term.toLowerCase() === searchQuery.toLowerCase())
    );
    if (exactMatch) return exactMatch;
    
    // Then check for partial match
    const partialMatch = searchSuggestions.find(item =>
      item.name.toLowerCase().startsWith(searchQuery.toLowerCase()) ||
      item.searchTerms.some(term => term.toLowerCase().startsWith(searchQuery.toLowerCase()))
    );
    if (partialMatch) return partialMatch;
    
    // Then check if query is contained in any term
    return searchSuggestions.find(item =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.searchTerms.some(term => term.toLowerCase().includes(searchQuery.toLowerCase()))
    ) || null;
  };

  // Handle search for any query - redirect to appropriate page based on keywords
  const handleProductSearch = () => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return;
    
    // Check if query contains category keywords - more specific ones first
    const categoryKeywords: {keyword: string; href: string}[] = [
      // More specific first - earring before ring
      { keyword: 'earring', href: '/earrings' },
      { keyword: 'earing', href: '/earrings' },
      { keyword: 'necklace', href: '/necklaces' },
      { keyword: 'necklac', href: '/necklaces' },
      { keyword: 'mangalsutra', href: '/mangalsutra' },
      { keyword: 'mangal', href: '/mangalsutra' },
      { keyword: 'bracelet', href: '/bracelets' },
      // Ring last since it's shortest
      { keyword: 'ring', href: '/rings' },
    ];
    
    // Find matching category
    for (const cat of categoryKeywords) {
      if (query.includes(cat.keyword)) {
        saveToSearchHistory(searchQuery, cat.href);
        router.push(cat.href);
        setSearchQuery('');
        setShowSearchResults(false);
        return;
      }
    }
    
    // Check exact and partial matches first
    const match = getFirstMatch();
    if (match) {
      saveToSearchHistory(query, match.href);
      handleSearchClick(match.href);
    } else {
      // For other searches, redirect to Allcollection with search query
      saveToSearchHistory(searchQuery, `/Allcollection?search=${encodeURIComponent(query)}`);
      router.push(`/Allcollection?search=${encodeURIComponent(query)}`);
      setSearchQuery('');
      setShowSearchResults(false);
    }
  };

  // Handle search result click
  const handleSearchClick = (href: string, query?: string) => {
    if (query) {
      saveToSearchHistory(query, href);
    }
    router.push(href);
    setSearchQuery('');
    setShowSearchResults(false);
  };

  // Close search results when clicking outside

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks: NavLink[] = [
    { name: 'New Arrivals', hasDropdown: false, href: '/new-arrivals' },
    { name: 'Best Seller', hasDropdown: false, href: '/best-seller' },
    { name: 'Tipash Luxe', hasDropdown: true, href: '/premium' },
    { name: 'Categories', hasDropdown: true, href: '/Allcollection' }
  ];

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-background">
      <nav className="relative h-[70px] flex items-center justify-between px-6 bg-background border-b border-foreground/10">
        {/* Logo - Left Side */}
        <div className="flex items-center">
          <Link 
            href="/"
            className="cursor-pointer"
          >
            <Image
              src="/Artboard 1 copy 2.png"
              alt="Tipash Luxuries – Luxury Jewelry Brand"
              width={240}
              height={100}
              priority
              className="h-12 sm:h-14 md:h-18 lg:h-24 xl:h-28 2xl:h-32 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Navigation Links - Center */}
        <div className="hidden md:flex items-center justify-center gap-8 absolute left-1/2 transform -translate-x-1/2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-foreground hover:text-accent-gold transition-colors font-body text-xs uppercase tracking-wider relative"
              onMouseEnter={() => {
                if (link.hasDropdown) {
                  setActiveDropdown(link.name);
                }
              }}
            >
              {link.name}
              {link.hasDropdown && (
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-gold"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: activeDropdown === link.name ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Icons - Right Side */}
        <div className="flex items-center gap-1 md:gap-4">
          {/* Icons wrapper with margin on mobile */}
          <div className="flex items-center gap-1 md:gap-4 mt-4 md:mt-0">
          {/* Search Section */}
          <div className="relative hidden md:block" ref={searchRef}>
            <input
              type="text"
              placeholder="Search for jewelry..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(e.target.value.length > 0);
              }}
              onFocus={() => {
                setShowSearchResults(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleProductSearch();
                }
              }}
              className="pl-10 pr-12 py-2 rounded-lg text-sm w-48 lg:w-64 transition-all outline-none"
              style={{ 
                backgroundColor: '#f6f3e5', 
                borderColor: '#723c1a',
                color: '#723c1a'
              }}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            
            {/* Search Button */}
            <button
              onClick={handleProductSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[#723c1a10] transition-colors"
            >
              <Search className="w-4 h-4" style={{ color: '#723c1a' }} />
            </button>
            
            {/* Search Suggestions Dropdown */}
            {showSearchResults && (
              <div 
                className="absolute top-full mt-2 left-0 w-80 rounded-xl shadow-xl border z-50 max-h-96 overflow-y-auto"
                style={{ backgroundColor: '#f6f3e5', borderColor: '#723c1a' }}
              >
                {searchQuery.trim() === '' && searchHistory.length > 0 ? (
                  /* Show Search History */
                  <>
                    <div className="px-4 py-2 flex items-center justify-between" style={{ borderColor: '#723c1a20' }}>
                      <span className="text-xs font-semibold uppercase" style={{ color: '#723c1a80' }}>Recent Searches</span>
                      <button 
                        onClick={clearSearchHistory}
                        className="text-xs hover:underline"
                        style={{ color: '#723c1a' }}
                      >
                        Clear History
                      </button>
                    </div>
                    {searchHistory.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => handleSearchClick(item.href)}
                        className="w-full px-4 py-2 text-left hover:bg-[#723c1a10] flex items-center gap-3 transition-colors"
                      >
                        <Search className="w-4 h-4" style={{ color: '#723c1a60' }} />
                        <span style={{ color: '#723c1a' }}>{item.query}</span>
                      </button>
                    ))}
                  </>
                ) : filteredSuggestions.length > 0 ? (
                  /* Show Search Suggestions */
                  filteredSuggestions.map((item, index) => (
                    <div key={index} className="border-b" style={{ borderColor: '#723c1a20' }}>
                      {/* Main Category */}
                      <button
                        onClick={() => {
                          saveToSearchHistory(item.name, item.href);
                          handleSearchClick(item.href);
                        }}
                        className="w-full px-4 py-3 text-left flex items-center justify-between group hover:bg-[#723c1a10] transition-colors"
                      >
                        <span className="font-semibold" style={{ color: '#723c1a' }}>{item.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ color: '#f6f3e5', backgroundColor: '#723c1a' }}>{item.category}</span>
                      </button>
                      {/* Type Links */}
                      {item.types.length > 0 && (
                        <div className="px-4 py-3 flex flex-wrap gap-2" style={{ backgroundColor: '#723c1a08' }}>
                          {item.types.map((type, typeIndex) => (
                            <button
                              key={typeIndex}
                              onClick={() => {
                                saveToSearchHistory(type.name, type.href);
                                handleSearchClick(type.href);
                              }}
                              className="text-xs px-3 py-1.5 rounded-full transition-colors"
                              style={{ color: '#723c1a', backgroundColor: '#f6f3e5', border: '1px solid #723c1a40' }}
                            >
                              {type.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  /* No Results */
                  <div className="px-4 py-6 text-center" style={{ color: '#723c1a80' }}>
                    No results found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Wishlist Icon */}
          <Link href="/wishlist" className="p-1 md:p-1.5 hover:text-accent-gold transition-colors">
            <Heart className="w-5 h-5" />
          </Link>

          {/* Premium Icon */}
          <Link href="/premium/chat" className="p-1 md:p-1.5 hover:text-accent-gold transition-colors group">
            <Crown className="w-5 h-5 text-amber-500 group-hover:text-amber-400" />
          </Link>

          {/* Cart Icon */}
          <Link href="/cart" className="p-1 md:p-1.5 hover:text-accent-gold transition-colors relative">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent-gold text-background text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
          {loading ? (
            <div className="p-1.5">
              <div className="w-5 h-5 rounded-full border-2 border-amber-900 border-t-transparent animate-spin" />
            </div>
          ) : user ? (
            <div className="relative" ref={userMenuRef}>
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="p-1 md:p-1.5 hover:text-accent-gold transition-colors flex items-center gap-1 md:gap-2"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#f6f3e5' }}>
                  <User className="w-4 h-4 text-amber-900" />
                </div>
                <span className="hidden md:block text-sm font-medium text-amber-900">
                  {user.user_metadata?.name || user.email?.split('@')[0]}
                </span>
              </button>
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50"
                  >
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="font-medium text-gray-900">{user.user_metadata?.name || 'User'}</p>
                      <p className="text-sm text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/profile"
                      className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-amber-50 hover:text-amber-900 transition"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <User className="w-4 h-4" />
                      My Profile
                    </Link>
                    {/* Notification Permission */}
                    <div className="px-4 py-2">
                      <NotificationPermission variant="inline" />
                    </div>
                    <Link
                      href="/orders"
                      className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-amber-50 hover:text-amber-900 transition"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <Package className="w-4 h-4" />
                      My Orders
                    </Link>
                    <Link
                      href="/wishlist"
                      className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-amber-50 hover:text-amber-900 transition"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <Heart className="w-4 h-4" />
                      My Wishlist
                    </Link>
                    <Link
                      href="/profile?tab=settings"
                      className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-amber-50 hover:text-amber-900 transition"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                    <div className="border-t border-gray-100 mt-2 pt-2">
                      <button
                        className="flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition w-full"
                        onClick={() => {
                          handleSignOut();
                          setShowUserMenu(false);
                        }}
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {/* Sign In Button - Desktop Only */}
              <Link href="/signin" className="hidden md:inline-flex px-3 py-1.5 bg-[#723c1a] text-white rounded-full text-xs font-medium hover:bg-[#5a2f15] transition">
                Sign In
              </Link>
              {/* Sign In Button - Mobile Only (replaces user icon) */}
              <Link href="/signin" className="md:hidden">
                <span className="px-3 py-1.5 bg-[#723c1a] text-white rounded-full text-xs font-medium hover:bg-[#5a2f15] transition whitespace-nowrap">
                  Sign In
                </span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          </div>
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 hover:text-accent-gold transition-colors touch-manipulation"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </nav>

      {/* Dropdown Menus */}
      {activeDropdown === 'Categories' && (
        <div 
          className="absolute top-[70px] left-0 right-0 bg-white shadow-lg border-t border-gray-100 z-50"
          onMouseLeave={() => setActiveDropdown(null)}
        >
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="grid grid-cols-2 gap-6">
              {/* Western Section with Video Background */}
              <div className="relative rounded-xl overflow-hidden h-64">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                >
                  <source src="/banner video/6837062-uhd_3840_2160_25fps.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-4">
                  <h3 className="font-serif text-white text-2xl mb-3">Western</h3>
                  <div className="border-t border-white/30 mb-2"></div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <Link href="/collections/western" className="text-white/90 text-xs hover:text-white hover:underline">Western Collection</Link>
                    <Link href="/rings?type=solitaire" className="text-white/90 text-xs hover:text-white hover:underline">Solitaire</Link>
                    <Link href="/rings?type=statement" className="text-white/90 text-xs hover:text-white hover:underline">Statement</Link>
                    <Link href="/rings?type=stackable" className="text-white/90 text-xs hover:text-white hover:underline">Stackable</Link>
                    <Link href="/necklaces?type=pendant" className="text-white/90 text-xs hover:text-white hover:underline">Pendant</Link>
                    <Link href="/necklaces?type=chain" className="text-white/90 text-xs hover:text-white hover:underline">Chain</Link>
                    <Link href="/bracelets?type=tennis" className="text-white/90 text-xs hover:text-white hover:underline">Tennis</Link>
                    <Link href="/earrings?type=hoops" className="text-white/90 text-xs hover:text-white hover:underline">Hoops</Link>
                  </div>
                </div>
              </div>

              {/* Indian Section with Video Background */}
              <div className="relative rounded-xl overflow-hidden h-64">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                >
                  <source src="/banner video/6263485-uhd_3840_2160_25fps.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-4">
                  <h3 className="font-serif text-white text-2xl mb-3">Indian</h3>
                  <div className="border-t border-white/30 mb-2"></div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <Link href="/collections/indian" className="text-white/90 text-xs hover:text-white hover:underline">Indian Collection</Link>
                    <Link href="/earrings?type=jhumka" className="text-white/90 text-xs hover:text-white hover:underline">Jhumka</Link>
                    <Link href="/earrings?type=hangings" className="text-white/90 text-xs hover:text-white hover:underline">Hangings</Link>
                    <Link href="/necklaces?type=meenakari" className="text-white/90 text-xs hover:text-white hover:underline">Meenakari</Link>
                    <Link href="/necklaces?type=kundan" className="text-white/90 text-xs hover:text-white hover:underline">Kundan</Link>
                    <Link href="/necklaces?type=pearl" className="text-white/90 text-xs hover:text-white hover:underline">Pearl</Link>
                    <Link href="/mangalsutra?type=traditional" className="text-white/90 text-xs hover:text-white hover:underline">Mangalsutra</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeDropdown === 'Tipash Luxe' && (
        <div 
          className="absolute top-[70px] left-0 right-0 bg-white shadow-lg border-t border-gray-100 z-50"
          onMouseLeave={() => setActiveDropdown(null)}
        >
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="grid grid-cols-3 gap-8">
              <div>
                <h3 className="font-serif text-amber-900 mb-4">Bridal Collection</h3>
                <ul className="space-y-2">
                  <li><Link href="/collections/bridal" className="text-sm text-gray-600 hover:text-amber-700">Wedding Sets</Link></li>
                  <li><Link href="/collections/bridal" className="text-sm text-gray-600 hover:text-amber-700">Maang Tikka</Link></li>
                  <li><Link href="/collections/bridal" className="text-sm text-gray-600 hover:text-amber-700">Nath</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-serif text-amber-900 mb-4">Luxury Collection</h3>
                <ul className="space-y-2">
                  <li><Link href="/collections/luxury" className="text-sm text-gray-600 hover:text-amber-700">Diamond</Link></li>
                  <li><Link href="/collections/luxury" className="text-sm text-gray-600 hover:text-amber-700">Platinum</Link></li>
                  <li><Link href="/collections/luxury" className="text-sm text-gray-600 hover:text-amber-700">Gold</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-serif text-amber-900 mb-4">Gift Collection</h3>
                <ul className="space-y-2">
                  <li><Link href="/collections/gifts" className="text-sm text-gray-600 hover:text-amber-700">Anniversary</Link></li>
                  <li><Link href="/collections/gifts" className="text-sm text-gray-600 hover:text-amber-700">Birthday</Link></li>
                  <li><Link href="/collections/gifts" className="text-sm text-gray-600 hover:text-amber-700">Festive</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-[70px] left-0 right-0 bg-white shadow-lg z-50 max-h-[80vh] overflow-y-auto">
          <div className="px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <div key={link.name}>
                {link.name === 'Categories' ? (
                  <>
                    <button
                      onClick={() => setMobileSubmenu(mobileSubmenu === 'categories' ? null : 'categories')}
                      className="flex items-center justify-between w-full py-3 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors font-medium"
                    >
                      {link.name}
                      <ChevronDown className={`w-4 h-4 transition-transform ${mobileSubmenu === 'categories' ? 'rotate-180' : ''}`} />
                    </button>
                    {mobileSubmenu === 'categories' && (
                      <div className="ml-4 mt-2 space-y-2 border-l-2 border-amber-200 pl-4">
                        {/* Western Subcategory */}
                        <button
                          onClick={() => { setShowWestern(!showWestern); setShowIndian(false); }}
                          className="flex items-center justify-between w-full py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                        >
                          Western
                          <ChevronDown className={`w-3 h-3 transition-transform ${showWestern ? 'rotate-180' : ''}`} />
                        </button>
                        {showWestern && (
                          <div className="ml-4 mt-1 space-y-1 border-l border-amber-100 pl-3">
                            <Link href="/collections/western" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowWestern(false); }}>All Western</Link>
                            <Link href="/rings?type=solitaire" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowWestern(false); }}>Solitaire</Link>
                            <Link href="/rings?type=statement" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowWestern(false); }}>Statement</Link>
                            <Link href="/rings?type=stackable" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowWestern(false); }}>Stackable</Link>
                            <Link href="/necklaces?type=pendant" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowWestern(false); }}>Pendant</Link>
                            <Link href="/necklaces?type=chain" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowWestern(false); }}>Chain</Link>
                            <Link href="/bracelets?type=tennis" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowWestern(false); }}>Tennis</Link>
                            <Link href="/earrings?type=hoops" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowWestern(false); }}>Hoops</Link>
                          </div>
                        )}
                        {/* Indian Subcategory */}
                        <button
                          onClick={() => { setShowIndian(!showIndian); setShowWestern(false); }}
                          className="flex items-center justify-between w-full py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                        >
                          Indian
                          <ChevronDown className={`w-3 h-3 transition-transform ${showIndian ? 'rotate-180' : ''}`} />
                        </button>
                        {showIndian && (
                          <div className="ml-4 mt-1 space-y-1 border-l border-amber-100 pl-3">
                            <Link href="/collections/indian" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowIndian(false); }}>All Indian</Link>
                            <Link href="/earrings?type=jhumka" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowIndian(false); }}>Jhumka</Link>
                            <Link href="/earrings?type=hangings" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowIndian(false); }}>Hangings</Link>
                            <Link href="/necklaces?type=meenakari" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowIndian(false); }}>Meenakari</Link>
                            <Link href="/necklaces?type=kundan" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowIndian(false); }}>Kundan</Link>
                            <Link href="/necklaces?type=pearl" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowIndian(false); }}>Pearl</Link>
                            <Link href="/mangalsutra?type=traditional" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-amber-700" onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); setShowIndian(false); }}>Mangalsutra</Link>
                          </div>
                        )}
                        <Link
                          href="/rings"
                          className="block py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); }}
                        >
                          Rings
                        </Link>
                        <Link
                          href="/necklaces"
                          className="block py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); }}
                        >
                          Necklaces
                        </Link>
                        <Link
                          href="/earrings"
                          className="block py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); }}
                        >
                          Earrings
                        </Link>
                        <Link
                          href="/bracelets"
                          className="block py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); }}
                        >
                          Bracelets
                        </Link>
                        <Link
                          href="/mangalsutra"
                          className="block py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); }}
                        >
                          Mangalsutra
                        </Link>
                      </div>
                    )}
                  </>
                ) : link.name === 'Tipash Luxe' ? (
                  <>
                    <button
                      onClick={() => setMobileSubmenu(mobileSubmenu === 'tipash-luxe' ? null : 'tipash-luxe')}
                      className="flex items-center justify-between w-full py-3 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors font-medium"
                    >
                      {link.name}
                      <ChevronDown className={`w-4 h-4 transition-transform ${mobileSubmenu === 'tipash-luxe' ? 'rotate-180' : ''}`} />
                    </button>
                    {mobileSubmenu === 'tipash-luxe' && (
                      <div className="ml-4 mt-2 space-y-2 border-l-2 border-amber-200 pl-4">
                        <Link
                          href="/premium"
                          className="block py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); }}
                        >
                          Premium Membership
                        </Link>
                        <Link
                          href="/premium/chat"
                          className="block py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); }}
                        >
                          Premium Chat
                        </Link>
                        <Link
                          href="/collections/bridal"
                          className="block py-2 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          onClick={() => { setIsMenuOpen(false); setMobileSubmenu(null); }}
                        >
                          Bridal Collection
                        </Link>
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={link.href}
                    className="block py-3 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                )}
              </div>
            ))}
            <div className="pt-3 border-t border-gray-100 space-y-1">
              <Link 
                href="/cart" 
                className="flex items-center gap-3 py-3 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <ShoppingCart className="w-5 h-5" />
                Cart ({cartCount})
              </Link>
              <Link 
                href="/wishlist" 
                className="flex items-center gap-3 py-3 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <Heart className="w-5 h-5" />
                Wishlist
              </Link>
              {user ? (
                <>
                  <Link 
                    href="/profile" 
                    className="flex items-center gap-3 py-3 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <User className="w-5 h-5" />
                    My Profile
                  </Link>
                  <Link 
                    href="/orders" 
                    className="flex items-center gap-3 py-3 px-3 text-gray-700 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Package className="w-5 h-5" />
                    My Orders
                  </Link>
                  <button 
                    onClick={() => { handleSignOut(); setIsMenuOpen(false); }} 
                    className="flex items-center gap-3 py-3 px-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors w-full"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </button>
                </>
              ) : (
                <Link 
                  href="/signin" 
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-amber-700 text-white rounded-lg font-medium hover:bg-amber-800 transition-colors w-full sm:w-auto"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <User className="w-5 h-5" />
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
