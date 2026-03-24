'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

export default function PremiumLoader() {
  const [isExiting, setIsExiting] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [phase, setPhase] = useState(0);

  // Check if this is a hard refresh or first visit
  const isHardRefresh = typeof window !== 'undefined' && window.performance && window.performance.navigation.type === 1;

  // Only show loader on hard refresh (type 1) or if it's the first visit
  useEffect(() => {
    if (!isHardRefresh) {
      setShowLoader(false);
      return;
    }

    // Phase transitions for animation
    const phaseTimer = setInterval(() => {
      setPhase(p => p + 1);
    }, 400);

    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => {
        setShowLoader(false);
      }, 800);
    }, 1200);

    return () => {
      clearTimeout(timer);
      clearInterval(phaseTimer);
    };
  }, []);

  if (!showLoader) return null;

  useEffect(() => {
    // Phase transitions for animation
    const phaseTimer = setInterval(() => {
      setPhase(p => p + 1);
    }, 400);

    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => {
        setShowLoader(false);
      }, 800);
    }, 1200);

    return () => {
      clearTimeout(timer);
      clearInterval(phaseTimer);
    };
  }, []);

  if (!showLoader) return null;

  return (
    <div
      className="premium-loader"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: '#080808',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999999,
        transition: 'opacity 0.8s ease-out',
        opacity: isExiting ? 0 : 1,
      }}
    >
      {/* Diamond Sparkles */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {diamonds.map((diamond) => (
          <div
            key={diamond.id}
            className="diamond"
            style={{
              position: 'absolute',
              left: diamond.left + '%',
              top: diamond.top + '%',
              animationDelay: diamond.delay + 's',
              animationDuration: diamond.duration + 's',
            }}
          >
            <svg 
              width={diamond.size} 
              height={diamond.size} 
              viewBox="0 0 24 24" 
              fill="none"
              style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.8))' }}
            >
              <path 
                d="M12 2L2 9L12 22L22 9L12 2Z" 
                fill="white" 
                fillOpacity="0.9"
              />
              <path 
                d="M12 2L2 9L12 22" 
                stroke="rgba(200,200,220,0.5)" 
                strokeWidth="0.5"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Centered Logo */}
      <div style={{ 
        textAlign: 'center', 
        position: 'relative', 
        zIndex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        {/* Elegant Diamond Icon */}
        <div 
          className="main-diamond"
          style={{
            width: 120,
            height: 120,
            marginBottom: -35,
            opacity: phase >= 1 ? 1 : 0,
            transform: phase >= 1 ? 'scale(1)' : 'scale(0.5)',
            transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <Image 
            src="/Tipash print logo .png" 
            alt="Tipash Logo" 
            width={150}
            height={60}
            className="object-contain"
            priority
          />
        </div>

        {/* Elegant Line */}
        <div 
          className="elegant-line"
          style={{
            width: phase >= 3 ? 60 : 0,
            height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
            marginTop: 25,
            transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            transitionDelay: '0.4s',
          }}
        />

        {/* Tagline */}
        <p 
          className="tagline"
          style={{
            opacity: phase >= 4 ? 1 : 0,
            transform: phase >= 4 ? 'translateY(0)' : 'translateY(10px)',
            transition: 'all 0.5s ease',
            transitionDelay: '0.6s',
            fontSize: 'clamp(0.7rem, 2vw, 1rem)',
            letterSpacing: '0.35em',
            color: '#ffffff',
          }}
        >
          SHINE BOLD SHINE TIPASH
        </p>
      </div>

      {/* Minimal Bottom Loading Indicator */}
      <div 
        style={{
          position: 'absolute',
          bottom: 60,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          opacity: phase >= 3 ? 1 : 0,
          transition: 'opacity 0.5s ease',
          transitionDelay: '0.8s',
        }}
      >
        <div style={{ display: 'flex', gap: 6 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="dot"
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.4)',
                animation: 'dotPulse 1.4s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
        <span style={{
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontSize: 10,
          letterSpacing: '0.2em',
          color: 'rgba(255,255,255,0.35)',
          textTransform: 'uppercase',
        }}>
          Preparing your experience
        </span>
      </div>

      <style jsx global>{`
        .premium-loader .diamond {
          opacity: 0;
          animation: diamondFloat 3s ease-in-out infinite;
        }
        
        @keyframes diamondFloat {
          0%, 100% { 
            opacity: 0; 
            transform: scale(0.5) rotate(0deg); 
          }
          50% { 
            opacity: 1; 
            transform: scale(1) rotate(180deg); 
          }
        }
        
        @keyframes dotPulse {
          0%, 80%, 100% { 
            opacity: 0.3;
            transform: scale(0.8);
          }
          40% { 
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}
