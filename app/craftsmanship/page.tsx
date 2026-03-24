'use client';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Award, Gem, Hammer, Sparkles } from 'lucide-react';

export default function CraftsmanshipPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-[#7a3e1d]">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative h-full flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-headline text-white uppercase tracking-widest">
            Craftsmanship
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Introduction */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">The Art of Fine Jewelry</h2>
            <p className="text-muted-foreground leading-relaxed">
              At Tipash Luxuries, every piece of jewelry is a testament to the skill and dedication of master craftsmen. Our commitment to excellence is evident in every detail, from the initial design to the final polish.
            </p>
          </div>

          {/* Craftsmanship Process */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Award className="w-10 h-10 text-[#723c1a] mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Master Artisans</h3>
              <p className="text-muted-foreground text-sm">
                Our jewelry is handcrafted by skilled artisans with decades of experience in fine jewelry making. Each craftsman brings their unique expertise and attention to detail.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Gem className="w-10 h-10 text-[#723c1a] mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Precious Gems</h3>
              <p className="text-muted-foreground text-sm">
                We source only the finest gemstones, carefully selected for their clarity, color, and cut. Each stone is examined by our experts to ensure it meets our rigorous standards.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Hammer className="w-10 h-10 text-[#723c1a] mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Traditional Techniques</h3>
              <p className="text-muted-foreground text-sm">
                We combine time-honored techniques with modern innovation to create jewelry that is both classic and contemporary. Every piece is finished by hand.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Sparkles className="w-10 h-10 text-[#723c1a] mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Quality Control</h3>
              <p className="text-muted-foreground text-sm">
                Each piece undergoes rigorous quality control to ensure it meets our exacting standards. We inspect every detail before it reaches our customers.
              </p>
            </div>
          </div>

          {/* Design Process */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Our Design Process</h2>
            <div className="space-y-4 text-muted-foreground">
              <p><strong className="text-foreground">1. Inspiration</strong></p>
              <p>Our design team draws inspiration from art, nature, and fashion trends to create unique and timeless pieces.</p>
              
              <p className="mt-4"><strong className="text-foreground">2. Sketching</strong></p>
              <p>Each design begins as a hand-drawn sketch, refined through multiple iterations until perfect.</p>
              
              <p className="mt-4"><strong className="text-foreground">3. 3D Modeling</strong></p>
              <p>We create detailed 3D models to visualize the final piece and make any necessary adjustments.</p>
              
              <p className="mt-4"><strong className="text-foreground">4. Casting</strong></p>
              <p>The design is cast using the finest metals, using traditional lost-wax casting techniques.</p>
              
              <p className="mt-4"><strong className="text-foreground">5. Setting</strong></p>
              <p>Our expert stone setters carefully place each gemstone, ensuring perfect alignment and security.</p>
              
              <p className="mt-4"><strong className="text-foreground">6. Polishing</strong></p>
              <p>The final piece is meticulously polished to achieve a brilliant, mirror-like finish.</p>
            </div>
          </div>

          {/* Warranty */}
          <div className="bg-[#723c1a]/10 p-8 rounded-lg">
            <h2 className="text-2xl font-headline text-foreground mb-4">Our Quality Guarantee</h2>
            <p className="text-muted-foreground">
              Every piece of Tipash Luxuries jewelry comes with our lifetime warranty. We stand behind the quality of our craftsmanship and will repair or replace any item that shows signs of manufacturing defects.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
