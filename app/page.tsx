'use client';

import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import FeaturedCollection from './components/FeaturedCollection';
import PremiumSlider from './components/PremiumSlider';
import Premium3DCards from './components/Premium3DCards';
import ForEveryYou from './components/ForEveryYou';
import ShopWithConfidence from './components/ShopWithConfidence';
import BlogSection from './components/BlogSection';
import { ShoppingCart, Heart } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';

// Dynamic imports for below-the-fold components to improve initial load time
import dynamic from 'next/dynamic';

const DynamicLuxurySection = dynamic(() => import('./components/LuxurySection'), {
  loading: () => <div className="h-96" />,
  ssr: true,
});

const DynamicVideoSection = dynamic(() => import('./components/VideoSection'), {
  loading: () => <div className="h-screen" />,
  ssr: true,
});

const DynamicFeaturedCollection = dynamic(() => import('./components/FeaturedCollection'), {
  loading: () => <div className="h-96" />,
  ssr: true,
});

const DynamicPremiumSlider = dynamic(() => import('./components/PremiumSlider'), {
  loading: () => <div className="h-96" />,
  ssr: true,
});

const DynamicPremium3DCards = dynamic(() => import('./components/Premium3DCards'), {
  loading: () => <div className="h-96" />,
  ssr: true,
});

const DynamicForEveryYou = dynamic(() => import('./components/ForEveryYou'), {
  loading: () => <div className="h-96" />,
  ssr: true,
});

const DynamicShopWithConfidence = dynamic(() => import('./components/ShopWithConfidence'), {
  loading: () => <div className="h-48" />,
  ssr: true,
});

const DynamicBlogSection = dynamic(() => import('./components/BlogSection'), {
  loading: () => <div className="h-48" />,
  ssr: true,
});

const DynamicFooter = dynamic(() => import('./components/Footer'), {
  loading: () => <div className="h-64" />,
  ssr: true,
});

// Best Seller products data
const bestSellers = [
  { id: 1, name: "Diamond Halo Ring", price: 705500, image: "/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg", sales: 245 },
  { id: 2, name: "Gold Hoop Earrings", price: 149400, image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg", sales: 189 },
  { id: 3, name: "Pearl Drop Earrings", price: 99600, image: "/banner/EARRINGS/66be4e341ad3ac865210c12e36cfa0de.jpg", sales: 312 },
  { id: 4, name: "Ruby Pendant", price: 265600, image: "/banner/NECKLACES/47045fac10eabd217a292acd5087a41c.jpg", sales: 156 },
  { id: 5, name: "Emerald Solitaire", price: 622500, image: "/banner/RINGS/9eed7c4f9a2f90a04b1987049b14bf18.jpg", sales: 98 },
  { id: 6, name: "Sapphire Halo Ring", price: 564400, image: "/banner/RINGS/72cfdc48bc4541ab361167d981da3696.jpg", sales: 134 },
  { id: 7, name: "Platinum Band", price: 373500, image: "/banner/RINGS/2ceb6bff6c01341be5c2f651374f3cde.jpg", sales: 87 },
  { id: 8, name: "Diamond Studs", price: 207500, image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg", sales: 65 },
];

// Best Seller Carousel - Simple horizontal scroll with 5 products visible
function BestSellerCarousel({ products }: { products: typeof bestSellers }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: true,
    align: 'start',
    slidesToScroll: 1,
  });

  // Auto-play functionality
  useEffect(() => {
    if (!emblaApi) return;
    
    const autoplay = setInterval(() => {
      emblaApi.scrollNext();
    }, 3000);
    
    return () => clearInterval(autoplay);
  }, [emblaApi]);

  return (
    <div className="relative">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex-[0_0_20%] min-w-0"
            >
              <div className="relative bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer mx-1">
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 20vw"
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 left-2">
                    <span className="flex items-center gap-1 bg-gradient-to-r from-red-600 to-orange-500 text-white text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                      Best Seller
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-foreground text-xs truncate">{product.name}</h3>
                  <div className="flex items-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg key={star} className="w-2.5 h-2.5 text-accent-gold" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="font-semibold text-foreground text-sm mt-1">₹{product.price.toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <DynamicLuxurySection />
      <DynamicPremiumSlider />
      <DynamicVideoSection />
      
      {/* Best Seller Section - Center Focus Carousel */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-serif text-foreground mb-4">
              Best Seller
            </h2>
            <p className="text-gray-500 font-body max-w-2xl mx-auto">
              Discover our most loved pieces by customers worldwide.
            </p>
          </div>
          
          {/* Center Focus Carousel */}
          <BestSellerCarousel products={bestSellers} />
        </div>
      </section>
      
      <DynamicPremium3DCards />
      <DynamicForEveryYou />
      <DynamicShopWithConfidence />
      <DynamicBlogSection />
      <DynamicFooter />
    </div>
  );
}
