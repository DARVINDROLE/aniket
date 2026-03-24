'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import { ShoppingCart, Heart } from 'lucide-react';
import { showToast } from '../components/Toast';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';

const bestSellers = [
  {
    id: 1,
    name: "Diamond Solitaire Pendant",
    price: 15000,
    image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg",
    category: "Pendants",
    isBestSeller: true,
    sales: 245,
  },
  {
    id: 2,
    name: "Gold Hoop Earrings",
    price: 2800,
    image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg",
    category: "Earrings",
    isBestSeller: true,
    sales: 189,
  },
  {
    id: 3,
    name: "Platinum Wedding Band",
    price: 4200,
    image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg",
    category: "Rings",
    isBestSeller: true,
    sales: 312,
  },
  {
    id: 4,
    name: "Pearl Strand Necklace",
    price: 8900,
    image: "/banner/NECKLACES/b81c4a24d230d4bfaf26d85a8e2e5100.jpg",
    category: "Necklaces",
    isBestSeller: true,
    sales: 156,
  },
  {
    id: 5,
    name: "Ruby Tennis Bracelet",
    price: 6700,
    image: "/banner/BRACELETES/8ac174bf6a469130ca48467a5bf34b2d.jpg",
    category: "Bracelets",
    isBestSeller: true,
    sales: 98,
  },
  {
    id: 6,
    name: "Sapphire Drop Earrings",
    price: 5400,
    image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg",
    category: "Earrings",
    isBestSeller: true,
    sales: 134,
  },
  {
    id: 7,
    name: "Emerald Halo Ring",
    price: 12500,
    image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg",
    category: "Rings",
    isBestSeller: true,
    sales: 87,
  },
  {
    id: 8,
    name: "Diamond Cluster Necklace",
    price: 22000,
    image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg",
    category: "Necklaces",
    isBestSeller: true,
    sales: 65,
  },
];

export default function BestSellerPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoaded, setIsLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const addToCart = async (product: typeof bestSellers[0]) => {
    if (!user) {
      showToast('Please sign in to add items to cart', 'info');
      router.push('/signin');
      return;
    }

    try {
      const { error } = await supabase.from('cart_items').insert({
        user_id: user.id,
        product_id: product.id.toString(),
        product_name: product.name,
        product_price: product.price.toString(),
        product_image: product.image,
        quantity: 1,
      });

      if (error) throw error;

      showToast(`${product.name} added to cart!`, 'success');
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      console.error('Error adding to cart:', error);
      showToast('Failed to add to cart', 'error');
    }
  };

  const addToWishlist = async (product: typeof bestSellers[0]) => {
    if (!user) {
      showToast('Please sign in to add items to wishlist', 'info');
      router.push('/signin');
      return;
    }

    try {
      const { data: existing } = await supabase
        .from('wishlist_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', product.id.toString())
        .single();

      if (existing) {
        showToast(`${product.name} is already in wishlist!`, 'info');
        return;
      }

      const { error } = await supabase.from('wishlist_items').insert({
        user_id: user.id,
        product_id: product.id.toString(),
        product_name: product.name,
        product_price: product.price.toString(),
        product_image: product.image,
      });

      if (error) throw error;

      showToast(`${product.name} added to wishlist!`, 'success');
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      showToast('Failed to add to wishlist', 'error');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      {/* Video Hero Banner */}
      <div className="relative min-h-screen">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          poster="/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg"
        >
          <source src="/banner video/6837062-uhd_3840_2160_25fps.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-headline text-white uppercase tracking-widest">
            Best Sellers
          </h1>
        </div>
      </div>

      {/* Collection Title */}
      <div className="py-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-headline text-foreground mb-4">
            Our Best Sellers
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover our most loved pieces by customers worldwide. 
            Each piece is crafted with the finest materials and exceptional attention to detail.
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-serif text-center mb-6 sm:mb-8 text-foreground">
          Customer Favorites
        </h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {bestSellers.map((product, index) => (
            <div
              key={product.id}
              className={`group relative bg-card rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
              style={{ transitionDelay: `${index * 100}ms` }}
              onClick={() => router.push(`/product?id=${product.id}`)}
            >
              {/* Image */}
              <div className="relative aspect-[3/4] overflow-hidden">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {/* Best Seller Badge with Animation */}
                <div className="absolute top-3 left-3">
                  <div className="relative">
                    {/* Glow Effect */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-orange-500 rounded-full blur opacity-75 animate-pulse" />
                    <span className="relative flex items-center gap-1 bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                      <svg className="w-3 h-3 animate-spin-slow" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      BESTSELLER
                    </span>
                  </div>
                </div>
                <div className="absolute top-3 right-3 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                  {product.sales}+ sold
                </div>
                
                {/* Quick Actions */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                  <button
                    onClick={() => addToCart(product)}
                    className="p-3 rounded-full transition-colors"
                    style={{ backgroundColor: '#f6f3e5', color: '#723c1a' }}
                    aria-label="Add to cart"
                  >
                    <ShoppingCart size={20} />
                  </button>
                  <button
                    onClick={() => addToWishlist(product)}
                    className="p-3 rounded-full transition-colors"
                    style={{ backgroundColor: '#f6f3e5', color: '#723c1a' }}
                    aria-label="Add to wishlist"
                  >
                    <Heart size={20} />
                  </button>
                </div>
              </div>

              {/* Info */}
              <div className="p-2 sm:p-3 md:p-4">
                <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground mb-0.5 sm:mb-1">{product.category}</p>
                <h3 className="font-semibold text-sm sm:text-base md:text-lg mb-1 sm:mb-2 line-clamp-1">{product.name}</h3>
                <p className="text-gold font-bold text-sm sm:text-base">{formatPrice(product.price)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
