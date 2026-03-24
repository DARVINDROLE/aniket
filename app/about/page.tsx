'use client';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-[#7a3e1d]">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative h-full flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-headline text-white uppercase tracking-widest">
            Our Story
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Welcome */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Welcome to Tipash Luxuries</h2>
            <p className="text-muted-foreground leading-relaxed">
              Founded with a passion for exquisite jewelry and timeless elegance, Tipash Luxuries has been a destination for discerning jewelry lovers for over two decades. Our journey began with a simple vision: to create stunning pieces that celebrate life`s most precious moments.
            </p>
          </div>

          {/* Our Mission */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              At Tipash Luxuries, we believe that jewelry is more than an accessory. It is a expression of personality, a symbol of love, and a memory that lasts forever. Our mission is to provide our customers with exceptional quality pieces that they will treasure for generations.
            </p>
          </div>

          {/* Quality Promise */}
          <div className="bg-[#723c1a]/10 p-8 rounded-lg">
            <h2 className="text-2xl font-headline text-foreground mb-4">Our Promise to You</h2>
            <ul className="space-y-3 text-muted-foreground">
              <li>• Ethically sourced gemstones and precious metals</li>
              <li>• Master craftsmanship from skilled artisans</li>
              <li>• Lifetime warranty on all purchases</li>
              <li>• 30-day hassle-free returns</li>
              <li>• Complimentary gift packaging</li>
            </ul>
          </div>

          {/* Our Collection */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Our Collections</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              From classic elegance to modern sophistication, our collections feature a stunning variety of jewelry designs. Whether you are looking for an engagement ring, a statement necklace, or everyday elegance, you will find the perfect piece in our curated selection.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Each piece in our collection is carefully selected for its quality, beauty, and unique character. We work with the finest jewelers and designers to bring you jewelry that stands the test of time.
            </p>
          </div>

          {/* Visit Us */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Visit Our Showroom</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              We invite you to visit our showroom to experience our collection in person. Our knowledgeable staff is dedicated to helping you find the perfect piece for any occasion.
            </p>
            <div className="bg-card p-6 rounded-lg">
              <p className="text-foreground font-semibold mb-2">Tipash Luxuries</p>
              <p className="text-muted-foreground">123 Luxury Lane</p>
              <p className="text-muted-foreground">New York, NY 10001</p>
              <p className="text-muted-foreground mt-2">Mon - Sat: 10:00 AM - 8:00 PM</p>
              <p className="text-muted-foreground">Sunday: Closed</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
