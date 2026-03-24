'use client';

import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Plus, Minus } from 'lucide-react';

const faqItems = [
  {
    question: "How do I place an order?",
    answer: "Simply browse our collection, select the items you love, add them to your cart, and proceed to checkout. Follow the prompts to enter your shipping and payment information."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and Apple Pay. All transactions are secure and encrypted."
  },
  {
    question: "How long does shipping take?",
    answer: "Standard shipping takes 5-7 business days. Express shipping (2-3 days) is available for $29.99, and priority next-day shipping is available for $49.99."
  },
  {
    question: "What is your return policy?",
    answer: "We offer a 30-day return policy for all unused items in original condition with tags attached. Custom and personalized items are final sale."
  },
  {
    question: "Do you offer international shipping?",
    answer: "Yes, we ship to select international countries. International shipping rates and delivery times vary by location."
  },
  {
    question: "How do I care for my jewelry?",
    answer: "Store your jewelry in a cool, dry place. Avoid exposure to chemicals, perfumes, and cosmetics. Clean gently with a soft cloth. For gold and platinum, professional cleaning is recommended annually."
  },
  {
    question: "Do you offer warranties on your jewelry?",
    answer: "Yes, all our jewelry comes with a 1-year warranty that covers manufacturing defects. Extended warranties are available for purchase."
  },
  {
    question: "Can I customize a piece of jewelry?",
    answer: "Absolutely! We offer custom design services. Contact our team with your ideas and we will work with you to create your perfect piece."
  }
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-[#7a3e1d]">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative h-full flex items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-headline text-white uppercase tracking-widest">
            FAQ
          </h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-16">
        <div className="space-y-4">
          {faqItems.map((item, index) => (
            <div key={index} className="bg-card rounded-lg shadow-md overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full p-6 flex items-center justify-between text-left hover:bg-accent/50 transition-colors"
              >
                <span className="font-semibold text-foreground pr-4">{item.question}</span>
                {openIndex === index ? (
                  <Minus className="w-5 h-5 text-[#723c1a] flex-shrink-0" />
                ) : (
                  <Plus className="w-5 h-5 text-[#723c1a] flex-shrink-0" />
                )}
              </button>
              {openIndex === index && (
                <div className="px-6 pb-6">
                  <p className="text-muted-foreground">{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground mb-4">Did not find the answer you were looking for?</p>
          <a href="/contact" className="inline-block px-6 py-3 bg-[#723c1a] text-white rounded-lg hover:bg-[#5a2e16] transition-colors">
            Contact Us
          </a>
        </div>
      </div>

      <Footer />
    </div>
  );
}
