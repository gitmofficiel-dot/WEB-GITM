import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, Newspaper, Calendar, GraduationCap, Users, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import Hero from './Hero';
const LatestNews = lazy(() => import('./LatestNews'));
const TechExhibitions = lazy(() => import('./TechExhibitions'));
const AcademySlider = lazy(() => import('./AcademySlider'));
const TeamShowcase = lazy(() => import('./TeamShowcase'));
const PartnersSlider = lazy(() => import('./PartnersSlider'));

// Section Component for Moroccan Vision Design

// Below-the-fold home sections: their code (and their Firestore /
// animation imports) is only fetched when the section is about to
// scroll into view, instead of blocking the first paint. Hero stays
// eager - it is the first thing on the page.
const LazySection = ({ children, minHeight = 320 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const observer = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { setVisible(true); observer.disconnect(); } }, { rootMargin: '600px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (<div ref={ref} style={visible ? undefined : { minHeight }}>{visible ? children : null}</div>);
};

const Section = ({ title, subtitle, icon: Icon, children, bgClass, linkText, linkUrl, colorTheme }) => {
  const { lang } = useLanguage();
  const navigate = useNavigate();

  let accentColor, accentBg;
  switch (colorTheme) {
    case 'red':
      accentColor = 'text-gitm-red';
      accentBg = 'bg-gitm-red/20 dark:bg-gitm-red/30';
      break;
    case 'green':
      accentColor = 'text-gitm-green';
      accentBg = 'bg-gitm-green/20 dark:bg-gitm-green/30';
      break;
    case 'blue':
      accentColor = 'text-gitm-blue';
      accentBg = 'bg-gitm-blue/20 dark:bg-gitm-blue/30';
      break;
    default:
      accentColor = 'text-gitm-red';
      accentBg = 'bg-gitm-red/20 dark:bg-gitm-red/30';
  }

  return (
    <section className={`w-full py-8 md:py-20 relative ${bgClass}`}>
      <div className="container mx-auto max-w-7xl relative z-10 px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-5 md:mb-12 gap-3 md:gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2 md:mb-4">
              <div className={`p-2.5 md:p-3 rounded-xl shrink-0 ${accentBg} backdrop-blur-sm`}>
                <Icon size={20} className={`md:w-7 md:h-7 ${accentColor}`} />
              </div>
              <h2 className="text-xl sm:text-2xl md:text-5xl font-bold tracking-tight text-gitm-textLight dark:text-white leading-snug break-words">
                {title}
              </h2>
            </div>
            {subtitle && (
              <p className="text-slate-700 dark:text-slate-300 text-sm md:text-lg max-w-3xl rtl:ml-0 font-medium leading-relaxed mt-1 md:mt-0">
                {subtitle}
              </p>
            )}
          </div>
          {linkText && linkUrl && (
            <button
              type="button"
              onClick={() => navigate(linkUrl)}
              className={`inline-flex items-center gap-2 min-h-[44px] md:min-h-0 self-start md:self-auto text-sm md:text-base font-bold ${accentColor} hover:underline transition-all whitespace-nowrap`}
            >
              <span>{linkText}</span>
              <ArrowRight size={18} className={lang === 'ar' ? 'rotate-180' : ''} />
            </button>
          )}
        </div>
        {children}
      </div>
    </section>
  );
};

export default function Home() {
  const { currentUser } = useAuth();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col w-full bg-transparent">

      <Hero />

      <LazySection><Suspense fallback={null}><PartnersSlider /></Suspense></LazySection>

      {/* 1. News Section */}
      <Section
        title={t('home.newsTitle')}
        subtitle={t('home.newsSubtitle')}
        icon={Newspaper}
        bgClass="bg-white/10 dark:bg-black/20 backdrop-blur-sm border-b border-white/20 dark:border-white/5"
        colorTheme="red"
        linkText={t('home.newsBrowseAll')}
        linkUrl="/news"
      >
        <div className="glass-card p-4 md:p-8 rounded-2xl md:rounded-3xl shadow-xl">
          <LazySection><Suspense fallback={null}><LatestNews /></Suspense></LazySection>
        </div>
      </Section>

      {/* 2. Events Section */}
      <Section
        title={t('home.eventsTitle')}
        subtitle={t('home.eventsSubtitle')}
        icon={Calendar}
        bgClass="bg-black/5 dark:bg-black/30 backdrop-blur-md border-b border-white/20 dark:border-white/5"
        colorTheme="blue"
        linkText={t('home.eventsSchedule')}
        linkUrl="/events"
      >
        <div className="glass-card p-4 md:p-8 rounded-2xl md:rounded-3xl shadow-xl">
          <LazySection><Suspense fallback={null}><TechExhibitions /></Suspense></LazySection>
        </div>
      </Section>

      {/* 3. Academy Section */}
      <Section
        title={t('home.academyTitle')}
        subtitle={t('home.academySubtitle')}
        icon={GraduationCap}
        bgClass="bg-white/10 dark:bg-black/20 backdrop-blur-sm border-b border-white/20 dark:border-white/5"
        colorTheme="green"
        linkText={t('home.academyExplore')}
        linkUrl="/academy"
      >
        <div className="glass-card p-4 md:p-10 rounded-2xl md:rounded-3xl shadow-xl">
          <LazySection><Suspense fallback={null}><AcademySlider /></Suspense></LazySection>
        </div>
      </Section>

      {/* 4. Join GITM Section */}
      <Section
        title={t('home.joinTitle')}
        subtitle={t('home.joinSubtitle')}
        icon={UserPlus}
        bgClass="bg-white/10 dark:bg-black/20 backdrop-blur-sm border-b border-white/20 dark:border-white/5"
        colorTheme="blue"
      >
        <div className="glass-card p-5 md:p-12 rounded-2xl md:rounded-3xl shadow-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 md:gap-12 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/30 dark:to-slate-900/50 border border-slate-200/80 dark:border-slate-700/60">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-bold text-gitm-textLight dark:text-white mb-4 leading-snug">
              {lang === 'ar'
                ? 'معايير الانضمام إلى الجمعية'
                : lang === 'fr'
                  ? "Critères d'adhésion à l'association"
                  : 'Association Membership Criteria'}
            </h3>
            <ul className="space-y-3 mb-2 md:mb-6 text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <ArrowRight size={18} className={`mt-1 text-blue-600 dark:text-blue-400 shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                <span>{lang === 'ar' ? 'طالب هندسة أو تكنولوجيا، أو خريج شغوف بالابتكار.' : 'Engineering or technology student, or a graduate passionate about innovation.'}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ArrowRight size={18} className={`mt-1 text-blue-600 dark:text-blue-400 shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                <span>{lang === 'ar' ? 'الالتزام بحضور الفعاليات والمساهمة الفعالة في مشاريع الجمعية.' : "Commitment to attend events and actively contribute to the association's projects."}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ArrowRight size={18} className={`mt-1 text-blue-600 dark:text-blue-400 shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                <span>{lang === 'ar' ? 'الموافقة على سياسة الخصوصية وقانون الجمعية الداخلي.' : "Agreement to the privacy policy and the association's internal regulations."}</span>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-3 md:gap-4 w-full md:w-auto">
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="w-full md:w-auto min-h-[48px] bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-6 md:px-8 py-3.5 md:py-4 rounded-xl font-bold text-base md:text-lg flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                <UserPlus size={20} className="md:w-[22px] md:h-[22px]" />
                <span>{lang === 'ar' ? 'أنت عضو في GITM، افتح لوحة التحكم' : lang === 'fr' ? 'Vous êtes membre GITM, ouvrir le tableau de bord' : 'You are a GITM member, open your dashboard'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="w-full md:w-auto min-h-[48px] bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-6 md:px-8 py-3.5 md:py-4 rounded-xl font-bold text-base md:text-lg flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <UserPlus size={20} className="md:w-[22px] md:h-[22px]" />
                <span>{lang === 'ar' ? 'سجل كعضو جديد' : 'Register as a New Member'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="w-full md:w-auto min-h-[48px] bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 px-6 md:px-8 py-3.5 md:py-4 rounded-xl font-bold text-base md:text-lg flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98]"
            >
              <span>{lang === 'ar' ? 'تواصل معنا للاستفسار' : 'Contact Us for Inquiries'}</span>
            </button>
          </div>
        </div>
      </Section>

      {/* 5. Team Section */}
      <Section
        title={t('home.teamTitle')}
        subtitle={t('home.teamSubtitle')}
        icon={Users}
        bgClass="bg-black/5 dark:bg-black/30 backdrop-blur-md"
        colorTheme="red"
        linkText={t('home.teamAbout')}
        linkUrl="/about-us"
      >
        <div className="glass-card p-4 md:p-8 rounded-2xl md:rounded-3xl shadow-xl">
          <LazySection><Suspense fallback={null}><TeamShowcase /></Suspense></LazySection>
        </div>
      </Section>

    </div>
  );
}
