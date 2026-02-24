import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [onClose]);
  
  return (
    <div className="fixed top-20 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none animate-in slide-in-from-top duration-300">
      <div className={`
        max-w-md w-full rounded-lg shadow-2xl p-4 pointer-events-auto
        ${type === 'success' ? 'bg-green-600' : 'bg-red-600'}
        text-white
      `}>
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {type === 'success' ? (
              <CheckCircle className="w-6 h-6" />
            ) : (
              <AlertCircle className="w-6 h-6" />
            )}
          </div>
          <p className="flex-1 font-medium">{message}</p>
          <button
            onClick={onClose}
            className="flex-shrink-0 p-1 hover:bg-white/20 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface ToastContainerProps {
  toast: { message: string; type: 'success' | 'error' } | null;
  onClose: () => void;
}

export function ToastContainer({ toast, onClose }: ToastContainerProps) {
  if (!toast) return null;
  
  return <Toast message={toast.message} type={toast.type} onClose={onClose} />;
}
