'use client';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Truck, Package, Clock, Shield } from 'lucide-react';

export default function ShippingInfoPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-[#7a3e1d]">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative h-full flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-headline text-white uppercase tracking-widest">
            Shipping Information
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Free Shipping Banner */}
          <div className="bg-[#723c1a]/10 p-8 rounded-lg text-center">
            <Truck className="w-12 h-12 text-[#723c1a] mx-auto mb-4" />
            <h2 className="text-2xl font-headline text-foreground mb-2">Free Shipping on All Orders</h2>
            <p className="text-muted-foreground">
              We offer complimentary shipping on all orders, no minimum purchase required.
            </p>
          </div>

          {/* Delivery Times */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Delivery Times</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-card p-6 rounded-lg shadow-md">
                <Clock className="w-8 h-8 text-[#723c1a] mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Standard Shipping</h3>
                <p className="text-muted-foreground text-sm">5-7 business days</p>
                <p className="text-[#723c1a] font-semibold mt-2">Free</p>
              </div>
              <div className="bg-card p-6 rounded-lg shadow-md">
                <Package className="w-8 h-8 text-[#723c1a] mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Express Shipping</h3>
                <p className="text-muted-foreground text-sm">2-3 business days</p>
                <p className="text-[#723c1a] font-semibold mt-2">$29.99</p>
              </div>
              <div className="bg-card p-6 rounded-lg shadow-md">
                <Shield className="w-8 h-8 text-[#723c1a] mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Priority Shipping</h3>
                <p className="text-muted-foreground text-sm">Next business day</p>
                <p className="text-[#723c1a] font-semibold mt-2">$49.99</p>
              </div>
            </div>
          </div>

          {/* Shipping Info */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Shipping Details</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>• All shipments are insured for their full value</p>
              <p>• Tracking number will be provided via email once your order ships</p>
              <p>• Signature required upon delivery for security</p>
              <p>• We ship to P.O. Boxes and APO/FPO addresses</p>
              <p>• International shipping available to select countries</p>
            </div>
          </div>

          {/* Packaging */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Luxury Packaging</h2>
            <p className="text-muted-foreground">
              Every order comes beautifully packaged in our signature luxury box, perfect for gifting or personal enjoyment. All jewelry items are individually wrapped in soft cloth pouches to prevent scratches during transit.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
