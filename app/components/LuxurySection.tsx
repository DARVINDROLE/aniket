'use client';

import { useMemo, memo, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

const categories = [
  { name: 'Earrings', image: '/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg', link: '/earrings' },
  { name: 'Necklaces', image: '/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg', link: '/necklaces' },
  { name: 'Bracelets', image: '/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg', link: '/bracelets' },
  { name: 'Mangalsutras', image: '/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg', link: '/mangalsutra' },
  { name: 'Mens', image: '/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg', link: '/mens' },
  { name: 'Rings', image: '/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg', link: '/rings' },
];

// Shop by Recipient data - moved outside component
const recipients = [
  { id: 1, name: 'Western', image: '/western/banner/ssdsd.jpg' },
  { id: 2, name: 'Indian', image: '/indian/banner/adasd.jpg' },
];

// Memoized Category Card for performance
const CategoryCard = memo(function CategoryCard({ category, index }: { category: typeof categories[0]; index: number }) {
  return (
    <Link href={category.link}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.05 }}
        viewport={{ once: true }}
        className="relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer group"
        style={{ willChange: 'transform, opacity' }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
          style={{ 
            backgroundImage: `url('${category.image}')`,
            transform: 'translateZ(0)' // GPU acceleration
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3">
          <span className="text-white text-xs uppercase tracking-wider font-medium drop-shadow-md">
            {category.name}
          </span>
        </div>
      </motion.div>
    </Link>
  );
});

// Memoized Recipient Card for performance
const RecipientCard = memo(function RecipientCard({ item, index }: { item: typeof recipients[0]; index: number }) {
  const href = index === 0 ? '/collections/western' : '/collections/indian';
  
  return (
    <Link href={href} className="block">
      <motion.div
        initial={{ opacity: 0, x: index === 0 ? -30 : 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
        viewport={{ once: true }}
        className="relative rounded-lg overflow-hidden cursor-pointer group"
        style={{ 
          border: '8px solid #723c1a',
          aspectRatio: '3/4',
          willChange: 'transform, opacity'
        }}
      >
        <div
          className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
          style={{
            backgroundImage: `url('${item.image}')`,
            transform: 'translateZ(0)'
          }}
        />
        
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
});

export default function LuxurySection() {
  // Memoize categories and recipients arrays
  const categoryElements = useMemo(() => 
    categories.map((category, index) => (
      <CategoryCard key={category.name} category={category} index={index} />
    )), 
  []);

  const recipientElements = useMemo(() => 
    recipients.map((item, index) => (
      <RecipientCard key={item.id} item={item} index={index} />
    )), 
  []);

  return (
    <section className="py-8 bg-[#f6f3e5]">
      {/* Category Image Grid */}
      <div className="mb-8">
        <h2 className="text-center text-[#723c1a] text-sm tracking-[0.2em] uppercase mb-6 font-medium">
          EVERYDAY DEMIFINE JEWELLERY
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1">
          {categoryElements}
        </div>
      </div>

      {/* View All Button */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-center mt-6">
          <Link 
            href="/Allcollection" 
            className="border border-[#723c1a] text-[#723c1a] px-8 py-3 uppercase tracking-wider hover:bg-[#723c1a] hover:text-white transition-all duration-300"
          >
            View All
          </Link>
        </div>
      </div>

      {/* Shop by Recipient - Western & Indian */}
      <div className="max-w-4xl mx-auto mt-8">
        <h2 className="text-xl font-headline text-[#723c1a] text-center mb-4">
          Shop by Recipient
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recipientElements}
        </div>
      </div>

      {/* Full Width Banner */}
      <div className="mt-8">
        <div 
          className="relative h-[400px] md:h-[500px] lg:h-[600px] w-full overflow-hidden"
          style={{ willChange: 'transform' }}
        >
          <Image
            src="/banner image/ec77d692281b75016921f08cc8568496.jpg"
            alt="Exclusive Collection"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/30 flex items-end justify-center text-center w-full h-full pb-16">
            <div className="text-center px-4">
              <h3 className="text-white text-2xl md:text-4xl font-headline uppercase tracking-wider mb-2">
                Exclusive Collection
              </h3>
              <p className="text-white/90 text-sm md:text-base font-body">
                SHINE BOLD SHINE TIPASH
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
