'use client';

import { motion } from 'framer-motion';
import { Shield, Crown, Diamond } from 'lucide-react';

const features = [
  { icon: Shield, title: 'Skin Safe', description: 'Hypoallergenic materials for sensitive skin' },
  { icon: Crown, title: '18K Gold Vermeil', description: 'Premium gold plating over sterling silver' },
  { icon: Diamond, title: 'Authentic Diamonds', description: 'Certified genuine diamonds of highest quality' },
];

export default function ShopWithConfidence() {
  return (
    <section className="py-6 md:py-8 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-headline text-foreground text-center mb-8 md:mb-12">
          Shop with Confidence
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              className="text-center p-4 md:p-8 bg-background/50 rounded-lg border border-foreground/10"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-gold/10 rounded-full mb-6">
                <feature.icon className="w-8 h-8 text-accent-gold" />
              </div>
              <h3 className="text-lg md:text-xl lg:text-2xl font-headline text-foreground mb-3 md:mb-4">
                {feature.title}
              </h3>
              <p className="font-body text-foreground/80">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}