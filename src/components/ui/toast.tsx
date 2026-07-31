"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './button';

export interface ToastProps {
  id: string;
  title: string;
  description?: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
  // eslint-disable-next-line no-unused-vars
  onClose: (_id: string) => void;
}

export function Toast({ 
  id, 
  title, 
  description, 
  type = 'info', 
  duration = 5000, 
  onClose 
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onClose(id), 300); // Wait for fade out animation
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, id, onClose]);

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500 border-green-600 text-white';
      case 'error':
        return 'bg-red-500 border-red-600 text-white';
      case 'info':
      default:
        return 'bg-blue-500 border-blue-600 text-white';
    }
  };

  if (!isVisible) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-2 duration-300`}>
      <div className={`${getTypeStyles()} px-6 py-4 rounded-none shadow-2xl border min-w-[320px] max-w-[400px]`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="font-semibold text-white">{title}</h4>
            {description && (
              <p className="text-sm text-white/90 mt-1">{description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onClose(id)}
            className="text-white/80 hover:text-white hover:bg-white/10 rounded-none w-8 h-8 flex-shrink-0 ml-4"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const addToast = (toast: Omit<ToastProps, 'id' | 'onClose'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: ToastProps = {
      ...toast,
      id,
      onClose: (id: string) => removeToast(id),
    };
    setToasts(prev => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const toast = {
    success: (title: string, description?: string) => addToast({ title, description, type: 'success' }),
    error: (title: string, description?: string) => addToast({ title, description, type: 'error' }),
    info: (title: string, description?: string) => addToast({ title, description, type: 'info' }),
  };

  return { toast, toasts };
}
