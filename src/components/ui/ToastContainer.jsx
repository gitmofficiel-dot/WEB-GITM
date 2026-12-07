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
      case 'success': return <CheckCircle className="text-[#0F2A4A] shrink-0" />;
      case 'error': return <AlertCircle className="text-[#1D6FE0] shrink-0" />;
      case 'warning': return <AlertTriangle className="text-[#1D6FE0] shrink-0" />;
      case 'info':
      default: return <Info className="text-[#1D6FE0] shrink-0" />;
    }
  };

  const getBgClass = (type) => {
    switch (type) {
      case 'success': return 'border-[#0F2A4A]/20 bg-[#FFFFFF]/90 dark:bg-[#081426]/40 text-[#17233B] dark:text-[#EAF2FB]';
      case 'error': return 'border-[#1D6FE0]/20 bg-[#FFFFFF]/90 dark:bg-[#12263F]/40 text-[#0F2A4A] dark:text-[#EEF4FB]';
      case 'warning': return 'border-[#1D6FE0]/20 bg-[#FFFFFF]/90 dark:bg-[#0B1B30]/40 text-[#17233B] dark:text-[#EEF4FB]';
      case 'info':
      default: return 'border-[#1D6FE0]/20 bg-[#FFFFFF]/90 dark:bg-[#0B1B30]/40 text-[#17233B] dark:text-[#EEF4FB]';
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
              className="text-[#5B6B82] hover:text-[#17233B] dark:text-[#7C8DA6] dark:hover:text-[#FFF8EC] transition-colors p-1"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
