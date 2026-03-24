'use client';

import { useRef } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart } from 'lucide-react';

const westernCollection = [
  {
    id: 1,
    name: "Crystal Drop Earrings",
    price: "₹1,90,817",
    image: "/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg",
    description: "Elegant crystal drop earrings with exceptional clarity",
  },
  {
    id: 2,
    name: "Pearl Strand Necklace",
    price: "₹3,81,717",
    image: "/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg",
    description: "Classic pearl strand for everyday luxury",
  },
  {
    id: 3,
    name: "Diamond Tennis Bracelet",
    price: "₹7,46,917",
    image: "/banner/BRACELETES/729d86a9403a14e09d2cacb95bb29bf2.jpg",
    description: "Timeless diamond tennis bracelet with sophisticated design",
  },
  {
    id: 4,
    name: "Gold Hoop Earrings",
    price: "₹1,57,617",
    image: "/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg",
    description: "Vibrant gold hoop earrings with classic design",
  },
  {
    id: 5,
    name: "Ruby Pendant Set",
    price: "₹5,64,317",
    image: "/banner/NECKLACES/51272bd3bb42364421b1638b2b29e75d.jpg",
    description: "Stunning ruby pendant in 18k gold",
  },
  {
    id: 6,
    name: "Silver Chain Bracelet",
    price: "₹1,07,817",
    image: "/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg",
    description: "Blue sapphire bracelet with brilliant diamonds",
  },
];

export default function WesternCollectionPage() {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      {/* Hero Banner with Video */}
      <div className="relative min-h-screen">
        <video
          ref={useRef<HTMLVideoElement>(null)}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          poster="/western/banner/ssdsd.jpg"
        >
          <source src="/banner video/6837062-uhd_3840_2160_25fps.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-headline text-white uppercase tracking-widest">
            Western
          </h1>
        </div>
      </div>

      {/* Collection Title */}
      <div className="py-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-headline text-foreground mb-4">
            Our Western Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover our exquisite range of western jewelry, from classic pieces to statement designs. 
            Each piece is crafted with the finest materials and exceptional attention to detail.
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="py-8 px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {westernCollection.map((item) => (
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
