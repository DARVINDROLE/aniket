'use client';

import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/lib/auth-context';
import { 
  Crown, 
  Check, 
  Star, 
  MessageCircle, 
  Video, 
  Gem, 
  Clock, 
  Shield, 
  Users,
  CreditCard,
  Smartphone,
  QrCode,
  ArrowRight,
  Lock,
  Zap
} from 'lucide-react';

const plans = [
  {
    name: 'Monthly',
    price: 49,
    period: '/month',
    description: 'Perfect for exploring our premium services',
    features: [
      'Priority customer support',
      'Access to premium jewelry collection',
      'Exclusive previews of new arrivals',
      '10% discount on all purchases',
      'Personal jewelry consultant',
    ],
    popular: false,
  },
  {
    name: 'Annual',
    price: 399,
    period: '/year',
    description: 'Best value for dedicated members',
    features: [
      'All Monthly features',
      'Free priority shipping',
      '20% discount on all purchases',
      'Quarterly free gift (up to $200 value)',
      'VIP access to trunk shows',
      'One free resize per year',
      'Birthday bonus rewards',
    ],
    popular: true,
  },
  {
    name: 'Lifetime',
    price: 1999,
    period: 'one-time',
    description: 'Ultimate membership for true connoisseurs',
    features: [
      'All Annual features',
      'Lifetime 25% discount',
      'Free custom design consultation',
      'Annual jewelry cleaning & appraisal',
      'Priority access to rare pieces',
      'Exclusive invitation to private events',
      'Dedicated account manager',
      'Lifetime warranty extension',
    ],
    popular: false,
  },
];

const benefits = [
  {
    icon: MessageCircle,
    title: 'Direct Communication',
    description: 'Chat directly with our jewelry experts and owner for personalized recommendations',
  },
  {
    icon: Video,
    title: 'Video Consultations',
    description: 'Schedule one-on-one video calls to view pieces in detail',
  },
  {
    icon: Gem,
    title: 'Exclusive Collections',
    description: 'Access to limited edition and one-of-a-kind jewelry pieces',
  },
  {
    icon: Clock,
    title: 'Priority Service',
    description: 'Skip the queue with dedicated support and faster responses',
  },
  {
    icon: Shield,
    title: 'Secure Transactions',
    description: 'Enhanced buyer protection and insurance on all purchases',
  },
  {
    icon: Users,
    title: 'VIP Events',
    description: 'Invitations to exclusive trunk shows and private viewings',
  },
];

export default function PremiumPage() {
  const { user, isPremium } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string>('annual');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('upi');

  const handleSubscribe = (planName: string) => {
    setSelectedPlan(planName);
    setShowPaymentModal(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-96 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-amber-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        <div className="relative h-full flex flex-col items-center justify-center text-center px-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="relative">
              <Crown className="w-6 h-6 text-amber-400" />
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-headline text-white uppercase tracking-widest mb-2">
            Premium
          </h1>
          <p className="text-white/80 text-sm md:text-base max-w-2xl mb-4">
            Experience luxury like never before with our exclusive premium membership
          </p>
          <div className="flex items-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
            ))}
            <span className="text-white/70 ml-1 text-xs">4.9/5</span>
          </div>
          <Link 
            href={isPremium ? "/premium/chat" : "#"}
            onClick={(e) => !isPremium && e.preventDefault()}
            className={`group inline-flex items-center gap-2 px-8 py-4 rounded-lg text-lg font-semibold transition-all ${
              isPremium 
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 shadow-lg hover:shadow-xl' 
                : 'bg-gray-400 text-gray-200 cursor-not-allowed'
            }`}
          >
            {isPremium ? 'Get Started' : 'Subscribe to Access'}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-headline text-foreground mb-4">Why Go Premium?</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Unlock a world of exclusive benefits and personalized service
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <div key={index} className="bg-card p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all border border-border hover:border-amber-500/30 group">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500/20 to-amber-600/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <benefit.icon className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">{benefit.title}</h3>
              <p className="text-muted-foreground">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing Section */}
      <div className="bg-gradient-to-b from-gray-50 to-white py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-headline text-foreground mb-4">Choose Your Plan</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Select the membership that best fits your needs and start enjoying exclusive benefits
            </p>
          </div>

          {/* Plan Toggle */}
          <div className="flex justify-center mb-12">
            <div className="bg-white rounded-full p-1.5 shadow-lg border border-gray-200 inline-flex">
              <button
                onClick={() => setSelectedPlan('monthly')}
                className={`px-8 py-3 rounded-full transition-all font-medium ${
                  selectedPlan === 'monthly'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedPlan('annual')}
                className={`px-8 py-3 rounded-full transition-all font-medium ${
                  selectedPlan === 'annual'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Annual
              </button>
              <button
                onClick={() => setSelectedPlan('lifetime')}
                className={`px-8 py-3 rounded-full transition-all font-medium ${
                  selectedPlan === 'lifetime'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Lifetime
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`bg-white rounded-3xl shadow-xl overflow-hidden relative transition-transform hover:-translate-y-2 ${
                  plan.popular ? 'ring-4 ring-amber-500/30 scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-center py-2 font-semibold">
                    Most Popular
                  </div>
                )}
                <div className={`p-8 ${plan.popular ? 'pt-12' : ''}`}>
                  <h3 className="text-2xl font-headline text-foreground mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-5xl font-bold text-foreground">${plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <p className="text-muted-foreground mb-6">{plan.description}</p>
                  
                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3 text-muted-foreground">
                        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-4 h-4 text-green-600" />
                        </div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <button
                    onClick={() => handleSubscribe(plan.name)}
                    className={`w-full py-4 rounded-xl font-semibold transition-all ${
                      plan.popular
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 shadow-lg hover:shadow-xl'
                        : 'bg-gray-100 text-foreground hover:bg-gray-200'
                    }`}
                  >
                    Subscribe Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#1a1a2e] to-[#16213e] p-3 sm:p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold">Complete Payment</h3>
                  <p className="text-white/70 text-sm">Selected Plan: {selectedPlan}</p>
                </div>
                <button 
                  onClick={() => setShowPaymentModal(false)}
                  className="text-white/70 hover:text-white text-2xl leading-none"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Payment Content */}
            <div className="p-3 sm:p-4">
              {/* Payment Method Selection */}
              <div className="mb-6">
                <h4 className="font-semibold text-foreground mb-4">Select Payment Method</h4>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setSelectedPaymentMethod('upi')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedPaymentMethod === 'upi' 
                        ? 'border-amber-500 bg-amber-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <QrCode className="w-8 h-8 mx-auto mb-2 text-amber-600" />
                    <span className="text-sm font-medium">UPI QR</span>
                  </button>
                  <button
                    onClick={() => setSelectedPaymentMethod('card')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedPaymentMethod === 'card' 
                        ? 'border-amber-500 bg-amber-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <CreditCard className="w-8 h-8 mx-auto mb-2 text-amber-600" />
                    <span className="text-sm font-medium">Card</span>
                  </button>
                  <button
                    onClick={() => setSelectedPaymentMethod('phonepe')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedPaymentMethod === 'phonepe' 
                        ? 'border-amber-500 bg-amber-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Smartphone className="w-8 h-8 mx-auto mb-2 text-amber-600" />
                    <span className="text-sm font-medium">PhonePe</span>
                  </button>
                </div>
              </div>

              {/* UPI QR Code Display */}
              {selectedPaymentMethod === 'upi' && (
                <div className="text-center">
                  <div className="bg-white p-4 rounded-xl border-2 border-gray-200 inline-block mb-4">
                    <Image 
                      src="/QR.jpeg" 
                      alt="UPI QR Code" 
                      width={200} 
                      height={200}
                      className="w-48 h-48 object-contain"
                    />
                  </div>
                  <p className="text-muted-foreground text-sm mb-4">
                    Scan the QR code using any UPI app to make payment
                  </p>
                  <div className="bg-amber-50 p-4 rounded-xl text-left">
                    <p className="text-sm font-medium text-amber-800 mb-2">After payment, please:</p>
                    <ol className="text-sm text-amber-700 space-y-1 list-decimal list-inside">
                      <li>Take a screenshot of the payment receipt</li>
                      <li>Click the chat button below</li>
                      <li>Send the screenshot to our team</li>
                      <li>We will activate your premium membership</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* Card Payment Form */}
              {selectedPaymentMethod === 'card' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Card Number</label>
                    <input 
                      type="text" 
                      placeholder="1234 5678 9012 3456"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Expiry</label>
                      <input 
                        type="text" 
                        placeholder="MM/YY"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">CVV</label>
                      <input 
                        type="text" 
                        placeholder="123"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <button className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-amber-700 transition-all">
                    Pay Now
                  </button>
                </div>
              )}

              {/* PhonePe */}
              {selectedPaymentMethod === 'phonepe' && (
                <div className="text-center py-8">
                  <Smartphone className="w-16 h-16 text-amber-600 mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Open PhonePe and scan the UPI QR code to complete your payment
                  </p>
                  <button 
                    onClick={() => setSelectedPaymentMethod('upi')}
                    className="text-amber-600 hover:underline"
                  >
                    Show UPI QR Code
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 flex gap-3">
                {isPremium ? (
                  <Link
                    href="/premium/chat"
                    className="flex-1 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-amber-700 transition-all text-center flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Chat with Us
                  </Link>
                ) : (
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="flex-1 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-amber-700 transition-all text-center flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Subscribe Now
                  </button>
                )}
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="px-6 py-4 border-2 border-gray-300 rounded-xl font-semibold text-foreground hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
              </div>

              {/* Security Note */}
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Lock className="w-4 h-4" />
                <span>Secure payment with SSL encryption</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat Section */}
      <div className="max-w-4xl mx-auto px-6 py-8 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-amber-500/20 to-amber-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <MessageCircle className="w-10 h-10 text-amber-600" />
        </div>
        <h2 className="text-3xl font-headline text-foreground mb-4">
          Connect With Our Team
        </h2>
        <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
          Have questions about our premium membership or want to learn more about our exclusive jewelry collections? 
          Start a conversation with our team today.
        </p>
        <Link
          href={isPremium ? "/premium/chat" : "#"}
          onClick={(e) => !isPremium && e.preventDefault()}
          className={`inline-flex items-center gap-2 px-8 py-4 rounded-full hover:shadow-xl transition-all ${
            isPremium
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 shadow-lg'
              : 'bg-gray-400 text-gray-200 cursor-not-allowed'
          }`}
        >
          <MessageCircle className="w-5 h-5" />
          {isPremium ? 'Start Chat' : 'Subscribe to Access'}
        </Link>
      </div>

      <Footer />
    </div>
  );
}
