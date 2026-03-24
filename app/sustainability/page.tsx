'use client';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Leaf, Recycle, Heart, Shield } from 'lucide-react';

export default function SustainabilityPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-[#7a3e1d]">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative h-full flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-headline text-white uppercase tracking-widest">
            Sustainability
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Introduction */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Our Commitment to the Planet</h2>
            <p className="text-muted-foreground leading-relaxed">
              At Tipash Luxuries, we believe that luxury and sustainability can go hand in hand. We are deeply committed to minimizing our environmental impact while creating stunning jewelry that will be treasured for generations.
            </p>
          </div>

          {/* Sustainability Initiatives */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Leaf className="w-10 h-10 text-green-600 mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Ethically Sourced Materials</h3>
              <p className="text-muted-foreground text-sm">
                We carefully select all our gemstones and metals from suppliers who share our commitment to ethical practices and environmental responsibility.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Recycle className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Recycled Metals</h3>
              <p className="text-muted-foreground text-sm">
                We use recycled gold, platinum, and silver whenever possible, reducing the environmental impact of mining while maintaining exceptional quality.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Heart className="w-10 h-10 text-rose-600 mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Fair Trade Practices</h3>
              <p className="text-muted-foreground text-sm">
                We partner with artisans and suppliers who provide fair wages and safe working conditions, supporting communities around the world.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Shield className="w-10 h-10 text-[#723c1a] mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Quality That Lasts</h3>
              <p className="text-muted-foreground text-sm">
                Our jewelry is built to last a lifetime, reducing the need for replacements and minimizing waste.
              </p>
            </div>
          </div>

          {/* Future Goals */}
          <div className="bg-[#723c1a]/10 p-8 rounded-lg">
            <h2 className="text-2xl font-headline text-foreground mb-4">Our Future Goals</h2>
            <ul className="space-y-3 text-muted-foreground">
              <li>• Achieve 100% recycled or responsibly sourced metals by 2030</li>
              <li>• Implement carbon-neutral shipping for all orders</li>
              <li>• Reduce packaging waste by 50%</li>
              <li>• Support environmental conservation projects</li>
            </ul>
          </div>

          {/* Customer Role */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">How You Can Help</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              By choosing Tipash Luxuries, you are supporting sustainable practices in the jewelry industry. Here are some ways you can help:
            </p>
            <ul className="space-y-3 text-muted-foreground">
              <li>• Care for your jewelry to make it last longer</li>
              <li>• Store jewelry properly to prevent damage</li>
              <li>• Consider reselling or repurposing jewelry instead of discarding</li>
              <li>• Choose timeless designs over trendy pieces</li>
            </ul>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
