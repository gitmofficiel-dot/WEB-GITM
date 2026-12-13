import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Newspaper, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { NoImage } from './ui/designSystem';

const NewsCard = ({ item, index, lang, onOpen }) => {
  const [imgError, setImgError] = useState(false);
  const title = lang === 'ar'
    ? (item.titleAr || item.title_ar || item.title?.ar || item.titleEn || item.title_en || item.title?.en || (typeof item.title === 'string' ? item.title : ''))
    : (item.titleEn || item.title_en || item.title?.en || item.titleAr || item.title_ar || item.title?.ar || (typeof item.title === 'string' ? item.title : ''));
  const coverImage = item.imageUrl || item.image || item.mainImage || item.coverImage || '';
  const displayDate = typeof item.date === 'string' ? item.date : '';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.08 }}
      onClick={onOpen}
      className="group rounded-2xl md:rounded-3xl overflow-hidden cursor-pointer bg-[#FFFFFF] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-cardDark shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      {/* 16:9 Cover Image with Unified Fallback Placeholder */}
      <div className="relative aspect-video w-full overflow-hidden bg-gitm-sandDeep dark:bg-gitm-cardDark">
        {coverImage && !imgError ? (
          <img
            src={coverImage}
            alt={title}
            onError={() => setImgError(true)} width={800} height={600} loading="lazy" decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
      <NoImage icon={Newspaper} className="w-full h-full" />
    )}
      </div>

      {/* Card Body — zero overlap between date/badge and title */}
      <div className="p-4 md:p-5 flex-1 flex flex-col">
        {displayDate && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gitm-clay dark:text-gitm-gold mb-2">
            <Calendar size={13} className="shrink-0" />
            <span>{displayDate}</span>
          </div>
        )}
        <h3 className="text-base md:text-lg font-bold text-gitm-cardDark dark:text-[#FFFFFF] leading-snug line-clamp-2 break-words group-hover:text-gitm-clay dark:group-hover:text-gitm-gold transition-colors">
          {title}
        </h3>
      </div>
    </motion.article>
  );
};

const LatestNews = () => {
  const { lang, news, newsLoaded } = useLanguage();
  const navigate = useNavigate();

  const sourceNews = news || [];

  const hasTitle = (item) => Boolean(
    item && (item.titleAr || item.titleEn || item.titleFr || item.title_ar || item.title_en ||
      (typeof item.title === 'string' && item.title) || item.title?.ar || item.title?.en)
  );
  const dateValue = (item) => {
    const raw = item?.date || item?.createdAt || item?.updatedAt;
    if (!raw) return 0;
    if (typeof raw === 'object' && typeof raw.seconds === 'number') return raw.seconds * 1000;
    const t = new Date(raw).getTime();
    return Number.isNaN(t) ? 0 : t;
  };
  const officialNews = sourceNews
    .filter(hasTitle)
    .sort((a, b) => dateValue(b) - dateValue(a))
    .slice(0, 4);

  return (
    <section className="py-1 md:py-2 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-72 h-72 bg-[#1D6FE0]/5 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#1D6FE0]/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="container-custom relative z-10 px-0 md:px-4">
      {/* Heading is rendered once by Home (SectionHeader, 01) - no second title here. */}
        <div className="gitm-card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <AnimatePresence>
            {officialNews.map((item, index) => (
              <NewsCard
                key={item.id || index}
                item={item}
                index={index}
                lang={lang}
                onOpen={() => navigate(`/news/${item.id}`)}
              />
            ))}
          </AnimatePresence>
          {officialNews.length === 0 && !newsLoaded && (
            <div className="col-span-full text-center py-6 px-4 rounded-2xl bg-[#FFFFFF] dark:bg-gitm-cardDark/50 border border-[#E2E8F0] dark:border-gitm-mutedLight/70 text-sm text-[#5B6B82] dark:text-[#A9BCD4]" role="status">
              {lang === 'ar' ? 'جارٍ تحميل الأخبار…' : 'Loading news…'}
            </div>
          )}
          {officialNews.length === 0 && newsLoaded && (
            <div className="col-span-full text-center py-6 px-4 rounded-2xl bg-[#FFFFFF] dark:bg-gitm-cardDark/50 border border-[#E2E8F0] dark:border-gitm-mutedLight/70 text-sm text-[#5B6B82] dark:text-[#A9BCD4]">
              {lang === 'ar' ? 'لا توجد أخبار رسمية حالياً.' : 'No official news available.'}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/news')}
          className="group w-full min-h-[48px] mt-5 sm:hidden px-6 py-3 rounded-xl border border-gitm-clay/40 text-gitm-clay dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#C99B2F]/10 transition-all font-bold text-sm flex items-center justify-center gap-2"
        >
          <span>{lang === 'ar' ? 'عرض كل الأخبار' : 'View All News'}</span>
          <ArrowRight size={18} className={lang === 'ar' ? 'rotate-180' : ''} />
        </button>
      </div>
    </section>
  );
};

export default LatestNews;
