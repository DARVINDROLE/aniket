'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const categories = [
  { name: 'ALL COLLECTION', image: '/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg', link: '/Allcollection' },
  { name: 'EARRINGS', image: '/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg', link: '/earrings' },
  { name: 'NECKLACES', image: '/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg', link: '/necklaces' },
  { name: 'BRACELETS', image: '/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg', link: '/bracelets' },
  { name: 'MANGALSUTRA', image: '/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg', link: '/mangalsutra' },
  { name: 'RINGS', image: '/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg', link: '/rings' },
  { name: 'MENS', image: '/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg', link: '/mens' },
];

export default function CategoryGrid() {
  return (
    <section className="py-6 md:py-10 px-4 sm:px-6 bg-background">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-headline text-foreground text-center mb-4 sm:mb-6 md:mb-10">
          SHOP BY CATEGORY
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2 sm:gap-3 md:gap-4 lg:gap-6">
          {categories.map((category, index) => (
            <Link href={category.link} key={category.name}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                viewport={{ once: true }}
                className="relative h-36 sm:h-44 md:h-56 lg:h-64 xl:h-80 overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 group cursor-pointer"
              >
              {/* Image */}
              <div
                className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-700"
                style={{
                  backgroundImage: `url('${category.image}')`
                }}
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors duration-300" />

              {/* Text */}
              <div className="absolute inset-0 flex items-center justify-center p-1">
                <span className="text-white font-headline text-[10px] xs:text-xs sm:text-sm md:text-lg lg:text-xl uppercase tracking-wider text-center drop-shadow-lg px-1">
                  {category.name}
                </span>
              </div>
            </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
