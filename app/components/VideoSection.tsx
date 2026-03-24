'use client';

import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';

export default function VideoSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 1 }}
      className="relative w-full h-screen md:min-h-screen overflow-hidden"
    >
      {/* Video - loads immediately */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="w-full h-full object-cover"
        src="/banner video/6263485-uhd_3840_2160_25fps.mp4"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/20"></div>

      {/* Centered Text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-center"
        >
          <h2 className="text-2xl md:text-4xl lg:text-6xl font-headline text-background">
            TIPASH LUXURIES
          </h2>
          <p className="text-sm md:text-lg font-body text-background/80 mt-2">
            SHINE BOLD SHINE TIPASH
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
}
