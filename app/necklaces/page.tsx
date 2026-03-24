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

const necklacesCollection = [
  {
    id: 101,
    name: "Diamond Solitaire Pendant",
    price: "₹4,56,500",
    image: "/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg",
    description: "Classic diamond solitaire on a delicate platinum chain",
  },
  {
    id: 102,
    name: "Gold Chain Necklace",
    price: "₹2,32,400",
    image: "/banner/NECKLACES/8a284c94a3b9e0a289faa4ceaecb115c.jpg",
    description: "Elegant 18k gold chain for everyday luxury",
  },
  {
    id: 103,
    name: "Pearl Strand Necklace",
    price: "₹3,48,600",
    image: "/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg",
    description: "Timeless freshwater pearl strand with sophisticated design",
  },
  {
    id: 104,
    name: "Ruby Pendant Necklace",
    price: "₹5,14,600",
    image: "/banner/NECKLACES/47045fac10eabd217a292acd5087a41c.jpg",
    description: "Vibrant ruby pendant with diamond accents",
  },
  {
    id: 105,
    name: "Emerald Tennis Necklace",
    price: "₹10,37,500",
    image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg",
    description: "Stunning emerald tennis necklace in 18k gold",
  },
  {
    id: 106,
    name: "Sapphire Drop Necklace",
    price: "₹7,30,400",
    image: "/banner/NECKLACES/7419936002a7f8c04ea1e050bf2c12bc.jpg",
    description: "Blue sapphire drops with brilliant diamonds",
  },
  {
    id: 107,
    name: "Diamond Choker Necklace",
    price: "₹7,88,500",
    image: "/banner/NECKLACES/b81c4a24d230d4bfaf26d85a8e2e5100.jpg",
    description: "Elegant diamond choker with intricate design",
  },
  {
    id: 108,
    name: "Gold Pendant Necklace",
    price: "₹1,49,400",
    image: "/banner/NECKLACES/c6680c3b94f818f8443983bb02a6f871.jpg",
    description: "Beautiful gold pendant with elegant details",
  },
  {
    id: 109,
    name: "Pearl Pendant Necklace",
    price: "₹1,99,200",
    image: "/banner/NECKLACES/d306e4cba1c9ef1002d3b176a7a5b2b9.jpg",
    description: "Lustrous pearl pendant with classic design",
  },
  {
    id: 110,
    name: "Diamond Layered Necklace",
    price: "₹5,97,600",
    image: "/banner/NECKLACES/d63337339243db99f578a5d812935190.jpg",
    description: "Stunning layered diamond necklace with sparkle",
  },
  {
    id: 111,
    name: "Gold Statement Necklace",
    price: "₹4,81,400",
    image: "/banner/NECKLACES/e5a42ca50f7dcf6bc2a83fa98f1b66c6.jpg",
    description: "Bold gold statement necklace with intricate craftsmanship",
  },
  {
    id: 112,
    name: "Diamond Riviere Necklace",
    price: "₹12,45,000",
    image: "/banner/NECKLACES/ea224a56ac8e5889214e45e832e1b148.jpg",
    description: "Luxurious diamond riviere necklace with graduated diamonds",
  },
  {
    id: 113,
    name: "Gold Chain Pendant",
    price: "₹1,82,600",
    image: "/banner/NECKLACES/ef8b2a16c12a5b2b71b401f2b6d93c6a.jpg",
    description: "Elegant gold chain pendant with timeless design",
  },
  {
    id: 114,
    name: "Diamond Star Necklace",
    price: "₹5,39,500",
    image: "/banner/NECKLACES/f58e0c30f2976e006de447f097218164.jpg",
    description: "Stunning diamond star necklace with brilliant sparkle",
  },
];

type NecklaceProduct = typeof necklacesCollection[0];

export default function NecklacesPage() {
  const [products, setProducts] = useState<NecklaceProduct[]>(necklacesCollection);
  const [loading, setLoading] = useState(true);

  // Fetch products from database on mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        
        if (data.products && data.products.length > 0) {
          // Filter for necklaces category
          const necklaceProducts = data.products
            .filter((p: DbProduct) => p.category?.toLowerCase() === 'necklaces')
            .map(transformProduct);
          
          if (necklaceProducts.length > 0) {
            // Show all products from database (no duplicate filtering)
            setProducts([...necklaceProducts, ...necklacesCollection]);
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
          poster="/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg"
        >
          <source src="/Video BANNER/6995912-uhd_4096_2160_25fps (online-video-cutter.com).mp4" type="video/mp4" />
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
              Necklaces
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
              href="/necklaces/western"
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
            Our Necklaces Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Discover our exquisite range of necklaces, from classic pendants to statement pieces. 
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
            <Link href="/necklaces/western">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/western/banner/ssdsd.jpg"
                  alt="Western Necklaces"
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
            <Link href="/necklaces/indian">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/indian/banner/adasd.jpg"
                  alt="Indian Necklaces"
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
            {products.map((necklace) => (
              <Link href={`/product?id=${necklace.id}`} key={necklace.id}>
                <div
                  className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                >
                  {/* Product Image */}
                  <div className="relative h-72 overflow-hidden">
                    <Image
                      src={necklace.image}
                      alt={necklace.name}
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
                      {necklace.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3">
                      {necklace.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-primary">
                        {necklace.price}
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
