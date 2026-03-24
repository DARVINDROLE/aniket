'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface SortDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const sortOptions = [
  { value: 'default', label: 'Featured' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name-a', label: 'Name: A to Z' },
  { value: 'name-z', label: 'Name: Z to A' },
];

export default function SortDropdown({ value, onChange }: SortDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = sortOptions.find(opt => opt.value === value) || sortOptions[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex items-center justify-end gap-3" ref={dropdownRef}>
      <span className="text-[#7a3e1d] font-medium">Sort by:</span>
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 px-4 py-2.5 bg-transparent border border-[#7a3e1d] rounded-xl text-[#7a3e1d] font-medium hover:bg-[#faf5f0] transition-all duration-300 min-w-[180px] justify-between"
        >
          <span>{selectedOption.label}</span>
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        
        {isOpen && (
          <div 
            className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] p-2 z-50 animate-dropdown"
            style={{ animation: 'dropdownFade 0.25s ease-out' }}
          >
            {sortOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 ${
                  value === option.value
                    ? 'bg-[#7a3e1d] text-white font-semibold'
                    : 'text-[#5a2d1a] hover:bg-[#faf5f0]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
