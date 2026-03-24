'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import { ShoppingCart, Heart, Menu, X } from 'lucide-react';
import { showToast } from '../components/Toast';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';

const newArrivals = [
  {
    id: 1,
    name: "Emerald Diamond Necklace",
    price: 12500,
    image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg",
    category: "Necklaces",
    isNew: true,
  },
  {
    id: 2,
    name: "Ruby Platinum Ring",
    price: 8900,
    image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg",
    category: "Rings",
    isNew: true,
  },
  {
    id: 3,
    name: "Sapphire Earrings Set",
    price: 4500,
    image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg",
    category: "Earrings",
    isNew: true,
  },
  {
    id: 4,
    name: "Pearl Bridal Set",
    price: 15000,
    image: "/banner/NECKLACES/b81c4a24d230d4bfaf26d85a8e2e5100.jpg",
    category: "Sets",
    isNew: true,
  },
  {
    id: 5,
    name: "Gold Charm Bracelet",
    price: 3200,
    image: "/banner/BRACELETES/729d86a9403a14e09d2cacb95bb29bf2.jpg",
    category: "Bracelets",
    isNew: true,
  },
  {
    id: 6,
    name: "Diamond Tennis Bracelet",
    price: 7800,
    image: "/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg",
    category: "Bracelets",
    isNew: true,
  },
  {
    id: 7,
    name: "Tanzanite Pendant",
    price: 5600,
    image: "/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg",
    category: "Pendants",
    isNew: true,
  },
  {
    id: 8,
    name: "Vintage Gold Brooch",
    price: 2900,
    image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg",
    category: "Brooches",
    isNew: true,
  },
];

export default function NewArrivalsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoaded, setIsLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const addToCart = async (product: typeof newArrivals[0]) => {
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

  const addToWishlist = async (product: typeof newArrivals[0]) => {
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
          <source src="/banner video/6263485-uhd_3840_2160_25fps.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-headline text-white uppercase tracking-widest">
            New Arrivals
          </h1>
        </div>
      </div>

      {/* Collection Title */}
      <div className="py-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-headline text-foreground mb-4">
            Our New Arrivals
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover our latest collection of exquisite jewelry pieces. 
            Each piece is crafted with the finest materials and exceptional attention to detail.
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl md:text-3xl font-serif text-center mb-8 text-foreground">
          Latest Additions
        </h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {newArrivals.map((product, index) => (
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
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {/* Animated NEW Badge */}
                <div className="absolute top-3 left-3">
                  <div className="relative inline-flex">
                    {/* Glow effect */}
                    <div className="absolute inset-0 bg-amber-500 blur-lg opacity-60 animate-pulse" />
                    {/* Badge */}
                    <span className="relative bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 bg-[length:200%_100%] text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg animate-shimmer">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                        NEW
                      </span>
                    </span>
                  </div>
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
              <div className="p-4">
                <p className="text-sm text-muted-foreground mb-1">{product.category}</p>
                <h3 className="font-semibold text-lg mb-2 line-clamp-1">{product.name}</h3>
                <p className="text-gold font-bold">{formatPrice(product.price)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
