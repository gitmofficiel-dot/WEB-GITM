import React, { useState, useEffect } from 'react';
import { DollarSign, ArrowUpRight, ArrowDownRight, Loader, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const CurrencyWidget = () => {
  const { lang } = useLanguage();
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        // Fetch EUR and GBP using open.er-api.com which is CORS friendly
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setRates(data.rates);
        setLoading(false);
      } catch (err) {
        // Fallback or error
        setError(true);
        setLoading(false);
      }
    };
    fetchRates();
  }, []);

  const title = lang === 'ar' ? 'أسعار العملات (USD)' : 'Currency Rates (USD)';

  if (loading) return (
    <div className="glass-card p-4 rounded-xl flex items-center justify-center h-24 bg-[#F6EFE3]/30 dark:bg-[#221B14]/30 backdrop-blur-md border border-[#FFFDF7]/20 dark:border-[#3A2F22]">
      <Loader className="animate-spin text-[#B4552D]" />
    </div>
  );

  if (error) return (
    <div className="glass-card p-4 rounded-xl flex items-center justify-center h-24 bg-[#F3E6CF]/30 dark:bg-[#1E4D3B]/30 backdrop-blur-md border border-[#E7DCC6] dark:border-[#1E4D3B] text-[#B4552D] dark:text-[#C99B2F]">
      <AlertCircle className="mr-2" /> {lang === 'ar' ? 'خطأ في جلب العملات' : 'Error loading rates'}
    </div>
  );

  return (
    <div className="glass-card p-4 rounded-xl bg-[#F6EFE3]/40 dark:bg-[#221B14]/40 backdrop-blur-md border border-[#FFFDF7]/20 dark:border-[#3A2F22]/50 shadow-lg hover-lift transition-transform">
      <h4 className="text-xs font-semibold text-[#6B5D4F] dark:text-[#A08B6D] mb-2 uppercase tracking-wider flex items-center gap-1">
        <DollarSign size={14} className="text-[#1E4D3B]" /> {title}
      </h4>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#3A2F22] dark:text-[#E7DCC6]">EUR</span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-sm text-[#2B2118] dark:text-[#FFF8EC]">{rates?.EUR?.toFixed(2)}</span>
            <ArrowDownRight size={14} className="text-[#B4552D]" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#3A2F22] dark:text-[#E7DCC6]">GBP</span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-sm text-[#2B2118] dark:text-[#FFF8EC]">{rates?.GBP?.toFixed(2)}</span>
            <ArrowUpRight size={14} className="text-[#1E4D3B]" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrencyWidget;
