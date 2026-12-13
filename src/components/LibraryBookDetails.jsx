import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Globe, ChevronLeft, ExternalLink, Bookmark, Book } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { toast } from '../utils/toast';

const txt = (lang, en, ar, fr, zh) => lang === 'ar' ? ar : lang === 'fr' ? fr : lang === 'zh' ? zh : en;

export default function LibraryBookDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, savedItems, toggleSave } = useLanguage();
  const { currentUser: user } = useAuth();
  
  const book = location.state?.book;

  if (!book) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-[#1D6FE0] mb-4">{txt(lang, 'Book not found', 'الكتاب غير موجود', 'Livre non trouvé', '书籍未找到')}</h2>
        <button onClick={() => navigate('/library')} className="btn-primary px-6 py-2 rounded-full flex items-center gap-2">
          <ChevronLeft className={lang === 'ar' ? 'rotate-180' : ''} /> {txt(lang, 'Go Back', 'العودة', 'Retour', '返回')}
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-4 flex flex-col items-center justify-center grid-bg text-[#0F2A4A] dark:text-[#E2E8F0]">
        <div className="max-w-md w-full glass-card p-10 rounded-3xl text-center shadow-2xl border border-[#D9E6F5] dark:border-[#23405F] animate-fade-in-up">
           <div className="w-24 h-24 bg-[#EEF4FB] dark:bg-[#12263F] rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
             <svg className="w-12 h-12 text-[#1D6FE0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
             </svg>
           </div>
           <h2 className="text-3xl font-bold font-sans font-bold tracking-tight mb-4">
             {txt(lang, 'Members Only', 'محتوى حصري للأعضاء', 'Membres Uniquement', '仅限会员')}
           </h2>
           <p className="text-[#5B6B82] dark:text-[#7C8DA6] mb-8 leading-relaxed">
             {txt(lang, 'You must create a free account or log in to read full articles and access the library.', 'يجب عليك تسجيل الدخول أو إنشاء حساب مجاني لتتمكن من قراءة المقالات وتصفح المكتبة.', 'Vous devez créer un compte gratuit ou vous connecter pour lire.', '您必须创建一个免费帐户或登录。')}
           </p>
           <div className="flex flex-col gap-4">
             <button onClick={() => navigate('/login')} className="btn-primary py-4 rounded-xl font-bold w-full text-lg shadow-lg hover:shadow-[#1D6FE0]/30 transition-all hover:-translate-y-1">
               {txt(lang, 'Log In', 'تسجيل الدخول', 'Connexion', '登录')}
             </button>
             <button onClick={() => navigate('/register')} className="bg-[#FFFFFF] dark:bg-[#12263F] text-[#0F2A4A] dark:text-[#9C7A1E] border-2 border-[#D9E6F5] dark:border-[#23405F] py-4 rounded-xl font-bold w-full hover:bg-[#FFFFFF] dark:hover:bg-[#23405F] transition-all text-lg">
               {txt(lang, 'Create Free Account', 'إنشاء حساب مجاني', 'Créer un compte', '创建免费帐户')}
             </button>
             <button onClick={() => navigate(-1)} className="mt-4 text-[#5B6B82] hover:text-[#0F2A4A] dark:hover:text-[#9C7A1E] text-sm font-medium transition-colors">
               {txt(lang, 'Go Back', 'العودة', 'Retour', '返回')}
             </button>
           </div>
        </div>
      </div>
    );
  }

  const isSaved = savedItems?.books?.some(b => b.key === book.key);

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 grid-bg relative overflow-hidden text-[#0F2A4A] dark:text-[#E2E8F0] transition-colors duration-300 flex flex-col pt-24">
      <div className="max-w-6xl w-full mx-auto relative z-10 animate-fade-in-up flex flex-col h-auto min-h-[80vh]">
        
        <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-2 text-[#5B6B82] hover:text-[#0F2A4A] dark:hover:text-[#9C7A1E] font-medium transition-colors w-fit bg-[#FFFFFF]/50 dark:bg-[#12263F]/50 px-4 py-2 rounded-full backdrop-blur-sm border border-[#EEF4FB] dark:border-[#23405F]">
          <ChevronLeft size={20} className={lang === 'ar' ? 'rotate-180' : ''} />
          {txt(lang, 'Back to Library', 'العودة للمكتبة', 'Retour à la bibliothèque', '返回图书馆')}
        </button>

        <div className="bg-[#FFFFFF] dark:bg-[#0B1B30] w-full rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-[#C99B2F] dark:border-[#23405F] flex-1">
          <div className="flex items-center justify-between p-4 border-b border-[#C99B2F] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30]/50">
            <div className="flex items-center gap-3">
              <BookOpen className="text-[#1D6FE0] shrink-0" size={24} />
              <h3 className="font-bold text-lg text-[#0F2A4A] dark:text-[#FFF8EC] line-clamp-1 pr-4">{book.title}</h3>
            </div>
            {book.previewLink && (
              <a href={book.previewLink} target="_blank" rel="noopener noreferrer" className="p-2 text-[#5B6B82] hover:bg-[#D9E6F5] dark:hover:bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl transition-colors flex items-center gap-2 text-sm font-semibold whitespace-nowrap" title="Preview Original">
                <ExternalLink size={18} />
                <span className="hidden sm:inline">{txt(lang, 'Preview Link', 'رابط المعاينة الأصلي', 'Lien original', '预览链接')}</span>
              </a>
            )}
          </div>
          <div className="flex-1 bg-[#FFFFFF] dark:bg-[#0B1B30] relative overflow-y-auto p-6 md:p-12">
            <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-12">
              {/* Book Cover */}
              <div className="w-full md:w-1/3 flex flex-col items-center">
                <div className="w-64 h-96 md:w-full md:h-[500px] rounded-xl overflow-hidden shadow-2xl border-4 border-[#FFFFFF] dark:border-[#23405F] relative">
                  {book.cover_i ? (
                    <img src={book.cover_i} alt={book.title} className="w-full h-full object-cover" width={800} height={600} loading="lazy" decoding="async" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-[#C99B2F] to-[#1D6FE0] flex items-center justify-center">
                      <Book size={80} className="text-[#FFF8EC]/50" />
                    </div>
                  )}
                </div>
              </div>

              {/* Book Details */}
              <div className="w-full md:w-2/3 flex flex-col">
                <div className="inline-flex items-center gap-2 mb-4">
                  <span className="px-4 py-1.5 bg-[#EEF4FB] dark:bg-[#12263F]/30 text-[#7E3A1E] dark:text-[#9C7A1E] text-sm font-bold uppercase tracking-wider rounded-full">
                    GITM Academy Library
                  </span>
                  <span className="px-4 py-1.5 bg-[#E2E8F0] dark:bg-[#12263F] text-[#5B6B82] dark:text-[#A9BCD4] text-sm font-bold rounded-full">
                    {book.first_publish_year || 'Unknown Year'}
                  </span>
                </div>

                <h1 className="text-4xl md:text-5xl font-black text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 leading-tight tracking-tight">
                  {book.title}
                </h1>
                <h2 className="text-2xl text-[#5B6B82] dark:text-[#7C8DA6] mb-8 flex items-center gap-2">
                  <span className="font-semibold">{lang === 'ar' ? 'المؤلف:' : 'Author:'}</span> 
                  <span className="text-[#1D6FE0] dark:text-[#9C7A1E]">{book.author_name?.[0] || 'Unknown'}</span>
                </h2>

                <div className="prose dark:prose-invert mb-10 text-[#5B6B82] dark:text-[#A9BCD4] leading-relaxed max-w-none text-lg bg-[#FFFFFF] dark:bg-[#0B1B30]/50 p-6 rounded-2xl border border-[#EEF4FB] dark:border-[#23405F] shadow-inner">
                  <p>
                    {lang === 'ar' ? 'هذا الكتاب متوفر الآن للطلاب والباحثين في أكاديمية GITM للابتكار. يمكنك تحميل نسخة PDF أو قراءته عبر المنصة.' : 'This book is now available for students and researchers at GITM Innovation Academy. You can download a PDF copy or read it on the platform.'}
                  </p>
                  {book.publisher && (
                    <p className="mt-4"><strong className="text-[#17233B] dark:text-[#E2E8F0]">{lang === 'ar' ? 'الناشر:' : 'Publisher:'}</strong> {book.publisher[0]}</p>
                  )}
                  {book.subject && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {book.subject.slice(0, 8).map(sub => (
                        <span key={sub} className="text-sm font-medium bg-[#FFFFFF] dark:bg-[#12263F] text-[#5B6B82] dark:text-[#7C8DA6] px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#23405F] shadow-sm">#{sub}</span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 mt-auto">
                  <button 
                    onClick={() => toast.info(lang === 'ar' ? 'جاري تحضير ملف PDF للتحميل...' : 'Preparing PDF file for download...')}
                    className="flex-1 bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] hover:from-[#C99B2F] hover:to-[#1D6FE0] text-[#FFF8EC] py-4 px-8 rounded-xl font-bold text-lg shadow-lg hover:shadow-[#1D6FE0]/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    {lang === 'ar' ? 'تحميل الكتاب (PDF)' : 'Download PDF'}
                  </button>
                  
                  <button 
                    onClick={() => toggleSave('books', book)}
                    className="px-8 py-4 bg-[#FFFFFF] dark:bg-[#12263F] text-[#0F2A4A] dark:text-[#FFF8EC] border-2 border-[#D9E6F5] dark:border-[#23405F] rounded-xl font-bold text-lg hover:bg-[#FFFFFF] dark:hover:bg-[#23405F] transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Bookmark size={24} className={isSaved ? 'fill-[#1D6FE0] text-[#1D6FE0]' : ''} />
                    {lang === 'ar' ? 'حفظ للمفضلة' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
