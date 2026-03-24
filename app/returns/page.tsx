'use client';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { RotateCcw, Shield, Clock, CheckCircle } from 'lucide-react';

export default function ReturnsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-[#7a3e1d]">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative h-full flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-headline text-white uppercase tracking-widest">
            Returns and Refunds
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Return Policy */}
          <div className="bg-[#723c1a]/10 p-8 rounded-lg">
            <RotateCcw className="w-12 h-12 text-[#723c1a] mx-auto mb-4" />
            <h2 className="text-2xl font-headline text-foreground mb-4 text-center">Easy Returns</h2>
            <p className="text-muted-foreground text-center">
              We want you to love your purchase. If you are not completely satisfied, we offer a hassle-free return policy.
            </p>
          </div>

          {/* Return Policy Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Shield className="w-8 h-8 text-[#723c1a] mb-4" />
              <h3 className="font-semibold text-foreground mb-2">30-Day Returns</h3>
              <p className="text-muted-foreground text-sm">
                Return any item within 30 days of purchase for a full refund. Items must be in original condition with all tags attached.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg shadow-md">
              <Clock className="w-8 h-8 text-[#723c1a] mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Quick Processing</h3>
              <p className="text-muted-foreground text-sm">
                Once we receive your return, we will process your refund within 5-7 business days. You will receive your money back via your original payment method.
              </p>
            </div>
          </div>

          {/* Whats Eligible */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">What is Eligible for Return</h2>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
                <span className="text-muted-foreground">Unused items in original packaging</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
                <span className="text-muted-foreground">Items with all tags attached</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
                <span className="text-muted-foreground">Jewelry in unworn condition</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
                <span className="text-muted-foreground">Original receipt or proof of purchase</span>
              </li>
            </ul>
          </div>

          {/* How to Return */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">How to Return</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>1. Contact our customer service team to request a return authorization</p>
              <p>2. Pack the item securely in original packaging</p>
              <p>3. Use the prepaid shipping label we provide</p>
              <p>4. Ship the package back to us</p>
              <p>5. Wait for your refund to be processed</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
