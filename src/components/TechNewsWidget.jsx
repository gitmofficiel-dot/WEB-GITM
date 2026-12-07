import React, { useState, useEffect } from 'react';
import { Newspaper, Loader, AlertCircle, ExternalLink, Bookmark, Globe, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

const TechNewsWidget = () => {
  const navigate = useNavigate();
  const { lang, news: localNews, savedItems, toggleSave } = useLanguage();
  const [newsLang, setNewsLang] = useState(lang === 'ar' ? 'ar' : 'en');
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      setError(false);
      try {
        const apiKey = import.meta.env.VITE_GNEWS_API_KEY || 'demo';
        const apiUrl = `https://gnews.io/api/v4/search?q="Artificial Intelligence" OR "AI" OR "IoT" OR "Internet of Things"&lang=${newsLang}&max=5&apikey=${apiKey}`;
        const url = `https://api.allorigins.win/get?url=${encodeURIComponent(apiUrl)}`;
        
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const rawData = await res.json();
        const data = rawData.contents ? JSON.parse(rawData.contents) : rawData;
        
        if (data.articles && data.articles.length > 0) {
          const stories = data.articles.map(article => ({
            id: article.url,
            title: article.title,
            originalTitle: article.title,
            by: article.source.name,
            url: article.url,
            image: article.image,
            isApi: true
          }));
          setNews(stories);
        } else {
          setNews([]);
        }
        setLoading(false);
      } catch (err) {
        console.warn("GNews Error:", err);
        setNews([]);
        setLoading(false);
      }
    };
    fetchNews();
  }, [newsLang]);

  const title = lang === 'ar' ? 'أخبار التقنية العالمية' : 'Global Tech News';

  if (loading) return (
    <div className="glass-card p-6 rounded-2xl flex items-center justify-center min-h-[300px] border border-[#FFFFFF]/20 dark:border-[#23405F]/50">
      <Loader className="animate-spin text-[#1D6FE0]" />
    </div>
  );

  if (error) return (
    <div className="glass-card p-6 rounded-2xl flex items-center justify-center min-h-[300px] border border-[#E2E8F0] dark:border-[#0F2A4A] text-[#1D6FE0]">
      <AlertCircle className="mr-2" /> {lang === 'ar' ? 'خطأ في جلب الأخبار' : 'Error loading news'}
    </div>
  );

  return (
    <div className="glass-card p-6 rounded-2xl bg-[#FFFFFF]/40 dark:bg-[#12263F]/40 backdrop-blur-md border border-[#D9E6F5] dark:border-[#23405F]/50 shadow-lg hover-lift transition-transform">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold font-sans font-bold tracking-tight flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
          <Newspaper className="text-[#1D6FE0]" /> {title}
        </h3>
        <select
          value={newsLang}
          onChange={(e) => setNewsLang(e.target.value)}
          className="px-3 py-1 rounded-lg border border-[#C99B2F] dark:border-[#5B6B82] bg-[#FFFFFF] dark:bg-[#12263F] text-sm outline-none focus:border-[#1D6FE0] text-[#0F2A4A] dark:text-[#FFF8EC]"
        >
          <option value="ar">{lang === 'ar' ? 'العربية' : 'Arabic'}</option>
          <option value="en">{lang === 'ar' ? 'الإنجليزية' : 'English'}</option>
          <option value="fr">{lang === 'ar' ? 'الفرنسية' : 'French'}</option>
          <option value="zh">{lang === 'ar' ? 'الصينية' : 'Chinese'}</option>
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {news.map((item, idx) => {
          const isSaved = savedItems?.news?.some(n => n.id === item.id);
          return (
          <div 
            key={item.id} 
            className="card-3d glass-card block p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#0B1B30]/50 hover:bg-[#EEF4FB] dark:hover:bg-[#FFFFFF]/ dark:bg-[#12263F]/ transition-colors border border-[#D9E6F5] dark:border-[#23405F] group relative flex flex-col justify-between min-h-[150px]"
          >
            <div>
              <div className="mb-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF4FB] text-[#7E3A1E] dark:bg-[#12263F]/30 dark:text-[#9C7A1E] text-[10px] font-bold w-fit uppercase tracking-wider">
                <Globe size={10} /> {item.isApi ? (lang === 'ar' ? 'أخبار عالمية' : 'Global News') : (lang === 'ar' ? 'أخبار محلية' : 'Local News')}
              </div>
              
              <button onClick={() => navigate('/news/global/article', { state: { newsItem: item } })} className="text-left w-full">
                <h4 className="font-semibold text-sm text-[#0F2A4A] dark:text-[#E2E8F0] group-hover:text-[#8F3E1E] dark:group-hover:text-[#9C7A1E] transition-colors line-clamp-3 leading-snug">
                  {item.title}
                </h4>
              </button>
            </div>
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] truncate max-w-[120px]">
                {item.isApi ? `Source: ${item.by}` : `GITM • ${item.by}`}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button 
                  onClick={() => toggleSave('news', item)}
                  className={`p-1.5 rounded-full transition-colors ${isSaved ? 'bg-[#EEF4FB] text-[#1D6FE0]' : 'text-[#5B6B82] dark:text-[#7C8DA6] hover:bg-[#D9E6F5] dark:hover:bg-[#23405F]'}`}
                  title={isSaved ? 'Unsave' : 'Save'}
                >
                  <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
                </button>
                <button onClick={() => navigate('/news/global/article', { state: { newsItem: item } })} className="p-1.5 text-[#5B6B82] dark:text-[#7C8DA6] hover:text-[#1D6FE0] bg-[#EEF4FB] dark:bg-[#12263F] rounded-full">
                  <ExternalLink size={14} />
                </button>
              </div>
            </div>
          </div>
        )})}
      </div>
    </div>
  );
};

export default TechNewsWidget;
