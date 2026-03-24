'use client';

import { motion } from 'framer-motion';

const items = [
  { title: 'Classic Elegance', description: 'Timeless pieces for every occasion', image: '/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg' },
  { title: 'Modern Minimal', description: 'Clean lines, sophisticated style', image: '/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg' },
  { title: 'Bold Statement', description: 'Make a lasting impression', image: '/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg' },
  { title: 'Delicate Charm', description: 'Subtle beauty that speaks volumes', image: '/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg' },
  { title: 'Luxury Gold', description: 'Premium craftsmanship in pure gold', image: '/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg' },
];

export default function ForEveryYou() {
  return (
    <section className="py-8 px-6 bg-background">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-headline text-foreground text-center mb-8 md:mb-12">
          New Arrivals
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6">
          {items.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="w-full"
            >
                <div
                  className="relative aspect-3/4 overflow-hidden rounded-lg shadow-lg"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                      backgroundImage: `url('${item.image}')`,
                    }}
                  />

                  {/* Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                    <h3 className="text-xl font-headline text-background mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm font-body text-background/80">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
