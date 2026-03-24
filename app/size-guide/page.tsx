'use client';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function SizeGuidePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-[#7a3e1d]">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative h-full flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-headline text-white uppercase tracking-widest">
            Size Guide
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Ring Size Guide */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Ring Size Guide</h2>
            <p className="text-muted-foreground mb-6">
              Finding your perfect ring size is easy. Use our size chart below to find your ideal fit.
            </p>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#723c1a]/10">
                    <th className="p-4 text-left text-foreground font-semibold">US Size</th>
                    <th className="p-4 text-left text-foreground font-semibold">Diameter (mm)</th>
                    <th className="p-4 text-left text-foreground font-semibold">Circumference (mm)</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  <tr className="border-b border-border">
                    <td className="p-4">5</td>
                    <td className="p-4">15.7</td>
                    <td className="p-4">49.3</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="p-4">6</td>
                    <td className="p-4">16.5</td>
                    <td className="p-4">51.8</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="p-4">7</td>
                    <td className="p-4">17.3</td>
                    <td className="p-4">54.4</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="p-4">8</td>
                    <td className="p-4">18.1</td>
                    <td className="p-4">57.0</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="p-4">9</td>
                    <td className="p-4">19.0</td>
                    <td className="p-4">59.5</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* How to Measure */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">How to Measure Your Ring Size</h2>
            <div className="space-y-4 text-muted-foreground">
              <p><strong className="text-foreground">Method 1: Measure an Existing Ring</strong></p>
              <p>Place a ring that fits well on a ruler and measure the inside diameter in millimeters.</p>
              
              <p className="mt-4"><strong className="text-foreground">Method 2: Measure Your Finger</strong></p>
              <p>Wrap a piece of string around your finger at the base, mark where it overlaps, and measure the length in millimeters.</p>
              
              <p className="mt-4"><strong className="text-foreground">Tips:</strong></p>
              <ul className="list-disc list-inside space-y-2">
                <li>Measure your finger at the end of the day when it is slightly larger</li>
                <li>If between sizes, choose the larger size</li>
                <li>Consider the width of the ring - wider rings may need a larger size</li>
              </ul>
            </div>
          </div>

          {/* Necklace Length */}
          <div>
            <h2 className="text-2xl font-headline text-foreground mb-6">Necklace Length Guide</h2>
            <p className="text-muted-foreground mb-6">
              Different necklace lengths sit differently on your neck. Here is our guide to help you choose.
            </p>
            
            <div className="space-y-4">
              <div className="bg-card p-4 rounded-lg">
                <h3 className="font-semibold text-foreground">16 inches - Choker</h3>
                <p className="text-muted-foreground text-sm">Sits tightly around the neck, perfect for crew necklines</p>
              </div>
              <div className="bg-card p-4 rounded-lg">
                <h3 className="font-semibold text-foreground">18 inches - Princess</h3>
                <p className="text-muted-foreground text-sm">The most popular length, sits just below the throat</p>
              </div>
              <div className="bg-card p-4 rounded-lg">
                <h3 className="font-semibold text-foreground">20 inches - Matinee</h3>
                <p className="text-muted-foreground text-sm">Falls at or just below the collarbone</p>
              </div>
              <div className="bg-card p-4 rounded-lg">
                <h3 className="font-semibold text-foreground">24 inches - Opera</h3>
                <p className="text-muted-foreground text-sm">Longer length, can be worn doubled</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
