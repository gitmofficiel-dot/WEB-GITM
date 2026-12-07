import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Globe, ChevronLeft, ExternalLink, Loader } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const txt = (lang, en, ar, fr, zh) => lang === 'ar' ? ar : lang === 'fr' ? fr : lang === 'zh' ? zh : en;

export default function GlobalNewsDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const { currentUser: user } = useAuth();
  
  const newsItem = location.state?.newsItem;

  if (!newsItem) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-[#B4552D] mb-4">{txt(lang, 'Article not found', 'المقال غير موجود', 'Article non trouvé', '文章未找到')}</h2>
        <button onClick={() => navigate(-1)} className="btn-primary px-6 py-2 rounded-full flex items-center gap-2">
          <ChevronLeft className={lang === 'ar' ? 'rotate-180' : ''} /> {txt(lang, 'Go Back', 'العودة', 'Retour', '返回')}
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-4 flex flex-col items-center justify-center grid-bg text-[#1E4D3B] dark:text-[#E7DCC6]">
        <div className="max-w-md w-full glass-card p-10 rounded-3xl text-center shadow-2xl border border-[#E4D5B0] dark:border-[#2B2118] animate-fade-in-up">
           <div className="w-24 h-24 bg-[#EFE3CB] dark:bg-[#221B14] rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
             <svg className="w-12 h-12 text-[#B4552D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
             </svg>
           </div>
           <h2 className="text-3xl font-bold font-sans font-bold tracking-tight mb-4">
             {txt(lang, 'Members Only', 'محتوى حصري للأعضاء', 'Membres Uniquement', '仅限会员')}
           </h2>
           <p className="text-[#4A3F33] dark:text-[#A08B6D] mb-8 leading-relaxed">
             {txt(lang, 'You must create a free account or log in to read full articles and access the library.', 'يجب عليك تسجيل الدخول أو إنشاء حساب مجاني لتتمكن من قراءة المقالات وتصفح المكتبة.', 'Vous devez créer un compte gratuit ou vous connecter pour lire.', '您必须创建一个免费帐户或登录。')}
           </p>
           <div className="flex flex-col gap-4">
             <button onClick={() => navigate('/login')} className="btn-primary py-4 rounded-xl font-bold w-full text-lg shadow-lg hover:shadow-[#B4552D]/30 transition-all hover:-translate-y-1">
               {txt(lang, 'Log In', 'تسجيل الدخول', 'Connexion', '登录')}
             </button>
             <button onClick={() => navigate('/register')} className="bg-[#FFFDF7] dark:bg-[#221B14] text-[#8F3E1E] dark:text-[#C99B2F] border-2 border-[#E4D5B0] dark:border-[#3A2F22] py-4 rounded-xl font-bold w-full hover:bg-[#F6EFE3] dark:hover:bg-[#3A2F22] transition-all text-lg">
               {txt(lang, 'Create Free Account', 'إنشاء حساب مجاني', 'Créer un compte', '创建免费帐户')}
             </button>
             <button onClick={() => navigate(-1)} className="mt-4 text-[#6B5D4F] hover:text-[#8F3E1E] dark:hover:text-[#C99B2F] text-sm font-medium transition-colors">
               {txt(lang, 'Go Back', 'العودة', 'Retour', '返回')}
             </button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 grid-bg relative overflow-hidden text-[#1E4D3B] dark:text-[#E7DCC6] transition-colors duration-300 flex flex-col">
      <div className="max-w-6xl w-full mx-auto relative z-10 animate-fade-in-up flex flex-col h-[85vh]">
        
        <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-2 text-[#6B5D4F] hover:text-[#8F3E1E] dark:hover:text-[#C99B2F] font-medium transition-colors w-fit">
          <ChevronLeft size={20} className={lang === 'ar' ? 'rotate-180' : ''} />
          {txt(lang, 'Back', 'العودة', 'Retour', '返回')}
        </button>

        <div className="bg-[#F6EFE3] dark:bg-[#17110C] w-full rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-[#C9A86A] dark:border-[#2B2118] flex-1">
          <div className="flex items-center justify-between p-4 border-b border-[#C9A86A] dark:border-[#2B2118] bg-[#F6EFE3] dark:bg-[#17110C]/50">
            <div className="flex items-center gap-3">
              <Globe className="text-[#B4552D] shrink-0" size={24} />
              <h3 className="font-bold text-lg text-[#1E4D3B] dark:text-[#FFF8EC] line-clamp-1 pr-4">{newsItem.title}</h3>
            </div>
            {newsItem.url && (
              <a href={newsItem.url} target="_blank" rel="noopener noreferrer" className="p-2 text-[#6B5D4F] hover:bg-[#E4D5B0] dark:hover:bg-[#F6EFE3] dark:bg-[#221B14] rounded-xl transition-colors flex items-center gap-2 text-sm font-semibold whitespace-nowrap" title="Open Original">
                <ExternalLink size={18} />
                <span className="hidden sm:inline">{txt(lang, 'Original URL', 'الرابط الأصلي', 'Lien original', '原链接')}</span>
              </a>
            )}
          </div>
          <div className="flex-1 bg-[#FFFDF7] dark:bg-[#17110C] relative flex items-center justify-center p-6">
            {newsItem.isApi ? (
              <div className="max-w-3xl w-full flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-gradient-to-tr from-[#C99B2F] to-[#B4552D] rounded-full flex items-center justify-center shadow-lg shadow-[#B4552D]/30 mb-4">
                  <Globe className="text-[#FFF8EC] w-10 h-10" />
                </div>
                <h2 className="text-2xl md:text-4xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC] leading-tight">
                  {newsItem.title}
                </h2>
                <div className="flex items-center gap-4 text-sm font-semibold text-[#6B5D4F] dark:text-[#A08B6D] bg-[#EFE6D2] dark:bg-[#221B14] px-4 py-2 rounded-full">
                  <span>Source: {newsItem.by || newsItem.author || 'Global Tech News'}</span>
                </div>
                <div className="p-6 bg-[#F6EFE3] dark:bg-[#17110C] rounded-2xl border border-[#E4D5B0] dark:border-[#2B2118] w-full shadow-inner mt-4">
                  <p className="text-lg text-[#4A3F33] dark:text-[#D9B98A] leading-relaxed mb-6">
                    {lang === 'ar' ? 'هذا المقال الإخباري من مصدر خارجي عالمي. يمكنك قراءة المقال الكامل باللغة الأصلية أو استخدام أداة المترجم الذكي لدينا لترجمته.' :
                     lang === 'fr' ? 'Cet article provient d\'une source externe. Lisez-le dans la langue d\'origine ou utilisez notre traducteur IA.' :
                     lang === 'zh' ? '这篇新闻文章来自全球外部来源。您可以用原始语言阅读整篇文章，或使用我们的AI翻译工具。' :
                     'This news article is from an external global source. You can read the full article in its original language or use our AI Translator tool.'}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <a 
                      href={newsItem.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="px-8 py-4 bg-gradient-to-r from-[#B4552D] to-[#B4552D] text-[#FFF8EC] font-bold rounded-xl shadow-lg hover:shadow-[#B4552D]/50 hover:-translate-y-1 transition-all flex items-center gap-2 w-full sm:w-auto justify-center text-lg"
                    >
                      <span>{txt(lang, 'Read Full Article', 'قراءة المقال الكامل', 'Lire l\'article complet', '阅读全文')}</span>
                      <ExternalLink size={20} />
                    </a>
                    {newsItem.url && (
                      <a 
                        href={`https://translate.google.com/translate?sl=auto&tl=${lang}&u=${encodeURIComponent(newsItem.url)}`}
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="px-8 py-4 bg-[#E7DCC6] dark:bg-[#221B14] text-[#1E4D3B] dark:text-[#FFF8EC] font-bold rounded-xl shadow-md hover:bg-[#D9B98A] dark:hover:bg-[#3A2F22] hover:-translate-y-1 transition-all flex items-center gap-2 w-full sm:w-auto justify-center text-lg border border-[#D9B98A] dark:border-[#3A2F22]"
                      >
                        <Globe size={20} className="text-[#8F3E1E] dark:text-[#C99B2F]" />
                        <span>{txt(lang, 'Google Translate', 'ترجمة عبر جوجل', 'Traduire via Google', '谷歌翻译')}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-2xl text-center p-8">
                <h2 className="text-3xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-6">{newsItem.title}</h2>
                <div className="prose dark:prose-invert text-[#4A3F33] dark:text-[#D9B98A] leading-relaxed text-lg mx-auto">
                  {lang === 'ar' ? newsItem.summary_ar : newsItem.summary_en || newsItem.summary_fr || newsItem.summary_ar}
                </div>
                <p className="mt-8 text-sm text-[#4A3F33] dark:text-[#A08B6D] font-bold bg-[#EFE6D2] dark:bg-[#221B14] w-fit mx-auto px-4 py-2 rounded-full">
                  Source: GITM Official • {newsItem.author}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
