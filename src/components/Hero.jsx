import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { ZelligeStar, ZelligeDivider } from './ui/designSystem';

/* NOTE: no hero photo is rendered here on purpose. There is no real
   hero/campus photo in the site's data or public assets, and stock
   photos (Unsplash) are not used. When the team supplies a real
   photo, add it here as a photo band below the divider. */
const Hero = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const rawTitles = t('hero.titles');
  const platformLine = Array.isArray(rawTitles) && rawTitles[1] ? rawTitles[1] : '';

  return (
    <section className="relative overflow-hidden bg-gitm-sand dark:bg-gitm-dark">
      <div aria-hidden="true" className="pointer-events-none absolute -top-16 -end-16 text-gitm-gold/25 dark:text-gitm-gold/15">
        <ZelligeStar className="w-72 h-72" strokeWidth={0.5} />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -start-20 text-gitm-clay/15">
        <ZelligeStar className="w-64 h-64" strokeWidth={0.5} />
      </div>

      <div className="relative mx-auto max-w-5xl px-5 sm:px-8 pt-16 pb-12 md:pt-24 md:pb-16 text-center">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }}>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.35em] text-[#1D6FE0] dark:text-[#E8C87A]">{t('hero.eyebrow')}</p>
      <h1 className="font-display text-gitm-clay dark:text-[#E08A5C] text-5xl sm:text-6xl md:text-7xl leading-[1.15] md:leading-[1.1]">
            {t('hero.tagline')}
          </h1>
          {platformLine && (
            <p className="font-display mt-5 text-2xl md:text-3xl text-gitm-ink dark:text-gitm-textDark leading-snug">
              {platformLine}
            </p>
          )}
          <p className="mx-auto mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-gitm-mutedLight dark:text-gitm-mutedDark">
            {t('hero.subtitle')}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button className="btn-gitm btn-gitm-primary w-full sm:w-auto" onClick={() => navigate('/projects-hub')}>
              {t('hero.ctaPrimary')} ↗
            </button>
            <button className="btn-gitm btn-gitm-outline w-full sm:w-auto dark:border-gitm-sand/60 dark:text-gitm-sand dark:hover:bg-gitm-sand dark:hover:text-gitm-ink" onClick={() => navigate('/about-us')}>
              {t('hero.ctaSecondary')} ↗
            </button>
          </div>
        </motion.div>

        <ZelligeDivider className="mt-10 md:mt-12" />

        <button
          type="button"
          aria-label={t('hero.ctaPrimary')}
          onClick={() => window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' })}
          className="mx-auto mt-8 flex h-10 w-10 items-center justify-center rounded-full border border-gitm-ink/25 text-gitm-ink/70 transition hover:border-gitm-clay hover:text-gitm-clay dark:border-gitm-textDark/30 dark:text-gitm-textDark/70"
        >
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </button>
      </div>
    </section>
  );
};

export default Hero;
