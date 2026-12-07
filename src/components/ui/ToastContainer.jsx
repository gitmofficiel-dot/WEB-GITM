import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '../../utils/toast';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const unsubscribe = toast.subscribe((newToast) => {
      setToasts((prev) => [...prev, newToast]);
      
      // Auto dismiss after 5 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 5000);
    });

    return unsubscribe;
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle className="text-[#1E4D3B] shrink-0" />;
      case 'error': return <AlertCircle className="text-[#B4552D] shrink-0" />;
      case 'warning': return <AlertTriangle className="text-[#B4552D] shrink-0" />;
      case 'info':
      default: return <Info className="text-[#B4552D] shrink-0" />;
    }
  };

  const getBgClass = (type) => {
    switch (type) {
      case 'success': return 'border-[#1E4D3B]/20 bg-[#F6EFE3]/90 dark:bg-[#0E241B]/40 text-[#2B2118] dark:text-[#EDE3C8]';
      case 'error': return 'border-[#B4552D]/20 bg-[#F6EFE3]/90 dark:bg-[#221B14]/40 text-[#1E4D3B] dark:text-[#F3E6CF]';
      case 'warning': return 'border-[#B4552D]/20 bg-[#F6EFE3]/90 dark:bg-[#1E1710]/40 text-[#2B2118] dark:text-[#F3E6C8]';
      case 'info':
      default: return 'border-[#B4552D]/20 bg-[#F6EFE3]/90 dark:bg-[#1E1710]/40 text-[#2B2118] dark:text-[#EFE3CB]';
    }
  };

  return (
    <div className="fixed top-24 right-4 z-[9999] flex flex-col gap-3 pointer-events-none w-full max-w-sm">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto rounded-xl p-4 shadow-xl backdrop-blur-md border flex items-start justify-between gap-3 ${getBgClass(t.type)}`}
          >
            <div className="flex items-start gap-3 mt-0.5">
              {getIcon(t.type)}
              <p className="text-sm font-medium leading-tight">{t.message}</p>
            </div>
            <button 
              onClick={() => removeToast(t.id)}
              className="text-[#6B5D4F] hover:text-[#2B2118] dark:text-[#A08B6D] dark:hover:text-[#FFF8EC] transition-colors p-1"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
