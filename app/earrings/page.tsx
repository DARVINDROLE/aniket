'use client';

import { useRef, useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart, ArrowRight, Sparkles } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  price: string;
  image: string;
  category: string;
  description: string;
}

const earringsCollection = [
  {
    id: 201,
    name: "Diamond Stud Earrings",
    price: "₹2,07,500",
    image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg",
    description: "Classic diamond studs with exceptional clarity",
    category: "earrings",
  },
  {
    id: 202,
    name: "Gold Hoop Earrings",
    price: "₹1,49,400",
    image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg",
    description: "Elegant gold hoops for everyday luxury",
    category: "earrings",
  },
  {
    id: 203,
    name: "Pearl Drop Earrings",
    price: "₹99,600",
    image: "/banner/EARRINGS/66be4e341ad3ac865210c12e36cfa0de.jpg",
    description: "Timeless pearl drops with sophisticated design",
    category: "earrings",
  },
  {
    id: 204,
    name: "Ruby Cluster Earrings",
    price: "₹2,65,600",
    image: "/banner/EARRINGS/5033346799897bc9bee963947d6fc1ab.jpg",
    description: "Vibrant ruby clusters with diamond accents",
    category: "earrings",
  },
  {
    id: 205,
    name: "Emerald Tear Drops",
    price: "₹3,73,500",
    image: "/banner/EARRINGS/ab226bf421a23c23885593c75c3d1a95.jpg",
    description: "Stunning emerald teardrops in 18k gold",
    category: "earrings",
  },
  {
    id: 206,
    name: "Sapphire Halo Earrings",
    price: "₹3,15,400",
    image: "/banner/EARRINGS/ab795860c7ca5f831e3c74fe9db89343.jpg",
    description: "Blue sapphire halos with brilliant diamonds",
    category: "earrings",
  },
  {
    id: 207,
    name: "Diamond Halo Earrings",
    price: "₹3,48,600",
    image: "/banner/EARRINGS/b87581a9ed3651220ce7e646edb3dd48.jpg",
    description: "Brilliant diamond halo earrings with sparkle",
    category: "earrings",
  },
  {
    id: 208,
    name: "Gold Stud Earrings",
    price: "₹70,550",
    image: "/banner/EARRINGS/ccf1f625262a71e49cc2a056d77967f3.jpg",
    description: "Classic gold stud earrings for everyday elegance",
    category: "earrings",
  },
  {
    id: 209,
    name: "Pearl Drop Earrings",
    price: "₹1,49,400",
    image: "/banner/EARRINGS/cd1d89b904562622f780e196b7743af5.jpg",
    description: "Timeless pearl drop earrings with lustrous pearls",
    category: "earrings",
  },
  {
    id: 210,
    name: "Diamond Cluster Earrings",
    price: "₹3,98,400",
    image: "/banner/EARRINGS/d7986d356e8b7d7200c0e26e88449c59.jpg",
    description: "Stunning diamond cluster earrings with brilliant sparkle",
    category: "earrings",
  },
  {
    id: 211,
    name: "Gold Hoop Earrings",
    price: "₹1,24,500",
    image: "/banner/EARRINGS/e22e2626fe24bb2fadcf7df498d22177.jpg",
    description: "Classic gold hoop earrings with modern design",
    category: "earrings",
  },
];

// Default earrings products function
const getDefaultProducts = (): Product[] => earringsCollection;

export default function EarringsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const getDefaultProducts = (): Product[] => earringsCollection;

  // Fetch products from database on mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        
        if (data.products && data.products.length > 0) {
          // Filter for earrings category
          const earringsProducts = data.products
            .filter((p: Product) => p.category?.toLowerCase() === 'earrings')
            .map((p: Product) => ({
              id: p.id,
              name: p.name || 'Unnamed Product',
              price: p.price?.includes('₹') ? p.price : `₹${Math.round(parseFloat(String(p.price).replace(/[^0-9.-]+/g, '')) * 83).toLocaleString('en-IN')}`,
              image: p.image || '/placeholder.jpg',
              description: p.description || 'Beautiful jewelry piece',
              category: p.category || 'earrings'
            }));
          
          if (earringsProducts.length > 0) {
            setProducts([...earringsProducts, ...getDefaultProducts()]);
          } else {
            setProducts(getDefaultProducts());
          }
        } else {
          setProducts(getDefaultProducts());
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts(getDefaultProducts());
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
          poster="/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg"
        >
          <source src="/Video BANNER/4974429-uhd_4096_2160_25fps.mp4" type="video/mp4" />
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
              Earrings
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
              href="/earrings/western"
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
            Our Earrings Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Discover our exquisite range of earrings, from classic studs to statement pieces. 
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
            <Link href="/earrings/western">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/western/banner/ssdsd.jpg"
                  alt="Western Earrings"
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
            <Link href="/earrings/indian">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/indian/banner/adasd.jpg"
                  alt="Indian Earrings"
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
            {products.map((earring) => (
              <Link href={`/product?id=${earring.id}`} key={earring.id}>
                <div
                  className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                >
                {/* Product Image */}
                <div className="relative h-72 overflow-hidden">
                  <Image
                    src={earring.image}
                    alt={earring.name}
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
                    {earring.name}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    {earring.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold text-primary">
                      {earring.price}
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
