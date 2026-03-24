'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';

interface ProductCard {
  id: number;
  name: string;
  price: string;
  image: string;
}

const products: ProductCard[] = [
  { 
    id: 1, 
    name: 'Diamond Halo Ring', 
    price: '₹45,000', 
    image: '/FeaturedCollection/pexels-messina-photo-61078602-11228362.jpg' 
  },
  { 
    id: 2, 
    name: 'Emerald Pendant', 
    price: '₹62,500', 
    image: '/FeaturedCollection/pexels-n-voitkevich-8100405.jpg' 
  },
  { 
    id: 3, 
    name: 'Pearl Earrings', 
    price: '₹28,000', 
    image: '/FeaturedCollection/pexels-zeynep-ongel-567494358-34006381.jpg' 
  },
];

export default function Premium3DCards() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section 
      className="py-8 px-6"
      style={{ backgroundColor: '#f6f3e5' }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Title */}
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-xl md:text-2xl lg:text-3xl font-serif text-center mb-6 md:mb-8"
          style={{ color: '#723c1a' }}
        >
          Featured Collection
        </motion.h2>

        {/* 3D Cards Container */}
        <div 
          className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 lg:gap-8"
          style={{ perspective: '1200px' }}
        >
          {products.map((product, index) => {
            // Calculate initial transforms based on position
            const initialTransform = index === 0 
              ? 'rotateY(20deg)' 
              : index === 2 
                ? 'rotateY(-20deg)' 
                : '';
            const initialScale = index === 0 || index === 2 ? 'scale(0.92)' : 'scale(1)';

            const isHovered = hoveredIndex === index;

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className="relative w-full sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ perspective: '1200px' }}
              >
                <motion.div
                  className="relative rounded-[20px] overflow-hidden cursor-pointer"
                  style={{
                    backgroundColor: '#ffffff',
                    transform: isHovered 
                      ? 'rotateY(0deg) scale(1.08)' 
                      : `${initialTransform} ${initialScale}`,
                    transformStyle: 'preserve-3d',
                    transformOrigin: 'center bottom',
                    boxShadow: isHovered
                      ? '0 25px 50px rgba(114, 60, 26, 0.3), 0 10px 20px rgba(114, 60, 26, 0.15)'
                      : '0 15px 35px rgba(114, 60, 26, 0.15), 0 5px 15px rgba(114, 60, 26, 0.1)',
                    transition: 'transform 0.4s ease, box-shadow 0.4s ease',
                  }}
                  animate={{
                    y: isHovered ? -10 : 0,
                  }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                >
                  {/* Product Image */}
                  <div 
                    className="relative aspect-[3/4] overflow-hidden"
                    style={{ borderRadius: '20px 20px 0 0' }}
                  >
                    <div
                      className="w-full h-full bg-cover bg-center transition-transform duration-500"
                      style={{ 
                        backgroundImage: `url('${product.image}')`,
                        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                      }}
                    />
                    
                    {/* Hover Glow Effect */}
                    {isHovered && (
                      <div 
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: 'radial-gradient(circle at center, rgba(114, 60, 26, 0.1) 0%, transparent 70%)',
                        }}
                      />
                    )}
                  </div>

                  {/* Product Info */}
                  <div 
                    className="p-5 text-center"
                    style={{ 
                      backgroundColor: '#ffffff',
                      borderRadius: '0 0 20px 20px'
                    }}
                  >
                    <h3 
                      className="text-lg font-medium mb-2 font-serif"
                      style={{ color: '#723c1a' }}
                    >
                      {product.name}
                    </h3>
                    <p 
                      className="text-xl font-bold mb-4"
                      style={{ color: '#723c1a' }}
                    >
                      {product.price}
                    </p>
                    
                    {/* Add to Cart Button */}
                    <motion.button
                      className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full font-medium text-sm transition-all"
                      style={{ 
                        backgroundColor: '#723c1a',
                        color: '#ffffff',
                        border: 'none',
                      }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={(e) => e.preventDefault()}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
