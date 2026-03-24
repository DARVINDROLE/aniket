'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Instagram, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

export default function Footer() {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    shop: false,
    service: false,
    about: false,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <footer className="bg-[#7a3e1d] text-[#f5f5f0] py-6 sm:py-8 md:py-12 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 sm:gap-8 md:gap-12">
            <div className="flex flex-col items-center md:items-start">
            <div className="relative w-32 md:w-48 h-16 md:h-24 mb-4 md:mb-6">
              <Image
                src="/Tipash print logo .png"
                alt="Tipash Logo"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 128px, 192px"
              />
            </div>
            <p className="font-body text-[#f5f5f0]/80 text-xs md:text-sm leading-relaxed mb-2">
              SHINE BOLD SHINE TIPASH
            </p>
            <div className="flex flex-row items-center gap-2">
              <Instagram className="w-4 md:w-5 h-4 md:h-5 text-[#f5f5f0] hidden md:block" />
              <a 
                href="https://instagram.com/tipash_official" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-body text-xs md:text-sm hover:underline"
              >
                @tipash_official
              </a>
            </div>
          </div>

          {/* Mobile Accordion Sections */}
          {/* Column 2 - Shop */}
          <div className="md:hidden">
            <button 
              onClick={() => toggleSection('shop')}
              className="flex items-center justify-between w-full py-2"
            >
              <h3 className="font-headline text-[#f5f5f0] uppercase tracking-widest text-sm">
                Shop
              </h3>
              {openSections.shop ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {openSections.shop && (
              <ul className="space-y-2 mt-2 font-body text-[#f5f5f0]/80 text-sm">
                <li>
                  <Link href="/Allcollection" className="hover:text-[#f5f5f0] hover:underline">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/rings" className="hover:text-[#f5f5f0] hover:underline">
                    Rings
                  </Link>
                </li>
                <li>
                  <Link href="/necklaces" className="hover:text-[#f5f5f0] hover:underline">
                    Necklaces
                  </Link>
                </li>
                <li>
                  <Link href="/earrings" className="hover:text-[#f5f5f0] hover:underline">
                    Earrings
                  </Link>
                </li>
                <li>
                  <Link href="/bracelets" className="hover:text-[#f5f5f0] hover:underline">
                    Bracelets
                  </Link>
                </li>
                <li>
                  <Link href="/mangalsutra" className="hover:text-[#f5f5f0] hover:underline">
                    Mangalsutra
                  </Link>
                </li>
              </ul>
            )}
          </div>

          {/* Column 2 - Shop (Desktop) */}
          <div className="hidden md:block">
            <h3 className="font-headline text-[#f5f5f0] uppercase tracking-widest text-sm mb-6">
              Shop
            </h3>
            <ul className="space-y-3 font-body text-[#f5f5f0]/80">
              <li>
                <Link href="/Allcollection" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/rings" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Rings
                </Link>
              </li>
              <li>
                <Link href="/necklaces" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Necklaces
                </Link>
              </li>
              <li>
                <Link href="/earrings" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Earrings
                </Link>
              </li>
              <li>
                <Link href="/bracelets" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Bracelets
                </Link>
              </li>
              <li>
                <Link href="/mangalsutra" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Mangalsutra
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 - Customer Service (Mobile) */}
          <div className="md:hidden">
            <button 
              onClick={() => toggleSection('service')}
              className="flex items-center justify-between w-full py-2"
            >
              <h3 className="font-headline text-[#f5f5f0] uppercase tracking-widest text-sm">
                Customer Service
              </h3>
              {openSections.service ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {openSections.service && (
              <ul className="space-y-2 mt-2 font-body text-[#f5f5f0]/80 text-sm">
                <li>
                  <Link href="/contact" className="hover:text-[#f5f5f0] hover:underline">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/shipping-info" className="hover:text-[#f5f5f0] hover:underline">
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link href="/returns" className="hover:text-[#f5f5f0] hover:underline">
                    Returns
                  </Link>
                </li>
                <li>
                  <Link href="/size-guide" className="hover:text-[#f5f5f0] hover:underline">
                    Size Guide
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-[#f5f5f0] hover:underline">
                    FAQ
                  </Link>
                </li>
              </ul>
            )}
          </div>

          {/* Column 3 - Customer Service (Desktop) */}
          <div className="hidden md:block">
            <h3 className="font-headline text-[#f5f5f0] uppercase tracking-widest text-sm mb-6">
              Customer Service
            </h3>
            <ul className="space-y-3 font-body text-[#f5f5f0]/80">
              <li>
                <Link href="/contact" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/shipping-info" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Returns
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 - About (Mobile) */}
          <div className="md:hidden">
            <button 
              onClick={() => toggleSection('about')}
              className="flex items-center justify-between w-full py-2"
            >
              <h3 className="font-headline text-[#f5f5f0] uppercase tracking-widest text-sm">
                About
              </h3>
              {openSections.about ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {openSections.about && (
              <ul className="space-y-2 mt-2 font-body text-[#f5f5f0]/80 text-sm">
                <li>
                  <Link href="/about" className="hover:text-[#f5f5f0] hover:underline">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link href="/sustainability" className="hover:text-[#f5f5f0] hover:underline">
                    Sustainability
                  </Link>
                </li>
                <li>
                  <Link href="/craftsmanship" className="hover:text-[#f5f5f0] hover:underline">
                    Craftsmanship
                  </Link>
                </li>
                <li>
                  <Link href="/best-seller" className="hover:text-[#f5f5f0] hover:underline">
                    Best Sellers
                  </Link>
                </li>
                <li>
                  <Link href="/new-arrivals" className="hover:text-[#f5f5f0] hover:underline">
                    New Arrivals
                  </Link>
                </li>
              </ul>
            )}
          </div>

          {/* Column 4 - About (Desktop) */}
          <div className="hidden md:block">
            <h3 className="font-headline text-[#f5f5f0] uppercase tracking-widest text-sm mb-6">
              About
            </h3>
            <ul className="space-y-3 font-body text-[#f5f5f0]/80">
              <li>
                <Link href="/about" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/sustainability" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Sustainability
                </Link>
              </li>
              <li>
                <Link href="/craftsmanship" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Craftsmanship
                </Link>
              </li>
              <li>
                <Link href="/best-seller" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/new-arrivals" className="hover:text-[#f5f5f0] hover:underline transition-all duration-300">
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-[#f5f5f0]/20 mt-10 md:mt-16 pt-6 md:pt-8 text-center">
          <p className="font-body text-[#f5f5f0]/60 text-xs md:text-sm">
            © 2026. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
