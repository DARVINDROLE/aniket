'use client';

import { useState } from 'react';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { showToast } from '@/app/components/Toast';

const luxuryCollection = [
  {
    id: 1,
    name: "Diamond Solitaire Necklace",
    price: 85000,
    category: "Diamond",
    image: "/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg",
    description: "Exquisite diamond solitaire necklace with premium craftsmanship"
  },
  {
    id: 2,
    name: "22K Gold Bridal Set",
    price: 65000,
    category: "Gold",
    image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg",
    description: "Traditional 22K gold bridal jewelry set"
  },
  {
    id: 3,
    name: "Platinum Diamond Ring",
    price: 45000,
    category: "Platinum",
    image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg",
    description: "Elegant platinum ring with conflict-free diamonds"
  },
  {
    id: 4,
    name: "Kundan Royal Set",
    price: 28000,
    category: "Gold",
    image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg",
    description: "Royal kundan set with polki diamonds"
  },
  {
    id: 5,
    name: "Pearl Heritage Collection",
    price: 18000,
    category: "Pearl",
    image: "/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg",
    description: "Classic pearl jewelry from our heritage collection"
  },
  {
    id: 6,
    name: "Ruby Emerald Parrot Set",
    price: 55000,
    category: "Diamond",
    image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg",
    description: "Stunning ruby and emerald parrot set"
  }
];

export default function LuxuryPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');

  const filteredProducts = activeTab === 'all' 
    ? luxuryCollection 
    : luxuryCollection.filter(p => p.category.toLowerCase() === activeTab);

  const addToCart = async (product: typeof luxuryCollection[0]) => {
    if (!user) {
      showToast('Please sign in to add items to cart', 'info');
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Banner */}
      <div className="relative h-[50vh] md:h-[60vh]">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/banner/pexels-castorlystock-3641059.jpg')" }}
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-headline text-white uppercase tracking-widest">
            Luxury Collection
          </h1>
        </div>
      </div>

      {/* Collection Content */}
      <div className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-headline text-center mb-4">
            Exclusive Luxury Jewelry
          </h2>
          <p className="text-center text-gray-500 mb-8 max-w-2xl mx-auto">
            Discover our finest collection of luxury jewelry crafted with the rarest diamonds, 
            purest gold, and finest platinum
          </p>
          
          {/* Category Tabs */}
          <div className="flex justify-center gap-4 mb-8 flex-wrap">
            {['all', 'diamond', 'gold', 'platinum', 'pearl'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeTab === tab 
                    ? 'bg-[#723c1a] text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div key={product.id} className="group">
                <div className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4">
                  <div 
                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-300"
                    style={{ backgroundImage: `url('${product.image}')` }}
                  />
                  <button className="absolute top-3 right-3 p-2 bg-white/90 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Heart className="w-4 h-4" />
                  </button>
                  <span className="absolute top-3 left-3 bg-[#723c1a] text-white text-xs px-3 py-1 rounded-full">
                    {product.category}
                  </span>
                </div>
                <h3 className="font-medium text-lg">{product.name}</h3>
                <p className="text-gray-500 text-sm mb-2">{product.description}</p>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-lg">₹{product.price.toLocaleString()}</p>
                  <button 
                    onClick={() => addToCart(product)}
                    className="flex items-center gap-2 px-4 py-2 border border-[#723c1a] text-[#723c1a] rounded-lg text-sm hover:bg-[#723c1a] hover:text-white transition-colors"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
