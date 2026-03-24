'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const products = [
  { id: 1, name: 'Diamond Necklace Set', category: 'Office wear', price: '₹184807', image: '/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg' },
  { id: 2, name: 'Gold Bracelet', category: 'Party wear', price: '₹151807', image: '/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg' },
  { id: 3, name: 'Pearl Earrings', category: 'Indian wear', price: '₹107807', image: '/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg' },
  { id: 4, name: 'Silver Ring', category: 'Casual wear', price: '₹74617', image: '/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg' },
  { id: 5, name: 'Kundan Necklace', category: 'Every day wear', price: '₹290500', image: '/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg' },
  { id: 6, name: 'Polki Earrings', category: 'Office wear', price: '₹232400', image: '/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg' },
  { id: 7, name: 'Gold Chain', category: 'Party wear', price: '₹373500', image: '/banner/NECKLACES/b81c4a24d230d4bfaf26d85a8e2e5100.jpg' },
  { id: 8, name: 'Diamond Bracelet', category: 'Indian wear', price: '₹265600', image: '/banner/BRACELETES/729d86a9403a14e09d2cacb95bb29bf2.jpg' },
  { id: 9, name: 'Platinum Ring', category: 'Casual wear', price: '₹431600', image: '/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg' },
];

export default function PremiumSlider() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: true,
    align: 'center',
    slidesToScroll: 1,
    containScroll: 'trimSnaps',
  });

  const [activeIndex, setActiveIndex] = useState(0);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  // Use embla's select event for center detection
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

  // Auto-scroll every 4 seconds (left to right)
  useEffect(() => {
    if (!emblaApi) return;
    const autoScroll = setInterval(() => {
      emblaApi.scrollNext();
    }, 3000);
    return () => clearInterval(autoScroll);
  }, [emblaApi]);

  // Calculate card position relative to center
  const getCardStyle = (index: number, activeIdx: number, total: number) => {
    // Calculate distance from active card
    let distance = index - activeIdx;
    
    // Handle loop wrap-around
    if (distance > total / 2) distance -= total;
    if (distance < -total / 2) distance += total;
    
    const isActive = distance === 0;
    const isLeft = distance < 0;
    const isRight = distance > 0;
    
    let scale = 1;
    let rotateY = 0;
    let translateX = 0;
    let opacity = 1;
    let zIndex = 10;
    let shadow = '0 20px 50px rgba(0,0,0,0.3)';
    let transformOrigin = 'center center';
    
    if (isActive) {
      // Center card
      scale = 1;
      rotateY = 0;
      translateX = 0;
      opacity = 1;
      zIndex = 20;
      shadow = '0 25px 60px rgba(0,0,0,0.4), 0 10px 20px rgba(0,0,0,0.2)';
      transformOrigin = 'center center';
    } else if (isLeft) {
      // Left side card - exactly as screenshot
      const absDist = Math.abs(distance);
      scale = 0.88;
      rotateY = 25;
      translateX = -40;
      opacity = 0.6;
      zIndex = 9;
      shadow = '0 10px 30px rgba(0,0,0,0.2)';
      transformOrigin = 'right center';
    } else if (isRight) {
      // Right side card - exactly as screenshot
      const absDist = Math.abs(distance);
      scale = 0.88;
      rotateY = -25;
      translateX = 40;
      opacity = 0.6;
      zIndex = 9;
      shadow = '0 10px 30px rgba(0,0,0,0.2)';
      transformOrigin = 'left center';
    } else {
      // Far cards - hide or minimal
      const absDist = Math.abs(distance);
      scale = 0.8;
      rotateY = isLeft ? 30 : -30;
      translateX = isLeft ? -60 : 60;
      opacity = 0.3;
      zIndex = 5;
      shadow = '0 5px 15px rgba(0,0,0,0.1)';
      transformOrigin = isLeft ? 'right center' : 'left center';
    }
    
    return {
      transform: `scale(${scale}) rotateY(${rotateY}deg) translateX(${translateX}px)`,
      opacity,
      zIndex,
      boxShadow: shadow,
      transformOrigin,
      isActive,
    };
  };

  // Products for the slider (no duplication needed)
  const sliderProducts = products;

  return (
    <section className="py-6 md:py-8 bg-[#f6f3e5] overflow-visible" style={{ perspective: '800px' }} data-testid="premium-slider">
      <h2 
        className="text-center text-[#723c1a] text-2xl md:text-3xl font-serif tracking-wide mb-8 md:mb-12"
        data-testid="slider-heading"
      >
        Where to wear
      </h2>

      <div 
        className="relative" 
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div 
          ref={emblaRef}
          className="overflow-visible touch-manipulation"
        >
          <div className="flex" style={{ transformStyle: 'preserve-3d' }}>
            {sliderProducts.map((product, index) => {
              // Calculate active index based on original products array
              const originalIndex = index % products.length;
              const cardStyle = getCardStyle(originalIndex, activeIndex % products.length, products.length);
              
              return (
                <div 
                  key={`${product.id}-${index}`}
                  className="embla__slide flex-[0_0_85%] md:flex-[0_0_50%] lg:flex-[0_0_33.33%] min-w-0"
                  style={{ padding: '0 10px md:20px', pointerEvents: 'auto' }}
                >
                  <div 
                    className={`rounded-2xl overflow-hidden transition-all ${cardStyle.isActive ? '' : ''}`}
                    style={{
                      transform: cardStyle.transform,
                      opacity: cardStyle.opacity,
                      zIndex: cardStyle.zIndex,
                      boxShadow: cardStyle.boxShadow,
                      transformOrigin: cardStyle.transformOrigin,
                      transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease, box-shadow 0.4s ease',
                      backgroundColor: '#1a1a1a',
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'hidden',
                      pointerEvents: 'auto',
                    }}
                  >
                    <div className="relative aspect-[3/4] md:aspect-[3/4]">
                      <div
                        className="w-full h-full bg-cover bg-center"
                        style={{ backgroundImage: `url('${product.image}')` }}
                      />
                      <div className="absolute top-3 left-3 bg-[#723c1a] text-white text-xs md:text-sm px-3 py-1 rounded-full">
                        {product.category}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
