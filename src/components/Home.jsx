import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, Newspaper, Calendar, GraduationCap, Users, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SectionHeader, ZelligeStar } from './ui/designSystem';
import { translations } from '../translations/dictionary';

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

const Section = ({ title, subtitle, icon: Icon, children, bgClass, linkText, linkUrl, colorTheme, eyebrow, arTitle }) => {
  const navigate = useNavigate();
  const tone = colorTheme === 'green' ? 'palm' : colorTheme === 'blue' || colorTheme === 'gold' ? 'gold' : 'clay';
  const band = tone === 'palm'
    ? 'bg-[#0F2A4A] dark:bg-[#0F2A4A] border-y border-[#0F2A4A] dark:border-[#0F2A4A]'
    : tone === 'gold'
    ? 'bg-gitm-paper dark:bg-gitm-cardDark border-y border-gitm-sandDeep dark:border-gitm-borderDark'
    : '';
  return (
    <section className={`py-14 md:py-20 ${band}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader icon={Icon} title={title} subtitle={subtitle} tone={tone} action={linkUrl ? () => navigate(linkUrl) : undefined} actionLabel={linkText} eyebrow={eyebrow} arTitle={arTitle} inverse={tone === 'palm'} />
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

      <LazySection><Suspense fallback={null}><PartnersSlider />
      <div className="mx-auto mt-8 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mb-4 text-center text-[11px] font-bold uppercase tracking-[0.3em] text-[#1D6FE0] dark:text-[#E8C87A]">{t('partners.eyebrow')}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-y border-[#C99B2F]/40 py-5">
          {[t('partners.cat1'), t('partners.cat2'), t('partners.cat3'), t('partners.cat4')].map((c) => (
            <span key={c} className="flex items-center gap-2 text-sm font-semibold text-[#17233B] dark:text-[#FFF8EC]"><ZelligeStar className="h-4 w-4 text-[#9C7A1E]" />{c}</span>
          ))}
        </div>
      </div>
</Suspense></LazySection>

      {/* 1. News Section */}
      <Section
        title={t('home.newsTitle')}
        subtitle={t('home.newsSubtitle')}
        eyebrow={'01 — ' + t('home.newsEyebrow')} arTitle={translations.ar.home.newsTitle}
        icon={Newspaper}
        bgClass="bg-[#FFFFFF]/10 dark:bg-[#0B1B30]/20 backdrop-blur-sm border-b border-[#FFFFFF]/20 dark:border-[#FFFFFF]/5"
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
        eyebrow={'02 — ' + t('home.eventsEyebrow')} arTitle={translations.ar.home.eventsTitle}
        icon={Calendar}
        bgClass="bg-[#0B1B30]/5 dark:bg-[#0B1B30]/30 backdrop-blur-md border-b border-[#FFFFFF]/20 dark:border-[#FFFFFF]/5"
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
        eyebrow={'03 — ' + t('home.academyEyebrow')} arTitle={translations.ar.home.academyTitle}
        icon={GraduationCap}
        bgClass="bg-[#FFFFFF]/10 dark:bg-[#0B1B30]/20 backdrop-blur-sm border-b border-[#FFFFFF]/20 dark:border-[#FFFFFF]/5"
        colorTheme="green"
        linkText={t('home.academyExplore')}
        linkUrl="/academy"
      >
        <div className="glass-card p-4 md:p-10 rounded-2xl md:rounded-3xl shadow-xl">
          <LazySection><Suspense fallback={null}><AcademySlider /></Suspense></LazySection>
        </div>
      </Section>

      {/* 4. Team Section */}
      <Section
        title={t('home.teamTitle')}
        subtitle={t('home.teamSubtitle')}
        eyebrow={'04 — ' + t('home.teamEyebrow')} arTitle={translations.ar.home.teamTitle}
        icon={Users}
        bgClass="bg-[#0B1B30]/5 dark:bg-[#0B1B30]/30 backdrop-blur-md"
        colorTheme="red"
        linkText={t('home.teamAbout')}
        linkUrl="/about-us"
      >
        <div className="glass-card p-4 md:p-8 rounded-2xl md:rounded-3xl shadow-xl">
          <LazySection><Suspense fallback={null}><TeamShowcase /></Suspense></LazySection>
        </div>
      </Section>

      {/* 5. Join GITM Section */}
      <Section
        title={t('home.joinTitle')}
        subtitle={t('home.joinSubtitle')}
        icon={UserPlus}
        bgClass="bg-[#FFFFFF]/10 dark:bg-[#0B1B30]/20 backdrop-blur-sm border-b border-[#FFFFFF]/20 dark:border-[#FFFFFF]/5"
        colorTheme="blue"
      >
        <div className="glass-card p-5 md:p-12 rounded-2xl md:rounded-3xl shadow-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 md:gap-12 bg-gitm-clay dark:bg-gitm-clayDeep border-gitm-gold/50">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-bold text-gitm-paper dark:text-gitm-textDark mb-4 leading-snug">
              {lang === 'ar'
                ? 'معايير الانضمام إلى الجمعية'
                : lang === 'fr'
                  ? "Critères d'adhésion à l'association"
                  : 'Association Membership Criteria'}
            </h3>
            <ul className="space-y-3 mb-2 md:mb-6 text-sm md:text-base text-gitm-sand dark:text-gitm-sand leading-relaxed">
              <li className="flex items-start gap-2.5">
                <ArrowRight size={18} className={`mt-1 text-[#9C7A1E] dark:text-[#E8C87A] shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                <span>{lang === 'ar' ? 'طالب هندسة أو تكنولوجيا، أو خريج شغوف بالابتكار.' : 'Engineering or technology student, or a graduate passionate about innovation.'}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ArrowRight size={18} className={`mt-1 text-[#9C7A1E] dark:text-[#E8C87A] shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                <span>{lang === 'ar' ? 'الالتزام بحضور الفعاليات والمساهمة الفعالة في مشاريع الجمعية.' : "Commitment to attend events and actively contribute to the association's projects."}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ArrowRight size={18} className={`mt-1 text-[#9C7A1E] dark:text-[#E8C87A] shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                <span>{lang === 'ar' ? 'الموافقة على سياسة الخصوصية وقانون الجمعية الداخلي.' : "Agreement to the privacy policy and the association's internal regulations."}</span>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-3 md:gap-4 w-full md:w-auto">
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-gitm btn-gitm-gold w-full md:w-auto min-h-[48px] text-base md:text-lg"
              >
                <UserPlus size={20} className="md:w-[22px] md:h-[22px]" />
                <span>{lang === 'ar' ? 'أنت عضو في GITM، افتح لوحة التحكم' : lang === 'fr' ? 'Vous êtes membre GITM, ouvrir le tableau de bord' : 'You are a GITM member, open your dashboard'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="inline-flex items-center justify-center gap-2 rounded-[3px] bg-[#FFFFFF] px-8 py-3.5 text-sm font-bold text-[#1D6FE0] shadow-lg transition hover:bg-[#FFFFFF] w-full md:w-auto min-h-[48px] text-base md:text-lg"
              >
                <UserPlus size={20} className="md:w-[22px] md:h-[22px]" />
                <span>{t('home.joinCta')} ↗</span>
              </button>
            )}
          </div>
        </div>
      </Section>

    </div>
  );
}
