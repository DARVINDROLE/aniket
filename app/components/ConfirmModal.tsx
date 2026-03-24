'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: 'danger' | 'warning' | 'info';
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  type = 'danger',
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return 'border-l-red-600 bg-red-50';
      case 'warning':
        return 'border-l-amber-600 bg-amber-50';
      case 'info':
        return 'border-l-blue-600 bg-blue-50';
    }
  };

  const getButtonStyles = () => {
    switch (type) {
      case 'danger':
        return 'bg-red-600 hover:bg-red-700 text-white';
      case 'warning':
        return 'bg-amber-600 hover:bg-amber-700 text-white';
      case 'info':
        return 'bg-blue-600 hover:bg-blue-700 text-white';
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />
      
      {/* Modal */}
      <div className={`
        relative bg-[#f6f3e5] border-l-4 ${getTypeStyles()}
        rounded-lg shadow-2xl max-w-md w-full mx-4 p-6
        animate-scaleIn
      `}>
        <div className="flex items-start gap-4">
          <div className={`
            flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center
            ${type === 'danger' ? 'bg-red-100' : type === 'warning' ? 'bg-amber-100' : 'bg-blue-100'}
          `}>
            <AlertTriangle className={`
              w-6 h-6
              ${type === 'danger' ? 'text-red-600' : type === 'warning' ? 'text-amber-600' : 'text-blue-600'}
            `} />
          </div>
          
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-[#723c1a] mb-2">
              {title}
            </h3>
            <p className="text-[#723c1a]/80 text-sm">
              {message}
            </p>
          </div>
        </div>
        
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-[#723c1a] bg-white border border-[#723c1a]/30 rounded-lg hover:bg-[#723c1a]/5 transition-colors font-medium"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg transition-colors font-medium ${getButtonStyles()}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
