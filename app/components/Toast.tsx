'use client';

import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

let toastListeners: ((toasts: Toast[]) => void)[] = [];

export function showToast(message: string, type: ToastType = 'success') {
  const newToast: Toast = {
    id: Date.now().toString(),
    message,
    type,
  };
  
  const currentToasts = getToasts();
  toastListeners.forEach(listener => listener([...currentToasts, newToast]));
  
  setTimeout(() => {
    removeToast(newToast.id);
  }, 3000);
}

function getToasts(): Toast[] {
  return [];
}

function removeToast(id: string) {
  toastListeners.forEach(listener => {
    const currentToasts = getToasts();
    listener(currentToasts.filter(t => t.id !== id));
  });
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toastListeners.push(setToasts);
    return () => {
      toastListeners = toastListeners.filter(l => l !== setToasts);
    };
  }, []);

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getBorderColor = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'border-l-green-600';
      case 'error':
        return 'border-l-red-600';
      case 'info':
        return 'border-l-blue-600';
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-[80px] right-4 z-[200] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            flex items-center gap-3 px-4 py-3 
            bg-[#f6f3e5] text-[#723c1a] 
            border-l-4 ${getBorderColor(toast.type)}
            rounded shadow-lg min-w-[280px] max-w-[350px]
            animate-slideIn
          `}
        >
          {getIcon(toast.type)}
          <span className="flex-1 text-sm font-medium">{toast.message}</span>
          <button
            onClick={() => {
              const newToasts = toasts.filter(t => t.id !== toast.id);
              toastListeners.forEach(listener => listener(newToasts));
            }}
            className="text-[#723c1a]/60 hover:text-[#723c1a]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
