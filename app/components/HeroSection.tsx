'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

const bannerImages = [
  '/sliding banner/29dc751caa2eed0a2e2cd3c2fa568fbb.jpg',
  '/sliding banner/b72d6eb7e60d7c752746b30bb716fb1a.jpg',
  '/sliding banner/dsds.jpg',
  '/sliding banner/sdas.jpg',
];

// Preload images helper
const preloadImage = (src: string) => {
  if (typeof window !== 'undefined') {
    const img = new window.Image();
    img.src = src;
  }
};

// Preload all banner images on mount
if (typeof window !== 'undefined') {
  bannerImages.forEach((src) => preloadImage(src));
}

export default function HeroSection() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Preload next image when index changes
  const preloadNext = useCallback(() => {
    const nextIndex = (currentImageIndex + 1) % bannerImages.length;
    preloadImage(bannerImages[nextIndex]);
  }, [currentImageIndex]);

  useEffect(() => {
    preloadNext();
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % bannerImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [preloadNext]);
  return (
    <section className="relative h-[60vh] sm:h-screen md:min-h-screen flex items-center overflow-hidden">
      {/* Background Image */}
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundImage: `url('${bannerImages[currentImageIndex]}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
        key={currentImageIndex}
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
      ></motion.div>
      {/* Dark Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/40"></div>

      {/* Content */}
      <div className="relative z-10 w-full h-full">
        {/* Mobile: Stack content vertically */}
        <div className="lg:hidden absolute inset-0 flex flex-col items-center justify-center px-3 sm:px-4 py-16 sm:py-20 text-center pt-20 sm:pt-24">
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="space-y-1 sm:space-y-2"
          >
            <h1 className="text-base sm:text-xl md:text-2xl lg:text-3xl font-headline leading-tight" style={{ color: '#f6f3e5' }}>
              SHINE BOLD<br className="hidden sm:block" /> SHINE TIPASH
            </h1>
            <p className="text-[10px] sm:text-xs md:text-sm font-body text-foreground/80">
              For love or jewellery
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="mt-3 sm:mt-4 space-y-1 sm:space-y-2"
          >
            <p className="text-sm sm:text-lg md:text-xl lg:text-2xl font-headline text-accent-gold">FLAT 50% OFF</p>
            <p className="text-[10px] sm:text-xs font-body text-foreground">Code - NOTLATE</p>
            <button className="inline-flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-1.5 sm:py-2 border border-foreground/30 hover:border-accent-gold transition-colors font-body text-[10px] sm:text-xs text-foreground hover:text-accent-gold group">
              <span>SHOP NOW</span>
              <ArrowRight className="w-2.5 sm:w-3 h-2.5 sm:h-3 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>

        {/* Desktop: Side by side layout */}
        <div className="hidden lg:flex absolute inset-0 items-center justify-between px-8 lg:px-24 max-w-screen-2xl mx-auto w-full">
          {/* Left Content - Title */}
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="space-y-3 md:space-y-4 max-w-2xl"
          >
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-headline leading-tight" style={{ color: '#f6f3e5' }}>
              SHINE BOLD<br className="hidden sm:block" /> SHINE TIPASH
            </h1>
            <p className="text-sm md:text-lg font-body text-foreground/80">
              For love or jewellery
            </p>
          </motion.div>
          {/* Right Content - Promo */}
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-right space-y-3 md:space-y-4"
          >
            <div className="space-y-1">
              <p className="text-lg md:text-2xl lg:text-3xl font-headline text-accent-gold">FLAT 50% OFF</p>
              <p className="text-xs md:text-base font-body text-foreground">Code - NOTLATE</p>
            </div>
            <button className="inline-flex items-center space-x-2 px-4 md:px-6 py-2 border border-foreground/30 hover:border-accent-gold transition-colors font-body text-xs md:text-sm text-foreground hover:text-accent-gold group">
              <span>SHOP NOW</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}