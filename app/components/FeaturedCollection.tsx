'use client';

import { useCallback, useEffect, useState, useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import useEmblaCarousel from 'embla-carousel-react';
import { Heart, ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { showToast } from './Toast';

const tabs = ['ALL', 'NECKLACES', 'BRACELETS', 'EARRINGS', 'RINGS', 'MENS', 'MANGALSUTRA'];

// Interface for product from database
interface DbProduct {
  id: number;
  name: string;
  price: string;
  image: string;
  category: string;
  description: string;
  created_at?: string;
}

// Convert database product to display format - price in rupees
const transformProduct = (product: DbProduct) => {
  let priceNum = parseFloat(product.price) || 0;
  const priceStr = product.price || '';
  if (priceStr.includes('$')) {
    priceNum = priceNum * 83;
  }
  return {
    id: product.id,
    name: product.name,
    price: Math.round(priceNum),
    category: product.category?.toUpperCase() || 'RINGS',
    image: product.image || '/placeholder.jpg',
    secondaryImage: product.image || '/placeholder.jpg',
  };
};

// Fallback products if database is empty - prices in rupees
const fallbackProducts = [
  { id: 1, name: 'Diamond Halo Ring', price: 207500, category: 'RINGS', image: '/FeaturedCollection/pexels-messina-photo-61078602-11228362.jpg', secondaryImage: '/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg' },
  { id: 2, name: 'Emerald Pendant', price: 149400, category: 'NECKLACES', image: '/FeaturedCollection/pexels-n-voitkevich-8100405.jpg', secondaryImage: '/banner/BRACELETES/8ac174bf6a469130ca48467a5bf34b2d.jpg' },
  { id: 3, name: 'Pearl Earrings', price: 99600, category: 'EARRINGS', image: '/FeaturedCollection/pexels-zeynep-ongel-567494358-34006381.jpg', secondaryImage: '/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg' },
  { id: 4, name: 'Silver Ring', price: 66400, category: 'RINGS', image: '/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg', secondaryImage: '/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg' },
  { id: 5, name: 'Mens Chain', price: 124500, category: 'MENS', image: '/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg', secondaryImage: '/banner/NECKLACES/47045fac10eabd217a292acd5087a41c.jpg' },
  { id: 6, name: 'Mangalsutra', price: 249000, category: 'MANGALSUTRA', image: '/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg', secondaryImage: '/banner/NECKLACES/7419936002a7f8c04ea1e050bf2c12bc.jpg' },
  { id: 7, name: 'Gold Necklace', price: 265600, category: 'NECKLACES', image: '/banner/NECKLACES/b81c4a24d230d4bfaf26d85a8e2e5100.jpg', secondaryImage: '/banner/NECKLACES/c6680c3b94f818f8443983bb02a6f871.jpg' },
  { id: 8, name: 'Diamond Bracelet', price: 232400, category: 'BRACELETS', image: '/banner/BRACELETES/729d86a9403a14e09d2cacb95bb29bf2.jpg', secondaryImage: '/banner/BRACELETES/91651afa20d78c00ae5b684ecacdcd9a.jpg' },
];

type Product = typeof fallbackProducts[0];

// Memoized ProductCard for performance
const ProductCard = memo(function ProductCard({ product, isActive = false, onAddToCart }: { product: Product; isActive?: boolean; onAddToCart?: (product: Product) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="cursor-pointer"
      style={{ 
        pointerEvents: 'auto',
        willChange: 'transform, opacity'
      }}
    >
      <div 
        className="relative aspect-[3/4] overflow-hidden bg-gray-100 mb-3 rounded-lg"
        style={{
          transform: isActive ? 'scale(1) translateZ(0)' : 'scale(0.92) translateZ(0)',
          opacity: isActive ? 1 : 0.7,
          zIndex: isActive ? 10 : 1,
          transition: 'transform 0.4s ease, opacity 0.4s ease',
        }}
      >
        {/* Image */}
        <div
          className="w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: `url('${product.image}')`,
          }}
        />

        {/* Wishlist */}
        <button 
          className="absolute top-3 right-3 p-2 bg-white/90 rounded-full opacity-0 hover:opacity-100 transition-opacity hover:bg-white"
          style={{ pointerEvents: 'auto' }}
        >
          <Heart className="w-4 h-4 text-gray-900" />
        </button>
      </div>

      {/* Info */}
      <div className="space-y-1">
        <h3 className="font-body text-foreground text-sm font-medium truncate">{product.name}</h3>
        
        {/* Star Rating */}
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className="w-3 h-3 fill-accent-gold text-accent-gold" />
          ))}
        </div>
        
        <p className="font-body text-foreground font-medium">₹{product.price.toLocaleString('en-IN')}</p>
        
        <button 
          className="mt-2 w-full flex items-center justify-center gap-2 px-4 py-2 border border-foreground/30 hover:border-accent-gold hover:text-accent-gold transition-colors font-body text-xs uppercase tracking-wider"
          style={{ pointerEvents: 'auto' }}
          onClick={() => onAddToCart?.(product)}
        >
          <ShoppingCart className="w-4 h-4" />
          Add to Cart
        </button>
      </div>
    </motion.div>
  );
});

export default function FeaturedCollection() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: true,
    align: 'center',
    slidesToScroll: 1,
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const { user } = useAuth();
  
  // Products from database or fallback
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [loading, setLoading] = useState(true);

  // Fetch products from database
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        
        if (data.products && data.products.length > 0) {
          const transformedProducts = data.products.map(transformProduct);
          setProducts(transformedProducts);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProducts();
  }, []);

  // Add to cart function
  const addToCart = async (product: Product) => {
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

  // Memoize filtered products
  const filteredProducts = useMemo(() => 
    activeTab === 'ALL' ? products : products.filter((p) => p.category === activeTab),
    [activeTab, products]
  );

  // Memoize scroll handlers
  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      const selected = emblaApi.selectedScrollSnap();
      setActiveIndex(selected);
    };

    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif text-foreground mb-4">
            Featured Collection
          </h2>
          <p className="text-gray-500 font-body max-w-2xl mx-auto">
            Discover our exquisite collection of handcrafted luxury jewelry, 
            each piece designed to make you feel extraordinary.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-body tracking-wider transition-all ${
                activeTab === tab
                  ? 'bg-foreground text-white'
                  : 'bg-transparent text-gray-500 hover:text-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Products Carousel */}
        <div className="relative">
          <div ref={emblaRef} className="overflow-hidden">
            <div className="flex gap-4">
              {filteredProducts.map((product, index) => (
                <div
                  key={`${product.id}-${index}`}
                  className="flex-[0_0_70%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0"
                >
                  <ProductCard
                    product={product}
                    isActive={index === activeIndex}
                    onAddToCart={addToCart}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={scrollPrev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors z-10"
            aria-label="Previous slide"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors z-10"
            aria-label="Next slide"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>

        {/* View All Link */}
        <div className="text-center mt-8">
          <a 
            href="/Allcollection" 
            className="inline-flex items-center gap-2 text-foreground hover:text-accent-gold transition-colors font-body text-sm tracking-wider uppercase"
          >
            View All Collections
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
