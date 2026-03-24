'use client';

import { useRef, useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart, ArrowRight, Sparkles } from 'lucide-react';

// Interface for product from database
interface DbProduct {
  id: number;
  name: string;
  price: string;
  image: string;
  category: string;
  description: string;
}

// Convert database product to display format
const transformProduct = (product: DbProduct) => ({
  id: product.id,
  name: product.name || 'Unnamed Product',
  price: product.price?.includes('₹') ? product.price : `₹${Math.round(parseFloat(String(product.price).replace(/[^0-9.-]+/g, '')) * 83).toLocaleString('en-IN')}`,
  image: product.image || '/placeholder.jpg',
  description: product.description || 'Beautiful jewelry piece',
});

const braceletsCollection = [
  {
    id: 301,
    name: "Diamond Tennis Bracelet",
    price: "₹7,05,500",
    image: "/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg",
    description: "Classic diamond tennis bracelet with exceptional clarity",
  },
  {
    id: 302,
    name: "Gold Bangle Bracelet",
    price: "₹2,32,400",
    image: "/banner/BRACELETES/8ac174bf6a469130ca48467a5bf34b2d.jpg",
    description: "Elegant gold bangle for everyday luxury",
  },
  {
    id: 303,
    name: "Pearl Bracelet",
    price: "₹1,24,500",
    image: "/banner/BRACELETES/8bb6fba82b78321c591bbfccc0f3a455.jpg",
    description: "Timeless pearl bracelet with sophisticated design",
  },
  {
    id: 304,
    name: "Ruby Charm Bracelet",
    price: "₹3,48,600",
    image: "/banner/BRACELETES/9cd856059344526b6779a951f8db5c65.jpg",
    description: "Vibrant ruby charms with gold chain",
  },
  {
    id: 305,
    name: "Emerald Cuff Bracelet",
    price: "₹5,39,500",
    image: "/banner/BRACELETES/9db862c1eaa0a4dac8c58f63c70ef5ac.jpg",
    description: "Stunning emerald cuff in 18k gold",
  },
  {
    id: 306,
    name: "Sapphire Bracelet",
    price: "₹4,81,400",
    image: "/banner/BRACELETES/68e1164ea252b47856d87343944def1b.jpg",
    description: "Blue sapphire bracelet with brilliant diamonds",
  },
  {
    id: 307,
    name: "Gold Chain Bracelet",
    price: "₹1,82,600",
    image: "/banner/BRACELETES/729d86a9403a14e09d2cacb95bb29bf2.jpg",
    description: "Elegant gold chain bracelet with delicate design",
  },
  {
    id: 308,
    name: "Diamond Cuff Bracelet",
    price: "₹6,47,400",
    image: "/banner/BRACELETES/91651afa20d78c00ae5b684ecacdcd9a.jpg",
    description: "Stunning diamond cuff bracelet with sparkle",
  },
  {
    id: 309,
    name: "Gold Bangle Set",
    price: "₹2,90,500",
    image: "/banner/BRACELETES/8947397d06abf37a9bb3904d1d298f6b.jpg",
    description: "Beautiful set of gold bangles with intricate details",
  },
  {
    id: 310,
    name: "Pearl Tennis Bracelet",
    price: "₹3,73,500",
    image: "/banner/BRACELETES/aa6efa9b82e144937db6e553028a207f.jpg",
    description: "Elegant pearl tennis bracelet with lustrous pearls",
  },
  {
    id: 311,
    name: "Diamond Charm Bracelet",
    price: "₹4,31,600",
    image: "/banner/BRACELETES/aea959249359c6a82d56578fa97309e8.jpg",
    description: "Beautiful diamond charm bracelet with sparkle",
  },
  {
    id: 312,
    name: "Gold Cuff Bracelet",
    price: "₹3,15,400",
    image: "/banner/BRACELETES/b1579442b52c475817b234a2ca7fa4a6.jpg",
    description: "Elegant gold cuff with modern design",
  },
  {
    id: 313,
    name: "Diamond Bangle",
    price: "₹5,14,600",
    image: "/banner/BRACELETES/cef5bc9ab2e80cf31b644a9333c72f71.jpg",
    description: "Stunning diamond bangle with brilliant sparkle",
  },
  {
    id: 314,
    name: "Gold Rope Bracelet",
    price: "₹1,57,700",
    image: "/banner/BRACELETES/f502c1a39fc3cb0085b851980d591b70.jpg",
    description: "Classic gold rope bracelet with elegant twist",
  },
];

type BraceletProduct = typeof braceletsCollection[0];

export default function BraceletsPage() {
  const [products, setProducts] = useState<BraceletProduct[]>(braceletsCollection);
  const [loading, setLoading] = useState(true);

  // Fetch products from database on mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        
        if (data.products && data.products.length > 0) {
          // Filter for bracelets category
          const braceletProducts = data.products
            .filter((p: DbProduct) => p.category?.toLowerCase() === 'bracelets')
            .map(transformProduct);
          
          if (braceletProducts.length > 0) {
            // Show all products from database (no duplicate filtering)
            setProducts([...braceletProducts, ...braceletsCollection]);
          }
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      {/* Hero Banner with Video */}
      <div className="relative min-h-[60vh] md:min-h-screen overflow-hidden">
        {/* Video Background */}
        <video
          ref={useRef<HTMLVideoElement>(null)}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          poster="/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg"
        >
          <source src="/Video BANNER/6995919-uhd_4096_2160_25fps.mp4" type="video/mp4" />
        </video>
        
        {/* Professional Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
        
        {/* Content Container */}
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6">
          {/* Tagline */}
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span className="text-amber-400 text-sm tracking-[0.3em] uppercase font-medium">
              Premium Collection
            </span>
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          
          {/* Main Title */}
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-headline text-white uppercase tracking-wider mb-4 md:mb-6 text-center">
            <span className="block bg-gradient-to-b from-white via-white to-amber-200 bg-clip-text text-transparent">
              Bracelets
            </span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-white/90 text-base md:text-xl lg:text-2xl font-light max-w-2xl text-center mb-6 md:mb-8 leading-relaxed px-4">
            Discover timeless elegance and exceptional craftsmanship in every piece
          </p>
          
          {/* Decorative Line */}
          <div className="w-24 h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 mb-8" />
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link 
              href="#collection"
              className="group px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/30 flex items-center gap-2"
            >
              Shop Collection
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              href="/bracelets/western"
              className="px-8 py-4 border-2 border-white/30 hover:border-white text-white font-medium rounded-full transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
            >
              Explore Styles
            </Link>
          </div>
          
          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
              <div className="w-1.5 h-3 bg-white/70 rounded-full mt-2 animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Collection Title */}
      <div id="collection" className="py-16 px-6 bg-gradient-to-b from-background to-[#f6f3e5]">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-headline text-foreground mb-4">
            Our Bracelets Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Discover our exquisite range of bracelets, from classic tennis bracelets to statement pieces. 
            Each piece is crafted with the finest materials and exceptional attention to detail.
          </p>
        </div>
      </div>

      {/* Shop by Style */}
      <div className="py-8 px-6 bg-[#f6f3e5]">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-2xl font-headline text-[#723c1a] text-center mb-6">
            Shop by Style
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/bracelets/western">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/western/banner/ssdsd.jpg"
                  alt="Western Bracelets"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-headline text-white uppercase tracking-widest">
                    Western
                  </span>
                </div>
              </div>
            </Link>
            <Link href="/bracelets/indian">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/indian/banner/adasd.jpg"
                  alt="Indian Bracelets"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-headline text-white uppercase tracking-widest">
                    Indian
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="py-8 px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((bracelet) => (
              <Link href={`/product?id=${bracelet.id}`} key={bracelet.id}>
                <div
                  className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                >
                  {/* Product Image */}
                  <div className="relative h-72 overflow-hidden">
                    <Image
                      src={bracelet.image}
                      alt={bracelet.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                    
                    {/* Quick Action Buttons */}
                    <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors" title="Add to Wishlist">
                        <Heart className="w-4 h-4 text-[#723c1a]" />
                      </button>
                      <button className="px-4 py-2 bg-[#723c1a] text-white text-xs uppercase tracking-wider rounded hover:bg-[#5a2e16] transition-colors flex items-center gap-2">
                        <ShoppingCart className="w-4 h-4" />
                        Add to Cart
                      </button>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-6">
                    <h3 className="text-xl font-headline text-foreground mb-2">
                      {bracelet.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3">
                      {bracelet.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-primary">
                        {bracelet.price}
                      </p>
                      <button className="px-4 py-2 bg-[#723c1a] text-white text-sm uppercase tracking-wider rounded hover:bg-[#5a2e16] transition-colors">
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
