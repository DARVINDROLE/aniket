'use client';

import { useRef, useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Image from 'next/image';
import Link from 'next/link';

const tabs = ['All', 'Gold', 'Diamond', 'Platinum', 'Gemstone'];

const westernNecklacesProducts = [
  { id: 401, name: "Diamond Pendant Necklace", price: "₹10,78,917", image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg", category: "Diamond", description: "Elegant diamond pendant" },
  { id: 402, name: "Gold Chain Necklace", price: "₹2,07,417", image: "/banner/NECKLACES/b81c4a24d230d4bfaf26d85a8e2e5100.jpg", category: "Gold", description: "Classic gold chain" },
  { id: 403, name: "Pearl Strand Necklace", price: "₹3,32,117", image: "/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg", category: "Gemstone", description: "Freshwater pearls" },
  { id: 404, name: "Diamond Tennis Necklace", price: "₹20,74,917", image: "/banner/NECKLACES/f58e0c30f2976e006de447f097218164.jpg", category: "Diamond", description: "Stunning diamond tennis" },
  { id: 405, name: "Emerald Drop Necklace", price: "₹7,46,917", image: "/banner/NECKLACES/47045fac10eabd217a292acd5087a41c.jpg", category: "Gemstone", description: "Emerald drop pendant" },
  { id: 406, name: "Rose Gold Necklace", price: "₹1,57,617", image: "/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg", category: "Gold", description: "Modern rose gold" },
  { id: 407, name: "Sapphire Statement Necklace", price: "₹13,27,917", image: "/banner/NECKLACES/7419936002a7f8c04ea1e050bf2c12bc.jpg", category: "Gemstone", description: "Blue sapphire statement" },
  { id: 408, name: "Platinum Chain", price: "₹4,14,917", image: "/banner/NECKLACES/c6680c3b94f818f8443983bb02a6f871.jpg", category: "Platinum", description: "Premium platinum" },
];

export default function WesternNecklacesPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeTab, setActiveTab] = useState('All');
  const [hoveredProduct, setHoveredProduct] = useState<number | null>(null);

  const filteredProducts = activeTab === 'All' ? westernNecklacesProducts : westernNecklacesProducts.filter(p => p.category === activeTab);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-screen">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover"
          poster="/western/banner/ssdsd.jpg"
        >
          <source src="/banner video/6837062-uhd_3840_2160_25fps.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/70" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center">
            <p className="text-white/80 text-lg tracking-[0.3em] uppercase mb-4 animate-pulse">Welcome to Tipash Luxuries</p>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-headline text-white uppercase tracking-widest mb-6 drop-shadow-2xl">Western Necklaces</h1>
            <p className="text-white/90 text-xl md:text-2xl font-light max-w-2xl mx-auto mb-8">Discover elegant designs that blend modern sophistication with timeless beauty</p>
            <div className="flex gap-4 justify-center">
              <Link href="#collection" className="px-8 py-4 bg-[#723c1a] text-white text-lg uppercase tracking-wider rounded-full hover:bg-[#5a2e16] transition-all duration-300 hover:scale-105 hover:shadow-2xl">Shop Now</Link>
              <Link href="/collections/western" className="px-8 py-4 border-2 border-white text-white text-lg uppercase tracking-wider rounded-full hover:bg-white hover:text-[#723c1a] transition-all duration-300 hover:scale-105">View All</Link>
            </div>
          </div>
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2"><div className="w-1 h-3 bg-white rounded-full animate-pulse" /></div>
          </div>
        </div>
      </div>

      {/* Collection Section */}
      <div id="collection" className="py-20 px-6 bg-gradient-to-b from-[#f6f3e5] to-[#ebe5d5]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#723c1a] tracking-[0.2em] uppercase text-sm mb-2">Exquisite Collection</p>
            <h2 className="text-4xl md:text-5xl font-headline text-[#723c1a] mb-4">Contemporary Western Necklaces</h2>
            <div className="w-24 h-1 bg-[#723c1a] mx-auto mb-6" />
            <p className="text-muted-foreground text-lg max-w-3xl mx-auto">Explore our stunning collection of Western-inspired necklaces</p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`px-8 py-3 rounded-full text-sm font-medium transition-all duration-300 transform hover:scale-105 ${activeTab === tab ? 'bg-[#723c1a] text-white shadow-lg scale-105' : 'bg-white text-gray-700 hover:bg-[#723c1a] hover:text-white shadow-md'}`}>
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {filteredProducts.map((product) => (
              <Link key={product.id} href={`/product?id=${product.id}`} className="group" onMouseEnter={() => setHoveredProduct(product.id)} onMouseLeave={() => setHoveredProduct(null)}>
                <div className="relative rounded-2xl overflow-hidden bg-white shadow-lg transition-all duration-500 transform hover:-translate-y-2 hover:shadow-2xl">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image src={product.image} alt={product.name} fill className={`object-cover transition-transform duration-700 ${hoveredProduct === product.id ? 'scale-110' : 'scale-100'}`} />
                    <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300 ${hoveredProduct === product.id ? 'opacity-100' : 'opacity-0'}`} />
                    <div className={`absolute top-4 right-4 flex flex-col gap-2 transition-all duration-300 ${hoveredProduct === product.id ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}>
                      <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#723c1a] hover:text-white transition-colors">♥</button>
                      <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#723c1a] hover:text-white transition-colors">↗</button>
                    </div>
                    <div className="absolute top-4 left-4"><span className="px-4 py-1 bg-[#723c1a]/90 text-white text-xs font-medium rounded-full">{product.category}</span></div>
                    <div className={`absolute bottom-4 left-4 right-4 transition-all duration-300 ${hoveredProduct === product.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                      <button className="w-full py-3 bg-white text-[#723c1a] font-semibold rounded-full hover:bg-[#723c1a] hover:text-white transition-colors shadow-lg">Add to Cart</button>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#723c1a] font-medium uppercase tracking-wider mb-1">{product.category}</p>
                    <h3 className="font-semibold text-gray-800 text-lg mb-2 group-hover:text-[#723c1a] transition-colors">{product.name}</h3>
                    <p className="text-gray-500 text-sm mb-3">{product.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-[#723c1a]">{product.price}</span>
                      <div className="flex items-center gap-1"><span className="text-yellow-400">★</span><span className="text-sm text-gray-500">4.9</span></div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-12"><button className="px-10 py-4 bg-[#723c1a] text-white text-lg uppercase tracking-wider rounded-full hover:bg-[#5a2e16] transition-all duration-300 hover:scale-105 hover:shadow-2xl shadow-lg">View All Products</button></div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-2xl hover:bg-[#f6f3e5] transition-colors duration-300">
              <div className="w-16 h-16 bg-[#723c1a]/10 rounded-full flex items-center justify-center mx-auto mb-4"><span className="text-2xl">🔒</span></div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Secure Payment</h3>
              <p className="text-gray-500">100% secure payment with SSL encryption</p>
            </div>
            <div className="text-center p-6 rounded-2xl hover:bg-[#f6f3e5] transition-colors duration-300">
              <div className="w-16 h-16 bg-[#723c1a]/10 rounded-full flex items-center justify-center mx-auto mb-4"><span className="text-2xl">📦</span></div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Free Shipping</h3>
              <p className="text-gray-500">Free shipping on orders above $500</p>
            </div>
            <div className="text-center p-6 rounded-2xl hover:bg-[#f6f3e5] transition-colors duration-300">
              <div className="w-16 h-16 bg-[#723c1a]/10 rounded-full flex items-center justify-center mx-auto mb-4"><span className="text-2xl">✓</span></div>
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
