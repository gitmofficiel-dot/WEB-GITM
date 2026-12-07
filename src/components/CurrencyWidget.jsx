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
    <div className="glass-card p-4 rounded-xl flex items-center justify-center h-24 bg-[#FFFFFF]/30 dark:bg-[#12263F]/30 backdrop-blur-md border border-[#FFFFFF]/20 dark:border-[#23405F]">
      <Loader className="animate-spin text-[#1D6FE0]" />
    </div>
  );

  if (error) return (
    <div className="glass-card p-4 rounded-xl flex items-center justify-center h-24 bg-[#EEF4FB]/30 dark:bg-[#0F2A4A]/30 backdrop-blur-md border border-[#E2E8F0] dark:border-[#0F2A4A] text-[#1D6FE0] dark:text-[#9C7A1E]">
      <AlertCircle className="mr-2" /> {lang === 'ar' ? 'خطأ في جلب العملات' : 'Error loading rates'}
    </div>
  );

  return (
    <div className="glass-card p-4 rounded-xl bg-[#FFFFFF]/40 dark:bg-[#12263F]/40 backdrop-blur-md border border-[#FFFFFF]/20 dark:border-[#23405F]/50 shadow-lg hover-lift transition-transform">
      <h4 className="text-xs font-semibold text-[#5B6B82] dark:text-[#7C8DA6] mb-2 uppercase tracking-wider flex items-center gap-1">
        <DollarSign size={14} className="text-[#0F2A4A]" /> {title}
      </h4>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#23405F] dark:text-[#E2E8F0]">EUR</span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-sm text-[#17233B] dark:text-[#FFF8EC]">{rates?.EUR?.toFixed(2)}</span>
            <ArrowDownRight size={14} className="text-[#1D6FE0]" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#23405F] dark:text-[#E2E8F0]">GBP</span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-sm text-[#17233B] dark:text-[#FFF8EC]">{rates?.GBP?.toFixed(2)}</span>
            <ArrowUpRight size={14} className="text-[#0F2A4A]" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrencyWidget;
