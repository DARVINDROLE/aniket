'use client';

export default function PageLoader() {
  return (
    <div 
      className="fixed inset-0 flex items-center justify-center"
      style={{ backgroundColor: '#f6f3e5', zIndex: 9999 }}
    >
      <div className="flex flex-col items-center gap-4">
        {/* Logo placeholder */}
        <div 
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ backgroundColor: '#723c1a' }}
        >
          <span 
            className="text-2xl font-bold"
            style={{ color: '#f6f3e5' }}
          >
            T
          </span>
        </div>
        {/* Simple pulse animation */}
        <div className="flex gap-1">
          <div 
            className="w-3 h-3 rounded-full animate-bounce"
            style={{ backgroundColor: '#723c1a', animationDelay: '0ms' }}
          />
          <div 
            className="w-3 h-3 rounded-full animate-bounce"
            style={{ backgroundColor: '#723c1a', animationDelay: '150ms' }}
          />
          <div 
            className="w-3 h-3 rounded-full animate-bounce"
            style={{ backgroundColor: '#723c1a', animationDelay: '300ms' }}
          />
        </div>
      </div>
    </div>
  );
}