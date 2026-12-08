import React from 'react';
import { ArrowRight, ImageOff } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/* Eight-pointed Zellige star: two squares, one rotated 45 degrees. */
export function ZelligeStar({ className = 'w-5 h-5', strokeWidth = 1.4 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" stroke="currentColor" strokeWidth={strokeWidth} />
      <rect x="6" y="6" width="12" height="12" stroke="currentColor" strokeWidth={strokeWidth} transform="rotate(45 12 12)" />
    </svg>
  );
}

export function ZelligeDivider({ className = '', tone = 'gold' }) {
  const color = tone === 'clay' ? 'text-gitm-clay' : tone === 'palm' ? 'text-gitm-palm' : 'text-gitm-gold';
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gitm-ink/15" />
      <span className={color}><ZelligeStar className="w-4 h-4" /></span>
      <span className={`${color} opacity-60`}><ZelligeStar className="w-3 h-3" /></span>
      <span className={color}><ZelligeStar className="w-4 h-4" /></span>
      <span className="h-px flex-1 bg-gitm-ink/15" />
    </div>
  );
}

/* Shared section header: diamond icon chip, display title, plain subtitle. */
export function SectionHeader({ icon: Icon, title, subtitle, tone = 'clay', action, actionLabel, eyebrow = '', arTitle = '', inverse = false }) {
  const chip = tone === 'gold' ? 'gitm-diamond-gold' : tone === 'palm' ? 'gitm-diamond-palm' : tone === 'ink' ? 'gitm-diamond-ink' : 'gitm-diamond-clay';
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8 md:mb-10">
      <div className="flex items-start gap-4 md:gap-5">
        {Icon && (
          <span className={`gitm-diamond ${chip} mt-1`}><Icon className="w-6 h-6" /></span>
        )}
        <div>
          {eyebrow && (<p className={"mb-2 text-[11px] font-bold uppercase tracking-[0.3em] " + (inverse ? "text-[#E8C87A]" : "text-[#1D6FE0] dark:text-[#E8C87A]")}>{eyebrow}</p>)}
          <h2 className={"font-display text-3xl md:text-4xl leading-tight " + (inverse ? "text-[#FFFFFF] dark:text-[#FFFFFF]" : "text-gitm-ink dark:text-gitm-textDark")}>{title}{arTitle && arTitle !== title && (<span className="mx-3 font-amiri text-2xl text-[#1D6FE0] dark:text-[#E8C87A] md:text-3xl">{arTitle}</span>)}</h2>
          {subtitle && <p className={"mt-2 text-base max-w-2xl leading-relaxed " + (inverse ? "text-[#FFFFFF]/75" : "text-gitm-mutedLight dark:text-gitm-mutedDark")}>{subtitle}</p>}
        </div>
      </div>
      {action && actionLabel && (
        <button onClick={action} className="link-gitm shrink-0 self-start md:self-auto">
          {actionLabel}
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      )}
    </div>
  );
}

/* Honest empty state: never invents content, points to where it will appear. */
export function EmptyState({ icon: Icon, title, message, action, actionLabel }) {
  const { language } = useLanguage();
  return (
    <div className="gitm-card px-6 py-6 text-center">
      <div className="mx-auto mb-4 flex justify-center text-[#1D6FE0] dark:text-[#A9BCD4]">
        {Icon ? <Icon className="w-9 h-9" /> : <ZelligeStar className="w-9 h-9" />}
      </div>
      <p className="font-display text-xl text-gitm-ink dark:text-gitm-textDark">{title}</p>
      {message && <p className="mt-2 text-sm text-gitm-mutedLight dark:text-gitm-mutedDark max-w-md mx-auto leading-relaxed">{message}</p>}
      {action && actionLabel && (
        <button onClick={action} className="link-gitm mt-4 mx-auto">
          {actionLabel}
          <ArrowRight className={`w-4 h-4 ${language === 'ar' ? 'rotate-180' : ''}`} />
        </button>
      )}
    </div>
  );
}

/* Honest no-image state: used wherever a real image is missing.
   Never a stock photo, never a generated picture — just the mark. */
export function NoImage({ icon: Icon, className = '', label }) {
  return (
    <div className={`relative flex items-center justify-center bg-[#EEF4FB] dark:bg-gitm-cardDark ${className}`} role="img" aria-label={label || 'No image'}>
      <div aria-hidden="true" className="absolute inset-0 zellige-band opacity-40" />
      <span className="relative flex flex-col items-center gap-2 text-[#1D6FE0] dark:text-[#A9BCD4]">
        <ZelligeStar className="w-8 h-8" />
        {Icon && <Icon className="w-7 h-7 text-gitm-clay/70" />}
        {label && <span className="sr-only">{label}</span>}
      </span>
      <span aria-hidden="true" className="absolute top-2 start-2 text-gitm-gold/70"><ImageOff className="w-4 h-4" /></span>
    </div>
  );
}
