'use client';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart } from 'lucide-react';
import { useState } from 'react';
import SortDropdown from '../components/SortDropdown';

const allProducts = [
  { id: 1, name: 'Diamond Stud Earrings', price: 2500, displayPrice: '$2,500', category: 'EARRINGS', image: '/banner/EARRINGS/6b1267377cd6b6b59fe507660506a7b5.jpg', description: 'Classic diamond studs' },
  { id: 2, name: 'Gold Hoop Earrings', price: 1800, displayPrice: '$1,800', category: 'EARRINGS', image: '/banner/EARRINGS/8f0e72687f38dfcc8f094e529fb59b6c.jpg', description: 'Elegant gold hoops' },
  { id: 3, name: 'Pearl Drop Earrings', price: 1200, displayPrice: '$1,200', category: 'EARRINGS', image: '/banner/EARRINGS/66be4e341ad3ac865210c12e36cfa0de.jpg', description: 'Timeless pearl drops' },
  { id: 4, name: 'Ruby Cluster Earrings', price: 3200, displayPrice: '$3,200', category: 'EARRINGS', image: '/banner/EARRINGS/5033346799897bc9bee963947d6fc1ab.jpg', description: 'Vibrant ruby clusters' },
  { id: 5, name: 'Diamond Solitaire Pendant', price: 5500, displayPrice: '$5,500', category: 'NECKLACES', image: '/banner/NECKLACES/2bdbe96ebcaf1cf5a80a18f17de492b7.jpg', description: 'Classic diamond solitaire' },
  { id: 6, name: 'Gold Chain Necklace', price: 2800, displayPrice: '$2,800', category: 'NECKLACES', image: '/banner/NECKLACES/8a284c94a3b9e0a289faa4ceaecb115c.jpg', description: 'Elegant gold chain' },
  { id: 7, name: 'Pearl Strand Necklace', price: 4200, displayPrice: '$4,200', category: 'NECKLACES', image: '/banner/NECKLACES/658d6985d860ffe74eb13ac96bea9600.jpg', description: 'Timeless pearl strand' },
  { id: 8, name: 'Ruby Pendant Necklace', price: 6200, displayPrice: '$6,200', category: 'NECKLACES', image: '/banner/NECKLACES/47045fac10eabd217a292acd5087a41c.jpg', description: 'Vibrant ruby pendant' },
  { id: 9, name: 'Diamond Tennis Bracelet', price: 8500, displayPrice: '$8,500', category: 'BRACELETS', image: '/banner/BRACELETES/2d0251b2ca320f8c3c7cc18d4ea0dd84.jpg', description: 'Classic diamond tennis' },
  { id: 10, name: 'Gold Bangle Bracelet', price: 2800, displayPrice: '$2,800', category: 'BRACELETS', image: '/banner/BRACELETES/8ac174bf6a469130ca48467a5bf34b2d.jpg', description: 'Elegant gold bangle' },
  { id: 11, name: 'Pearl Bracelet', price: 1500, displayPrice: '$1,500', category: 'BRACELETS', image: '/banner/BRACELETES/8bb6fba82b78321c591bbfccc0f3a455.jpg', description: 'Timeless pearl bracelet' },
  { id: 12, name: 'Ruby Charm Bracelet', price: 4200, displayPrice: '$4,200', category: 'BRACELETS', image: '/banner/BRACELETES/9cd856059344526b6779a951f8db5c65.jpg', description: 'Vibrant ruby charms' },
  { id: 13, name: 'Diamond Mangalsutra', price: 12500, displayPrice: '$12,500', category: 'MANGALSUTRA', image: '/banner/EARRINGS/ab226bf421a23c23885593c75c3d1a95.jpg', description: 'Elegant diamond mangalsutra' },
  { id: 14, name: 'Gold Traditional Mangalsutra', price: 5800, displayPrice: '$5,800', category: 'MANGALSUTRA', image: '/banner/EARRINGS/ab795860c7ca5f831e3c74fe9db89343.jpg', description: 'Classic gold mangalsutra' },
  { id: 15, name: 'Pearl Mangalsutra', price: 4500, displayPrice: '$4,500', category: 'MANGALSUTRA', image: '/banner/EARRINGS/b87581a9ed3651220ce7e646edb3dd48.jpg', description: 'Timeless pearl mangalsutra' },
  { id: 16, name: 'Ruby Mangalsutra', price: 8200, displayPrice: '$8,200', category: 'MANGALSUTRA', image: '/banner/EARRINGS/ccf1f625262a71e49cc2a056d77967f3.jpg', description: 'Vibrant ruby mangalsutra' },
  { id: 17, name: 'Diamond Engagement Ring', price: 8500, displayPrice: '$8,500', category: 'RINGS', image: '/banner/RINGS/1ab0259f848c6adde3269907a0ef5206.jpg', description: 'Elegant diamond engagement' },
  { id: 18, name: 'Gold Band Ring', price: 1800, displayPrice: '$1,800', category: 'RINGS', image: '/banner/RINGS/2c1483fd0d3769beaa3c0ca2bccb1e74.jpg', description: 'Classic gold band' },
  { id: 19, name: 'Platinum Eternity Ring', price: 4500, displayPrice: '$4,500', category: 'RINGS', image: '/banner/RINGS/2ceb6bff6c01341be5c2f651374f3cde.jpg', description: 'Timeless platinum eternity' },
  { id: 20, name: 'Ruby Statement Ring', price: 5200, displayPrice: '$5,200', category: 'RINGS', image: '/banner/RINGS/7ebcdf626ba9b309c6b8a50c2b93a92a.jpg', description: 'Vibrant ruby statement' },
  { id: 21, name: 'Diamond Mens Ring', price: 5500, displayPrice: '$5,500', category: 'MENS', image: '/banner/RINGS/9eed7c4f9a2f90a04b1987049b14bf18.jpg', description: 'Elegant diamond ring' },
  { id: 22, name: 'Gold Chain', price: 3800, displayPrice: '$3,800', category: 'MENS', image: '/banner/RINGS/72cfdc48bc4541ab361167d981da3696.jpg', description: 'Classic gold chain' },
  { id: 23, name: 'Platinum Mens Band', price: 4500, displayPrice: '$4,500', category: 'MENS', image: '/banner/RINGS/75f0f98d6480cbc81bd22a5912799e63.jpg', description: 'Timeless platinum band' },
  { id: 24, name: 'Diamond Bracelet', price: 4800, displayPrice: '$4,800', category: 'MENS', image: '/banner/RINGS/077ec356ce27b80a00167afcd1e09349.jpg', description: 'Elegant diamond bracelet' },
];

const categories = [
  { name: 'ALL', link: '/Allcollection' },
  { name: 'EARRINGS', link: '/earrings' },
  { name: 'NECKLACES', link: '/necklaces' },
  { name: 'BRACELETS', link: '/bracelets' },
  { name: 'MANGALSUTRA', link: '/mangalsutra' },
  { name: 'RINGS', link: '/rings' },
  { name: 'MENS', link: '/mens' },
];

export default function AllCollectionPage() {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('default');

  const filteredProducts = activeFilter === 'ALL' 
    ? allProducts 
    : allProducts.filter(product => product.category === activeFilter);

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch(sortBy) {
      case 'price-low': return a.price - b.price;
      case 'price-high': return b.price - a.price;
      case 'name-a': return a.name.localeCompare(b.name);
      case 'name-z': return b.name.localeCompare(a.name);
      default: return 0;
    }
  });

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      <div className="relative min-h-screen">
        <Image src="/banner/EARRINGS/cd1d89b904562622f780e196b7743af5.jpg" alt="All Collections" fill sizes="100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-headline text-white uppercase tracking-widest">All Collections</h1>
        </div>
      </div>
      <div className="py-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-headline text-foreground mb-4">Our Complete Collection</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">Discover our exquisite range of jewelry</p>
        </div>
      </div>
      <div className="px-6 py-8 bg-[#f6f3e5]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-lg font-headline text-[#723c1a] mb-4">Filter by Category</h3>
            <div className="flex flex-wrap gap-3">
              {categories.map((cat) => (
                <button key={cat.name} onClick={() => setActiveFilter(cat.name)} className={`px-5 py-2 text-sm uppercase tracking-wider rounded transition-all duration-300 ${activeFilter === cat.name ? 'bg-[#723c1a] text-white' : 'bg-white text-[#723c1a] border border-[#723c1a] hover:bg-[#723c1a] hover:text-white'}`}>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-headline text-[#723c1a]">Sort By:</span>
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </div>
        </div>
      </div>
      <div className="py-8 px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h4 className="text-md font-headline text-[#723c1a]">Showing {sortedProducts.length} products</h4>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
                {sortedProducts.map((product) => (
                  <Link href={`/product?id=${product.id}`} key={product.id}>
                    <div className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer h-full">
                      <div className="relative h-72 overflow-hidden">
                        <Image src={product.image} alt={product.name} fill sizes="(max-width: 1024px) 50vw, 33vw" className="object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                        <div className="absolute top-3 left-3 bg-[#723c1a] text-white text-xs px-3 py-1 rounded-full">{product.category}</div>
                        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <button className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors"><Heart className="w-4 h-4 text-[#723c1a]" /></button>
                          <button className="px-4 py-2 bg-[#723c1a] text-white text-xs uppercase tracking-wider rounded hover:bg-[#5a2e16] transition-colors flex items-center gap-2"><ShoppingCart className="w-4 h-4" />Add to Cart</button>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-headline text-foreground mb-1">{product.name}</h3>
                        <p className="text-muted-foreground text-xs mb-2">{product.description}</p>
                        <div className="flex items-center justify-between">
                          <p className="text-base font-semibold text-primary">{product.displayPrice}</p>
                          <button className="px-3 py-1 bg-[#723c1a] text-white text-xs uppercase tracking-wider rounded hover:bg-[#5a2e16] transition-colors">Buy Now</button>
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
