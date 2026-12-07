import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Clock, Award, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { NoImage } from './ui/designSystem';

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={14}
        className={star <= Math.floor(rating) ? 'text-[#9C7A1E] fill-[#C99B2F]' : 'text-[#7C8DA6] dark:text-[#5B6B82]'}
      />
    ))}
    <span className="text-xs sm:text-sm font-bold text-[#8F3E1E] dark:text-[#9C7A1E] ml-1 rtl:ml-0 rtl:mr-1">{rating}</span>
  </div>
);

const CourseCard = ({ course, lang }) => {
  const [imgError, setImgError] = useState(false);
  const isCompleted = course.progress === 100;
  const isNew = course.progress === 0;
  const coverUrl = course.image || course.thumbnail || course.coverImage;
  const courseTitle = course.title?.[lang] || course.title?.en || course.title_ar || course.title;

  return (
    <div className="w-full md:w-[340px] md:max-w-[340px] snap-center min-w-0 flex-shrink-0 group">
      <div className="glass-card bg-[#FFFFFF] dark:bg-gitm-cardDark/90 backdrop-blur-sm border border-gitm-sandDeep dark:border-gitm-mutedLight rounded-2xl overflow-hidden shadow-md hover:shadow-2xl hover:shadow-gitm-clay/10 dark:hover:shadow-gitm-gold/10 transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">

        {/* 16:9 Course Cover with Unified Fallback Placeholder */}
        <div className="relative aspect-video w-full overflow-hidden bg-gitm-sandDeep dark:bg-gitm-cardDark">
          {coverUrl && !imgError ? (
            <img
              src={coverUrl}
              alt={courseTitle}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
      <NoImage icon={BookOpen} className="w-full h-full" />
    )}
        </div>

        {/* Card Body */}
        <div className="p-4 md:p-6 flex-1 flex flex-col">
          {/* Category Badge — cleanly separated above title */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${course.badgeColor || 'bg-gitm-goldSoft text-[#8A3E20] dark:bg-[#0F2A4A]/40 dark:text-[#A9BCD4]'}`}>
              {course.category || 'General'}
            </span>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[#5B6B82] dark:text-[#A9BCD4] shrink-0">
              <Clock size={14} className="text-gitm-clay dark:text-gitm-gold" />
              <span className="font-semibold">{course.hours}h</span>
            </div>
          </div>

          {/* Course Title */}
          <h3 className="text-base sm:text-lg font-bold text-gitm-cardDark dark:text-[#FFF8EC] mb-3 leading-snug whitespace-normal break-words group-hover:text-gitm-clay dark:group-hover:text-gitm-gold transition-colors">
            {courseTitle}
          </h3>

          {/* Instructor + Rating */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-9 h-9 shrink-0 rounded-full bg-gradient-to-br ${course.avatarGradient} flex items-center justify-center text-[#FFF8EC] font-bold text-xs shadow ring-2 ring-[#FFFFFF] dark:ring-gitm-mutedLight`}>
                {course.initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4] font-medium">
                  {lang === 'ar' ? 'المدرب' : 'Instructor'}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-gitm-cardDark dark:text-[#FFF8EC] truncate">
                  {course.instructor?.[lang] || course.instructor?.en || course.instructor || 'Unknown'}
                </p>
              </div>
            </div>
            <StarRating rating={course.rating} />
          </div>

          <div className="flex-1" />

          {/* Progress Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#5B6B82] dark:text-[#A9BCD4]">
                {lang === 'ar' ? 'التقدم' : 'Progress'}
              </span>
              <div className="flex items-center gap-1.5">
                {isCompleted && <Award size={14} className="text-gitm-clay" />}
                <span className={`text-xs font-bold ${isCompleted ? 'text-gitm-clay dark:text-[#1D6FE0]' : isNew ? 'text-[#5B6B82] dark:text-[#A9BCD4]' : 'text-gitm-goldDeep dark:text-gitm-gold'}`}>
                  {isCompleted
                    ? (lang === 'ar' ? '✓ مكتمل' : '✓ Completed')
                    : isNew
                      ? (lang === 'ar' ? 'جديد' : 'New')
                      : `${course.progress}%`}
                </span>
              </div>
            </div>
            <div className="w-full bg-[#EEF4FB] dark:bg-gitm-mutedLight/60 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  isCompleted
                    ? 'bg-gradient-to-r from-[#1D6FE0] to-gitm-clay'
                    : 'bg-gradient-to-r from-gitm-clay to-gitm-gold'
                }`}
                style={{ width: `${course.progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AcademySlider = () => {
  const { lang, courses } = useLanguage();
  const navigate = useNavigate();
  const sliderRef = useRef(null);

  const scroll = (direction) => {
    if (sliderRef.current) {
      const { scrollLeft, clientWidth } = sliderRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth * 0.6 : scrollLeft + clientWidth * 0.6;
      sliderRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-4 md:py-16 bg-transparent md:bg-[#FFFFFF]/50 md:dark:bg-[#12263F]/30 overflow-hidden">
      <div className="container mx-auto px-0 md:px-4">
        {/* Header */}
      {/* Slider controls only - the section title is rendered once by Home (SectionHeader, 03). */}
      <div className="flex items-center justify-end gap-2.5 mb-4 md:mb-6">
            <button
              type="button"
              onClick={() => scroll('left')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#FFFFFF] dark:bg-gitm-cardDark border border-gitm-sandDeep dark:border-gitm-mutedLight hover:bg-[#FFFFFF] dark:hover:bg-gitm-clayDeep/30 text-gitm-mutedLight dark:text-gitm-sandDeep hover:text-gitm-clay dark:hover:text-gitm-gold transition-all duration-300 shadow-sm hover:shadow-md"
              aria-label="Scroll left"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#FFFFFF] dark:bg-gitm-cardDark border border-gitm-sandDeep dark:border-gitm-mutedLight hover:bg-[#FFFFFF] dark:hover:bg-gitm-clayDeep/30 text-gitm-mutedLight dark:text-gitm-sandDeep hover:text-gitm-clay dark:hover:text-gitm-gold transition-all duration-300 shadow-sm hover:shadow-md"
              aria-label="Scroll right"
            >
              <ChevronRight size={20} />
            </button>
      </div>
        {/* Slider */}
        <div
          ref={sliderRef}
          className="flex overflow-x-auto gap-4 md:gap-6 pb-4 md:pb-6 snap-x snap-mandatory hide-scrollbar"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {courses && courses.map((course) => {
            const instructorName = typeof course.instructor === 'object'
              ? (course.instructor?.en || course.instructor?.ar || 'CO')
              : (course.instructor || 'CO');

            return (
              <CourseCard
                key={course.id}
                course={{
                  ...course,
                  avatarGradient: course.avatarGradient || 'from-[#0F2A4A] to-gitm-clay',
                  initials: course.initials || instructorName.substring(0, 2).toUpperCase(),
                  progress: course.progress || 0,
                  rating: course.rating || 4.5,
                  hours: course.hours || 10
                }}
                lang={lang}
              />
            );
          })}
          {(!courses || courses.length === 0) && (
            <div className="w-full text-center py-6 text-sm text-[#5B6B82] dark:text-[#A9BCD4]">
              {lang === 'ar' ? 'لا توجد دورات حالياً.' : 'No courses available.'}
            </div>
          )}
        </div>

        {/* CTA Button (Full-width 48px on mobile) */}
        <div className="text-center mt-6 md:mt-10">
          <button
            type="button"
            onClick={() => navigate('/academy')}
            className="w-full sm:w-auto min-h-[48px] group relative inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-[3px] bg-[#B4552D] hover:bg-[#8F3E1E] text-[#FFF8EC] font-bold text-sm shadow-lg shadow-gitm-clay/25 dark:shadow-gitm-gold/25 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{lang === 'ar' ? 'استكشف الأكاديمية' : 'Explore Academy'}</span>
            <ChevronRight size={18} className={`transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default AcademySlider;
