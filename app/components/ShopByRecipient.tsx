'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import Link from 'next/link';

const recipients = [
  { 
    id: 1,
    name: 'Western', 
    image: '/western/banner/ssdsd.jpg',
    secondaryImage: '/western/banner/ssdsd.jpg'
  },
  { 
    id: 2,
    name: 'Indian', 
    image: '/indian/banner/adasd.jpg',
    secondaryImage: '/indian/banner/adasd.jpg'
  },
];

export default function ShopByRecipient() {
  return (
    <section className="py-6 md:py-8 px-4 md:px-6 bg-background">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl md:text-2xl font-headline text-foreground text-center mb-6 md:8">
          Shop by Recipient
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
          {recipients.map((item, index) => (
            <ProductCard 
              key={item.id}
              item={item}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ item, index }: { item: typeof recipients[0]; index: number }) {
  const href = index === 0 ? '/collections/western' : '/collections/indian';
  
  return (
    <Link href={href} className="block">
      <motion.div
        initial={{ opacity: 0, x: index === 0 ? -50 : 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: index * 0.2 }}
        viewport={{ once: true }}
        className="relative rounded-lg overflow-hidden cursor-pointer group hover:shadow-2xl"
        style={{ 
          border: '8px solid #723c1a',
          aspectRatio: '3/4',
          transition: 'all 0.3s ease'
        }}
      >
        {/* Image */}
        <div
          className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
          style={{
            backgroundImage: `url('${item.image}')`
          }}
        />

        {/* Wishlist */}
        <button 
          className="absolute top-3 right-3 p-2 bg-white/90 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white z-10"
        >
          <Heart className="w-4 h-4 text-gray-900" />
        </button>

        {/* Bottom Section */}
        <div 
          className="absolute bottom-0 left-0 right-0 py-3 px-2"
          style={{ backgroundColor: '#723c1a' }}
        >
          <h3 className="text-lg font-serif text-white text-center tracking-wider">
            {item.name}
          </h3>
        </div>
      </motion.div>
    </Link>
  );
}
