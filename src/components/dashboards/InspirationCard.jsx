import React, { useState, useEffect } from 'react';
import { Lightbulb, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function InspirationCard({ lang = 'en' }) {
  const [fact, setFact] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchFact = async () => {
    setLoading(true);
    try {
      const url = encodeURIComponent('http://numbersapi.com/random/math?json');
      const response = await fetch(`https://api.allorigins.win/get?url=${url}`);
      const data = await response.json();
      const parsedData = JSON.parse(data.contents);
      setFact(parsedData.text);
    } catch (error) {
      console.error('Failed to fetch from Numbers API:', error);
      setFact(lang === 'ar' ? 'الرياضيات هي لغة الكون.' : 'Mathematics is the language of the universe.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFact();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden bg-gradient-to-br from-[#1E4D3B] to-[#120D09] rounded-2xl p-6 text-[#FFF8EC] border border-[#E7DCC6]/ dark:border-[#3A2F22]/ shadow-xl"
    >
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#B4552D]/20 rounded-full blur-3xl"></div>
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[#C99B2F]/20 rounded-lg">
            <Lightbulb size={20} className="text-[#C99B2F]" />
          </div>
          <h3 className="font-bold text-lg font-sans font-bold tracking-tight">
            {lang === 'ar' ? 'إلهام اليوم' : 'Daily Inspiration'}
          </h3>
        </div>
        <button 
          onClick={fetchFact} 
          disabled={loading}
          className="p-2 bg-[#FFFDF7]/5 hover:bg-[#FFFDF7]/10 rounded-lg transition-colors text-[#4A3F33] dark:text-[#D9B98A] hover:text-[#FFF8EC]"
        >
          <motion.div animate={{ rotate: loading ? 360 : 0 }} transition={{ repeat: loading ? Infinity : 0, duration: 1, ease: "linear" }}>
            <RefreshCw size={16} />
          </motion.div>
        </button>
      </div>

      <div className="relative z-10 min-h-[60px] flex items-center">
        {loading ? (
          <div className="w-full space-y-2 animate-pulse">
            <div className="h-4 bg-[#FFFDF7]/10 rounded w-3/4"></div>
            <div className="h-4 bg-[#FFFDF7]/10 rounded w-1/2"></div>
          </div>
        ) : (
          <p className="text-[#4A3F33] dark:text-[#D9B98A] leading-relaxed italic text-sm md:text-base">
            "{fact}"
          </p>
        )}
      </div>
      <p className="text-xs text-[#6B5D4F] mt-4 text-right">Powered by Numbers API</p>
    </motion.div>
  );
}
