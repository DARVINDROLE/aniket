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

const mangalsutraCollection = [
  {
    id: 401,
    name: "Diamond Mangalsutra",
    price: "₹10,37,500",
    image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg",
    description: "Elegant diamond mangalsutra with exceptional craftsmanship",
  },
  {
    id: 402,
    name: "Gold Traditional Mangalsutra",
    price: "₹4,81,400",
    image: "/banner/NECKLACES/b81c4a24d230d4bfaf26d85a8e2e5100.jpg",
    description: "Classic gold mangalsutra for traditional ceremonies",
  },
  {
    id: 403,
    name: "Pearl Mangalsutra",
    price: "₹3,73,500",
    image: "/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg",
    description: "Timeless pearl mangalsutra with sophisticated design",
  },
  {
    id: 404,
    name: "Ruby Mangalsutra",
    price: "₹6,80,600",
    image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg",
    description: "Vibrant ruby mangalsutra with diamond accents",
  },
  {
    id: 405,
    name: "Emerald Mangalsutra",
    price: "₹8,71,500",
    image: "/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg",
    description: "Stunning emerald mangalsutra in 18k gold",
  },
  {
    id: 406,
    name: "Kundan Mangalsutra",
    price: "₹6,47,400",
    image: "/banner/BRACELETES/8ac174bf6a469130ca48467a5bf34b2d.jpg",
    description: "Traditional Kundan mangalsutra with intricate work",
  },
];

type MangalsutraProduct = typeof mangalsutraCollection[0];

export default function MangalsutraPage() {
  const [products, setProducts] = useState<MangalsutraProduct[]>(mangalsutraCollection);
  const [loading, setLoading] = useState(true);

  // Fetch products from database on mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        
        if (data.products && data.products.length > 0) {
          // Filter for mangalsutra category
          const mangalsutraProducts = data.products
            .filter((p: DbProduct) => p.category?.toLowerCase() === 'mangalsutra')
            .map(transformProduct);
          
          if (mangalsutraProducts.length > 0) {
            // Show all products from database (no duplicate filtering)
            setProducts([...mangalsutraProducts, ...mangalsutraCollection]);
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
          poster="/indian/banner/adasd.jpg"
        >
          <source src="/Video BANNER/6995921-uhd_4096_2160_25fps.mp4" type="video/mp4" />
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
          <h1 className="text-5xl md:text-7xl lg:text-9xl font-headline text-white uppercase tracking-wider mb-6 text-center">
            <span className="block bg-gradient-to-b from-white via-white to-amber-200 bg-clip-text text-transparent">
              Mangalsutra
            </span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-white/90 text-lg md:text-xl lg:text-2xl font-light max-w-2xl text-center mb-8 leading-relaxed">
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
              href="/mangalsutra/western"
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
            Our Mangalsutra Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Discover our exquisite range of mangalsutras, from traditional designs to modern interpretations. 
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
            <Link href="/mangalsutra/western">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/western/banner/ssdsd.jpg"
                  alt="Western Mangalsutra"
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
            <Link href="/mangalsutra/indian">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/indian/banner/adasd.jpg"
                  alt="Indian Mangalsutra"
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
            {products.map((mangalsutra) => (
              <Link href={`/product?id=${mangalsutra.id}`} key={mangalsutra.id}>
                <div
                  className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                >
                  {/* Product Image */}
                  <div className="relative h-72 overflow-hidden">
                    <Image
                      src={mangalsutra.image}
                      alt={mangalsutra.name}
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
                      {mangalsutra.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3">
                      {mangalsutra.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-primary">
                        {mangalsutra.price}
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
