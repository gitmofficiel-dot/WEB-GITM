import React, { useState, useEffect } from 'react';
import { BookOpen, Loader, AlertCircle, ExternalLink, Bookmark, X, Book } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const LibraryWidget = () => {
  const navigate = useNavigate();
  const { lang, savedItems, toggleSave } = useLanguage();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [searchQuery, setSearchQuery] = useState('programming');
  const [searchLang, setSearchLang] = useState('');

  const fetchBooks = async (query, langFilter = '') => {
    setLoading(true);
    setError(false);
    try {
      const apiKey = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;
      let url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=4`;
      if (apiKey) url += `&key=${apiKey}`;
      if (langFilter && langFilter !== 'all') url += `&langRestrict=${langFilter}`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      
      if (data.items && data.items.length > 0) {
        const formattedBooks = data.items.map(item => ({
          key: item.id,
          title: item.volumeInfo.title,
          author_name: item.volumeInfo.authors || ['Unknown Author'],
          cover_i: item.volumeInfo.imageLinks?.thumbnail ? item.volumeInfo.imageLinks.thumbnail.replace('http:', 'https:') : null,
          first_publish_year: item.volumeInfo.publishedDate ? item.volumeInfo.publishedDate.substring(0, 4) : 'Unknown Year',
          publisher: item.volumeInfo.publisher ? [item.volumeInfo.publisher] : null,
          subject: item.volumeInfo.categories || null,
          previewLink: item.volumeInfo.previewLink
        }));
        setBooks(formattedBooks);
      } else {
        setBooks([]);
      }
      setLoading(false);
    } catch (err) {
      console.warn("Google Books Error:", err);
      setBooks([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks(searchQuery, searchLang);
  }, []);

  const title = lang === 'ar' ? 'مكتبة البرمجة' : 'Programming Library';

  return (
    <div className="glass-card p-6 rounded-2xl bg-[#F6EFE3]/40 dark:bg-[#221B14]/40 backdrop-blur-md border border-[#FFFDF7]/20 dark:border-[#3A2F22]/50 shadow-lg hover-lift transition-transform">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold font-sans font-bold tracking-tight flex items-center gap-2 text-[#1E4D3B] dark:text-[#FFF8EC]">
          <BookOpen className="text-[#B4552D]" /> {title}
        </h3>
        <div className="flex flex-wrap gap-2 justify-end">
          <select
            value={searchLang}
            onChange={(e) => {
              setSearchLang(e.target.value);
              fetchBooks(searchQuery, e.target.value);
            }}
            className="px-3 py-1 rounded-lg border border-[#C99B2F] dark:border-[#4A3F33] bg-[#FFFDF7] dark:bg-[#221B14] text-sm outline-none focus:border-[#B4552D] text-[#1E4D3B] dark:text-[#FFF8EC]"
          >
            <option value="">{lang === 'ar' ? 'كل اللغات' : 'All Langs'}</option>
            <option value="ar">{lang === 'ar' ? 'العربية' : 'Arabic'}</option>
            <option value="en">{lang === 'ar' ? 'الإنجليزية' : 'English'}</option>
            <option value="fr">{lang === 'ar' ? 'الفرنسية' : 'French'}</option>
            <option value="zh">{lang === 'ar' ? 'الصينية' : 'Chinese'}</option>
            <option value="es">{lang === 'ar' ? 'الإسبانية' : 'Spanish'}</option>
          </select>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchBooks(searchQuery, searchLang)}
            placeholder={lang === 'ar' ? 'ابحث عن كتاب...' : 'Search books...'}
            className="px-3 py-1 rounded-lg border border-[#C99B2F] dark:border-[#4A3F33] bg-[#FFFDF7] dark:bg-[#221B14] text-sm outline-none focus:border-[#B4552D] text-[#1E4D3B] dark:text-[#FFF8EC] w-28 sm:w-48"
          />
        </div>
      </div>
      
      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader className="animate-spin text-[#B4552D]" />
        </div>
      ) : error ? (
        <div className="text-[#B4552D] text-center py-10 flex items-center justify-center gap-2">
          <AlertCircle /> {lang === 'ar' ? 'خطأ في جلب الكتب' : 'Error loading books'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {books.map((book) => {
            const coverUrl = book.cover_i || null;
            const isSaved = savedItems?.books?.some(b => b.key === book.key);
            return (
            <div 
              key={book.key} 
              className="flex items-start gap-3 p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#17110C]/50 hover:bg-[#EFE3CB] dark:hover:bg-[#F6EFE3]/ dark:bg-[#221B14]/ transition-colors border border-[#E4D5B0] dark:border-[#2B2118] group relative"
            >
              <button onClick={() => navigate('/library/book', { state: { book } })} className="shrink-0 text-left">
                {coverUrl ? (
                  <img src={coverUrl} alt={book.title} className="w-12 h-16 object-cover rounded shadow-sm" />
                ) : (
                  <div className="w-12 h-16 bg-[#E4D5B0] dark:bg-[#3A2F22] rounded flex items-center justify-center shadow-sm">
                    <Book size={20} className="text-[#4A3F33] dark:text-[#A08B6D]" />
                  </div>
                )}
              </button>
              <div className="flex-1 min-w-0 pr-6">
                <button onClick={() => navigate('/library/book', { state: { book } })} className="block text-left">
                  <h4 className="font-semibold text-sm text-[#1E4D3B] dark:text-[#E7DCC6] group-hover:text-[#B4552D] dark:group-hover:text-[#C99B2F] transition-colors truncate">
                    {book.title}
                  </h4>
                </button>
                <p className="text-xs text-[#6B5D4F] dark:text-[#A08B6D] mt-1 truncate">
                  {book.author_name?.[0] || 'Unknown Author'}
                </p>
                <div className="mt-2 flex justify-end gap-2">
                  <button 
                    onClick={() => toggleSave('books', book)}
                    className={`p-1 rounded-full transition-colors ${isSaved ? 'bg-[#F3E6C8] text-[#B4552D]' : 'text-[#4A3F33] dark:text-[#A08B6D] hover:bg-[#E4D5B0] dark:hover:bg-[#3A2F22]'}`}
                    title={isSaved ? 'Unsave' : 'Save'}
                  >
                    <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
                  </button>
                  <button onClick={() => navigate('/library/book', { state: { book } })} className="p-1 text-[#4A3F33] dark:text-[#A08B6D] hover:text-[#B4552D]">
                    <ExternalLink size={14} />
                  </button>
                </div>
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
};

export default LibraryWidget;
