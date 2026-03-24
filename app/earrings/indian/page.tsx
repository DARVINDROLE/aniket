'use client';

import { useRef, useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Image from 'next/image';
import Link from 'next/link';

const tabs = ['All', 'Gold', 'Diamond', 'Kundan', 'Jadau'];

const indianEarringsProducts = [
  { id: 251, name: "Kundan Jhumkas", price: "₹1,65,917", image: "/indian/banner/adasd.jpg", category: "Kundan", description: "Traditional Kundan jhumkas" },
  { id: 252, name: "22K Gold Jhumkas", price: "₹2,07,417", image: "/indian/banner/adasd.jpg", category: "Gold", description: "Pure gold jhumkas" },
  { id: 253, name: "Polki Diamond Earrings", price: "₹4,14,917", image: "/indian/banner/adasd.jpg", category: "Diamond", description: "Vintage polki design" },
  { id: 254, name: "Jadau Earrings", price: "₹2,90,417", image: "/indian/banner/adasd.jpg", category: "Jadau", description: "Royal jadau work" },
  { id: 255, name: "Ruby Jadau Earrings", price: "₹2,49,117", image: "/indian/banner/adasd.jpg", category: "Jadau", description: "Ruby jadau design" },
  { id: 256, name: "Gold Filigree Earrings", price: "₹1,24,417", image: "/indian/banner/adasd.jpg", category: "Gold", description: "Orissa filigree" },
  { id: 257, name: "Emerald Kundan Earrings", price: "₹2,90,417", image: "/indian/banner/adasd.jpg", category: "Kundan", description: "Emerald Kundan" },
  { id: 258, name: "Pearl Jadau Earrings", price: "₹2,07,417", image: "/indian/banner/adasd.jpg", category: "Jadau", description: "Pearl embedded jadau" },
  { id: 259, name: "Gold Chandbalis", price: "₹1,57,617", image: "/indian/banner/adasd.jpg", category: "Gold", description: "Traditional chandbalis" },
  { id: 260, name: "Silver Kundan Earrings", price: "₹74,617", image: "/indian/banner/adasd.jpg", category: "Kundan", description: "Silver Kundan" },
];

export default function IndianEarringsPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeTab, setActiveTab] = useState('All');
  const [hoveredProduct, setHoveredProduct] = useState<number | null>(null);

  const filteredProducts = activeTab === 'All' ? indianEarringsProducts : indianEarringsProducts.filter(p => p.category === activeTab);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      {/* Hero Section with Video */}
      <div className="relative h-screen">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover"
          poster="/indian/banner/adasd.jpg"
        >
          <source src="/banner video/6263485-uhd_3840_2160_25fps.mp4" type="video/mp4" />
        </video>
        
        {/* Animated Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/70" />
        
        {/* Animated Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center">
            <p className="text-white/80 text-lg tracking-[0.3em] uppercase mb-4 animate-pulse">Welcome to Tipash Luxuries</p>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-headline text-white uppercase tracking-widest mb-6 drop-shadow-2xl">
              Indian Earrings
            </h1>
            <p className="text-white/90 text-xl md:text-2xl font-light max-w-2xl mx-auto mb-8">
              Discover timeless elegance with our traditional Indian jewelry collection
            </p>
            <div className="flex gap-4 justify-center">
              <Link 
                href="#collection" 
                className="px-8 py-4 bg-[#723c1a] text-white text-lg uppercase tracking-wider rounded-full hover:bg-[#5a2e16] transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              >
                Shop Now
              </Link>
              <Link 
                href="/collections/indian" 
                className="px-8 py-4 border-2 border-white text-white text-lg uppercase tracking-wider rounded-full hover:bg-white hover:text-[#723c1a] transition-all duration-300 hover:scale-105"
              >
                View All
              </Link>
            </div>
          </div>
          
          {/* Scroll Indicator */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2">
              <div className="w-1 h-3 bg-white rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Collection Section */}
      <div id="collection" className="py-20 px-6 bg-gradient-to-b from-[#f6f3e5] to-[#ebe5d5]">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12">
            <p className="text-[#723c1a] tracking-[0.2em] uppercase text-sm mb-2">Exquisite Collection</p>
            <h2 className="text-4xl md:text-5xl font-headline text-[#723c1a] mb-4">Traditional Indian Earrings</h2>
            <div className="w-24 h-1 bg-[#723c1a] mx-auto mb-6" />
            <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
              Explore our exquisite collection of Indian-inspired earrings featuring Kundan, Jadau, and traditional craftsmanship
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-3 rounded-full text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                  activeTab === tab 
                    ? 'bg-[#723c1a] text-white shadow-lg scale-105' 
                    : 'bg-white text-gray-700 hover:bg-[#723c1a] hover:text-white shadow-md'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {filteredProducts.map((product) => (
              <Link 
                key={product.id} 
                href={`/product?id=${product.id}`}
                className="group"
                onMouseEnter={() => setHoveredProduct(product.id)}
                onMouseLeave={() => setHoveredProduct(null)}
              >
                <div className="relative rounded-2xl overflow-hidden bg-white shadow-lg transition-all duration-500 transform hover:-translate-y-2 hover:shadow-2xl">
                  {/* Image Container */}
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image 
                      src={product.image} 
                      alt={product.name} 
                      fill 
                      className={`object-cover transition-transform duration-700 ${hoveredProduct === product.id ? 'scale-110' : 'scale-100'}`}
                    />
                    {/* Overlay on Hover */}
                    <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300 ${hoveredProduct === product.id ? 'opacity-100' : 'opacity-0'}`} />
                    
                    {/* Quick Actions */}
                    <div className={`absolute top-4 right-4 flex flex-col gap-2 transition-all duration-300 ${hoveredProduct === product.id ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}>
                      <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#723c1a] hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>
                      <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#723c1a] hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                      </button>
                    </div>

                    {/* Category Badge */}
                    <div className="absolute top-4 left-4">
                      <span className="px-4 py-1 bg-[#723c1a]/90 text-white text-xs font-medium rounded-full">
                        {product.category}
                      </span>
                    </div>

                    {/* Add to Cart Button */}
                    <div className={`absolute bottom-4 left-4 right-4 transition-all duration-300 ${hoveredProduct === product.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                      <button className="w-full py-3 bg-white text-[#723c1a] font-semibold rounded-full hover:bg-[#723c1a] hover:text-white transition-colors shadow-lg">
                        Add to Cart
                      </button>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <p className="text-xs text-[#723c1a] font-medium uppercase tracking-wider mb-1">{product.category}</p>
                    <h3 className="font-semibold text-gray-800 text-lg mb-2 group-hover:text-[#723c1a] transition-colors">{product.name}</h3>
                    <p className="text-gray-500 text-sm mb-3">{product.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-[#723c1a]">{product.price}</span>
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-sm text-gray-500">4.9</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Load More Button */}
          <div className="text-center mt-12">
            <button className="px-10 py-4 bg-[#723c1a] text-white text-lg uppercase tracking-wider rounded-full hover:bg-[#5a2e16] transition-all duration-300 hover:scale-105 hover:shadow-2xl shadow-lg">
              View All Products
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-2xl hover:bg-[#f6f3e5] transition-colors duration-300">
              <div className="w-16 h-16 bg-[#723c1a]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#723c1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Secure Payment</h3>
              <p className="text-gray-500">100% secure payment with SSL encryption</p>
            </div>
            <div className="text-center p-6 rounded-2xl hover:bg-[#f6f3e5] transition-colors duration-300">
              <div className="w-16 h-16 bg-[#723c1a]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#723c1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Free Shipping</h3>
              <p className="text-gray-500">Free shipping on orders above $500</p>
            </div>
            <div className="text-center p-6 rounded-2xl hover:bg-[#f6f3e5] transition-colors duration-300">
              <div className="w-16 h-16 bg-[#723c1a]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#723c1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Lifetime Warranty</h3>
              <p className="text-gray-500">Lifetime warranty on all jewelry pieces</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
