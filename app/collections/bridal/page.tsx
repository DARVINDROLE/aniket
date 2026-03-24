'use client';

import { useRef } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart } from 'lucide-react';

const bridalCollection = [
  {
    id: 1,
    name: "Maang Tikka Set",
    price: "₹10,78,917",
    image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg",
    description: "Exquisite maang tikka with intricate kundan work",
  },
  {
    id: 2,
    name: "Rani Haar Necklace",
    price: "₹20,74,917",
    image: "/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg",
    description: "Grand rani haar with polki diamonds and emeralds",
  },
  {
    id: 3,
    name: "Bridal Chura Set",
    price: "₹7,46,917",
    image: "/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg",
    description: "Traditional bridal chura with pearl details",
  },
  {
    id: 4,
    name: "Nath (Nose Ring)",
    price: "₹3,32,117",
    image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg",
    description: "Intricate nath with diamond and ruby",
  },
  {
    id: 5,
    name: "Jhumka Earrings Set",
    price: "₹5,80,917",
    image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg",
    description: "Bridal jhumka with gold and kundan work",
  },
  {
    id: 6,
    name: "Haar Necklace",
    price: "₹15,76,917",
    image: "/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg",
    description: "Elegant haar with multiple strands of pearls",
  },
];

export default function BridalCollectionPage() {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      {/* Hero Banner */}
      <div className="relative min-h-screen">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/banner/pexels-castorlystock-3641059.jpg')" }}
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-headline text-white uppercase tracking-widest">
            Bridal
          </h1>
        </div>
      </div>

      {/* Collection Title */}
      <div className="py-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-headline text-foreground mb-4">
            Our Bridal Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover our exquisite bridal jewelry collection, featuring traditional pieces 
            crafted for the modern bride. From maang tikka to chura, each piece is 
            designed to make your special day even more memorable.
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="py-8 px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {bridalCollection.map((item) => (
              <Link href={`/product?id=${item.id}`} key={item.id}>
                <div
                  className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                >
                  {/* Product Image */}
                  <div className="relative h-72 overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                    
                    {/* Quick Action Buttons */}
                    <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors" title="Add to Wishlist">
                        <Heart className="w-4 h-4 text-[#723c1a]" />
                      </button>
                      <button className="px-4 py-2 bg-[#723c1a] text-white text-xs uppercase tracking-wider rounded hover:bg-[#5a2e16] transition-colors flex items-center gap-2">
                        <ShoppingCart className="w-4 h-4" />
                        Add to Cart
                      </button>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-6">
                    <h3 className="text-xl font-headline text-foreground mb-2">
                      {item.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-primary">
                        {item.price}
                      </p>
                      <button className="px-4 py-2 bg-[#723c1a] text-white text-sm uppercase tracking-wider rounded hover:bg-[#5a2e16] transition-colors">
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
