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
  description: string;
  category: string;
}

export default function RingsPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const getDefaultProducts = (): Product[] => [
    {
      id: 1,
      name: "Diamond Engagement Ring",
      price: "₹7,05,500",
      image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg",
      description: "Elegant diamond engagement ring with exceptional craftsmanship",
      category: "rings"
    },
    {
      id: 2,
      name: "Gold Band Ring",
      price: "₹1,49,400",
      image: "/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg",
      description: "Classic gold band for everyday wear",
      category: "rings"
    },
    {
      id: 3,
      name: "Platinum Eternity Ring",
      price: "₹3,73,500",
      image: "/banner/RINGS/2ceb6bff6c01341be5c2f651374f3cde.jpg",
      description: "Timeless platinum eternity ring with diamonds",
      category: "rings"
    },
    {
      id: 4,
      name: "Ruby Statement Ring",
      price: "₹4,31,600",
      image: "/banner/RINGS/7ebcdf626ba9b309c6b8a50c2b93a92a.jpg",
      description: "Vibrant ruby statement ring with gold setting",
      category: "rings"
    },
    {
      id: 5,
      name: "Emerald Solitaire Ring",
      price: "₹6,22,500",
      image: "/banner/RINGS/9eed7c4f9a2f90a04b1987049b14bf18.jpg",
      description: "Stunning emerald solitaire in 18k gold",
      category: "rings"
    },
    {
      id: 6,
      name: "Sapphire Halo Ring",
      price: "₹5,64,400",
      image: "/banner/RINGS/72cfdc48bc4541ab361167d981da3696.jpg",
      description: "Blue sapphire halo ring with diamonds",
      category: "rings"
    },
    {
      id: 7,
      name: "Gold Signet Ring",
      price: "₹1,99,200",
      image: "/banner/RINGS/75f0f98d6480cbc81bd22a5912799e63.jpg",
      description: "Classic gold signet ring with elegant design",
      category: "rings"
    },
    {
      id: 8,
      name: "Diamond Cluster Ring",
      price: "₹4,89,700",
      image: "/banner/RINGS/077ec356ce27b80a00167afcd1e09349.jpg",
      description: "Stunning diamond cluster ring with brilliant sparkle",
      category: "rings"
    },
    {
      id: 9,
      name: "Rose Gold Ring",
      price: "₹2,65,600",
      image: "/banner/RINGS/90f4e3d5959ae7232e6451ce281542d3.jpg",
      description: "Elegant rose gold ring with delicate details",
      category: "rings"
    },
    {
      id: 10,
      name: "Vintage Diamond Ring",
      price: "₹7,38,700",
      image: "/banner/RINGS/6052d290383bd39ad76b329e3855c47d.jpg",
      description: "Vintage-inspired diamond ring with intricate craftsmanship",
      category: "rings"
    },
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/products');
      const data = await response.json();
      
      if (data.products && data.products.length > 0) {
        // Filter products by rings category
        const ringsProducts = data.products.filter((p: Product) => p.category?.toLowerCase() === 'rings');
        
        if (ringsProducts.length > 0) {
          // Convert prices from dollars to INR if needed and ensure all fields exist
          const convertedProducts = ringsProducts.map((p: Product) => ({
            id: p.id,
            name: p.name || 'Unnamed Product',
            price: p.price?.includes('₹') ? p.price : `₹${Math.round(parseFloat(String(p.price).replace(/[^0-9.-]+/g, '')) * 83).toLocaleString('en-IN')}`,
            image: p.image || '/placeholder.jpg',
            description: p.description || 'Beautiful jewelry piece',
            category: p.category || 'rings'
          }));
          setProducts([...convertedProducts, ...getDefaultProducts()]);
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

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      {/* Hero Banner with Video */}
      <div className="relative min-h-[60vh] md:min-h-screen overflow-hidden">
        {/* Video Background */}
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          poster="/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg"
        >
          <source src="/Video BANNER/6262813-uhd_3840_2160_25fps.mp4" type="video/mp4" />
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
              Rings
            </span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-white/90 text-base md:text-xl lg:text-2xl font-light max-w-2xl text-center mb-6 md:mb-8 px-4 leading-relaxed">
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
              href="/rings/western"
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
            Our Rings Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Discover our exquisite range of rings, from engagement rings to statement pieces. 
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
            <Link href="/rings/western">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/western/banner/ssdsd.jpg"
                  alt="Western Rings"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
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
            <Link href="/rings/indian">
              <div className="relative h-48 rounded-lg overflow-hidden cursor-pointer group">
                <Image
                  src="/indian/banner/adasd.jpg"
                  alt="Indian Rings"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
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
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((ring) => (
              <Link href={`/product?id=${ring.id}`} key={ring.id}>
                <div
                  className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                >
                  {/* Product Image */}
                  <div className="relative h-72 overflow-hidden">
                    <Image
                      src={ring.image}
                      alt={ring.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
                      {ring.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3">
                      {ring.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-primary">
                        {ring.price}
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
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
