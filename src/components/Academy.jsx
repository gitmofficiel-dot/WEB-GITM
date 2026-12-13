import React, { useState, useEffect } from 'react';
import { hasCourseModules, resolveCourseStartTransition } from '../utils/academyCourseState';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { BookOpen, PlayCircle, Lock, CheckCircle, ChevronRight, Library, Search, Filter, Clock, Video } from 'lucide-react';
import LessonView from './academy/LessonView';
import QuizEngine from './academy/QuizEngine';
import { db } from '../config/firebase';
import {collection, getDocs, query, orderBy} from 'firebase/firestore';
import SearchBar from './ui/SearchBar';
import Pagination from './ui/Pagination';

const CourseThumbnail = ({ src, alt, icon: Icon = BookOpen, contain = false }) => {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [src]);

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-[#0F2A4A]/15 via-[#1D6FE0]/15 to-[#0F2A4A]/20 dark:from-[#0B1B30]/60 dark:via-[#12263F] dark:to-[#0B1B30]/50 flex items-center justify-center">
      {!loaded && !failed && src && (
        <div className="absolute inset-0 animate-pulse bg-[#E2E8F0] dark:bg-[#12263F]" />
      )}
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          onLoad={() => setLoaded(true)} width={800} height={600} loading="lazy" decoding="async"
          onError={() => setFailed(true)}
          className={`transition-all duration-500 group-hover:scale-105 ${
            contain ? 'h-full w-auto object-contain p-3 drop-shadow-lg' : 'w-full h-full object-cover'
          } ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : (
        <div className="w-12 h-12 rounded-2xl bg-[#FFFFFF]/85 dark:bg-[#0B1B30]/80 flex items-center justify-center shadow-sm border border-[#D9E6F5]/70 dark:border-[#1D6FE0]/30 text-[#7E3A1E] dark:text-[#C99B2F]">
          <Icon size={26} />
        </div>
      )}
    </div>
  );
};

export default function Academy() {
  const { lang } = useLanguage();
  const t = (ar, en, fr) => (lang === 'ar' ? ar : lang === 'fr' ? fr : en);
  const [courses, setCourses] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [booksLoading, setBooksLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('courses');

  const [activeCourse, setActiveCourse] = useState(null);
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [unlockedModules, setUnlockedModules] = useState([0]);
  const [courseCompleted, setCourseCompleted] = useState(false);
  const [isCourseStarted, setIsCourseStarted] = useState(false);
  const [showCourseIntro, setShowCourseIntro] = useState(false);

  // Pagination & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedBookLang, setSelectedBookLang] = useState('All');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const querySnapshot = await getDocs(query(collection(db, 'courses'), orderBy('createdAt', 'desc')));
        const coursesData = [];
        querySnapshot.forEach((doc) => {
          coursesData.push({ id: doc.id, ...doc.data() });
        });

        if (coursesData.length > 0) {
          setCourses(coursesData); setLoadError(null);
        } else {
          setCourses([]);
        }
      } catch (error) {
        console.error('Error fetching courses:', error); setLoadError(error?.code === 'permission-denied' ? 'permission' : 'load');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const fetchBooks = async (query = '') => {
    setBooksLoading(true);
    try {
      let finalQuery = query.trim() || 'technology';
      if (selectedCategory !== 'All') {
        finalQuery = `${selectedCategory} ${finalQuery}`.trim();
      }

      let url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(finalQuery)}&maxResults=12`;

      if (selectedBookLang === 'ar') url += '&langRestrict=ar';
      else if (selectedBookLang === 'en') url += '&langRestrict=en';
      else if (selectedBookLang === 'fr') url += '&langRestrict=fr';

      const apiKey = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;
      if (apiKey) url += `&key=${apiKey}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.items) {
        setBooks(data.items);
      } else {
        setBooks([]);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setBooksLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'library') {
      const timeoutId = setTimeout(() => {
        fetchBooks(searchQuery);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [searchQuery, activeTab, selectedCategory, selectedBookLang]);

  const startCourse = (course) => {
    setActiveCourse(course);
    setIsCourseStarted(false);
    setShowCourseIntro(false);
    setCurrentModuleIndex(0);
    setUnlockedModules([0]);
    setCourseCompleted(false);
  };

  const startCourseFlow = () => {
    const next = resolveCourseStartTransition(activeCourse);
    if (!next.allowed) return;
    setIsCourseStarted(next.started);
    setShowCourseIntro(next.showIntro);
  };

  const closeCourse = () => {
    setActiveCourse(null);
    setIsCourseStarted(false);
    setShowCourseIntro(false);
    setCurrentModuleIndex(0);
    setUnlockedModules([0]);
  };

  const handleLessonComplete = () => {
    if (!activeCourse.modules) return;
    const nextIndex = currentModuleIndex + 1;
    if (nextIndex < activeCourse.modules.length) {
      if (!unlockedModules.includes(nextIndex)) {
        setUnlockedModules([...unlockedModules, nextIndex]);
      }
      setCurrentModuleIndex(nextIndex);
    } else {
      setCourseCompleted(true);
    }
  };

  const handleQuizComplete = (score) => {
    setCourseCompleted(true);
  };


  const getLocalized = (obj, field, l) => {
    if (!obj) return '';
    if (l === 'ar' && obj[`${field}Ar`]) return obj[`${field}Ar`];
    if (l === 'en' && obj[`${field}En`]) return obj[`${field}En`];
    if (l === 'fr' && obj[`${field}Fr`]) return obj[`${field}Fr`];
    if (obj[`${field}_${l}`]) return obj[`${field}_${l}`];
    if (obj[field] && typeof obj[field] === 'object') return obj[field][l] || obj[field].en || '';
    return obj[field] || '';
  };

  const getCategoryLabel = (cat) => {
    if (lang === 'fr') {
      const frMap = {
        All: 'Toutes',
        AI: 'IA',
        'Web Dev': 'Développement Web',
        Security: 'Sécurité',
        'Data Science': 'Science des données',
        Cloud: 'Cloud',
        Technology: 'Technologie'
      };
      return frMap[cat] || cat;
    }
    if (lang !== 'ar') return cat;
    const map = {
      All: 'الكل',
      AI: 'الذكاء الاصطناعي',
      'Web Dev': 'تطوير الويب',
      Security: 'الأمن السيبراني',
      'Data Science': 'علوم البيانات',
      Cloud: 'الحوسبة السحابية'
    };
    return map[cat] || cat;
  };

  const getLevelLabel = (lvl) => {
    if (!lvl) return '';
    const key = lvl.toLowerCase();
    if (lang === 'ar') {
      const map = { all: 'الكل', beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
      return map[key] || lvl;
    }
    if (lang === 'fr') {
      const map = { all: 'Tous', beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé' };
      return map[key] || lvl;
    }
    return lvl;
  };

  // Category matching is tolerant: data may store the track in any case, in Arabic,
  // or as a generic value such as "Technology", so also match keywords in title/description.
  const CATEGORY_KEYWORDS = {
    'AI': ['ai', 'artificial', 'machine learning', 'ذكاء', 'تعلم الآلة', 'التعلم الآلي', 'intelligence'],
    'Web Dev': ['web', 'frontend', 'backend', 'react', 'html', 'ويب', 'مواقع'],
    'Security': ['security', 'cyber', 'أمن', 'سيبراني', 'sécurité'],
    'Data Science': ['data', 'بيانات', 'données', 'analytics'],
    'Cloud': ['cloud', 'سحاب', 'aws', 'devops']
  };
  const courseMatchesCategory = (c, cat) => {
    const track = String(c.track || '').trim().toLowerCase();
    if (track && track === cat.toLowerCase()) return true;
    const kws = CATEGORY_KEYWORDS[cat] || [];
    const hay = [track, c.title, c.titleAr, c.titleEn, c.titleFr, c.description, c.descriptionAr, c.descriptionEn]
      .filter((v) => typeof v === 'string').join(' ').toLowerCase();
    return kws.some((k) => hay.includes(k));
  };

  const filteredCourses = courses.filter(c => {
    if (selectedCategory !== 'All' && !courseMatchesCategory(c, selectedCategory)) return false;
    if (selectedLevel !== 'All' && String(c.level || '').trim().toLowerCase() !== selectedLevel.toLowerCase()) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const title = getLocalized(c, 'title', lang).toLowerCase();
    const desc = getLocalized(c, 'description', lang).toLowerCase();
    return title.includes(q) || desc.includes(q);
  });

  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
  const currentCourses = filteredCourses.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const categories = ['All', 'AI', 'Web Dev', 'Security', 'Data Science', 'Cloud'];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const bookLangs = [
    { value: 'All', labelAr: 'الكل', labelEn: 'All', labelFr: 'Toutes' },
    { value: 'ar', labelAr: 'العربية', labelEn: 'Arabic', labelFr: 'Arabe' },
    { value: 'en', labelAr: 'الإنجليزية', labelEn: 'English', labelFr: 'Anglais' },
    { value: 'fr', labelAr: 'الفرنسية', labelEn: 'French', labelFr: 'Français' }
  ];

  const activeCount = activeTab === 'courses' ? filteredCourses.length : books.length;
  const countLabel = lang === 'ar'
    ? (activeCount === 1 || activeCount > 10 ? 'نتيجة' : 'نتائج')
    : lang === 'fr'
      ? (activeCount === 1 ? 'résultat' : 'résultats')
      : (activeCount === 1 ? 'result' : 'results');

  if (activeCourse) {
    return (
      <div className="w-full min-h-screen bg-[#FFFFFF] dark:bg-[#0B1B30] pb-16">
        {/* Course Header */}
        <div className="w-full bg-[#0F2A4A] dark:bg-[#0B1B30] text-[#FFF8EC] pt-24 pb-10 md:py-16 px-4 md:px-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F2A4A]/50 to-[#0F2A4A]/50 z-0" />
          <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row gap-6 md:gap-8 items-start md:items-center">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[#C99B2F] text-xs sm:text-sm font-bold mb-3">
                <ChevronRight size={15} className="rtl:rotate-180 shrink-0" />
                <span>{getCategoryLabel(activeCourse.track || 'Technology')}</span>
                <ChevronRight size={15} className="rtl:rotate-180 shrink-0" />
                <span className="break-words">{getLocalized(activeCourse, 'title', lang)}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 leading-tight break-words">
                {getLocalized(activeCourse, 'title', lang)}
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-[#E2E8F0] mb-5 md:mb-6 max-w-2xl leading-relaxed">
                {getLocalized(activeCourse, 'description', lang)}
              </p>

              {String(activeCourse.duration || '').trim() && (
                <div className="flex flex-wrap items-center gap-4 md:gap-6 text-xs sm:text-sm text-[#E2E8F0] mb-6 md:mb-8">
                  <div className="flex items-center gap-1.5">
                    <Clock size={16} />
                    <span>{String(activeCourse.duration).trim()} {t('من الدراسة', 'to complete', 'pour terminer')}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full sm:w-auto">
                {!hasCourseModules(activeCourse) ? (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full sm:w-auto min-h-[48px] px-6 md:px-8 py-3.5 bg-[#5B6B82]/80 text-[#E2E8F0] font-bold rounded-xl shadow-lg cursor-not-allowed"
                  >
                    {t('الدروس قيد التجهيز', 'Curriculum is being prepared', 'Le programme est en cours de préparation')}
                  </button>
                ) : !isCourseStarted ? (
                  <button
                    type="button"
                    onClick={startCourseFlow}
                    className="w-full sm:w-auto min-h-[48px] px-6 md:px-8 py-3.5 bg-[#B4552D] hover:bg-[#C99B2F] text-[#FFF8EC] font-bold rounded-xl shadow-lg transition-all"
                  >
                    {t('سجل مجاناً وابدأ الدورة', 'Enroll & Start Course', "S'inscrire et commencer le cours")}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="w-full sm:w-auto min-h-[48px] px-6 md:px-8 py-3.5 bg-[#0F2A4A] text-[#FFF8EC] font-bold rounded-xl shadow-lg cursor-default flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={20} /> {t('أنت مسجل في الدورة', 'Enrolled', 'Inscrit')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeCourse}
                  className="w-full sm:w-auto min-h-[48px] px-6 md:px-8 py-3.5 bg-[#FFFFFF]/15 hover:bg-[#FFFFFF]/25 text-[#FFF8EC] font-bold rounded-xl backdrop-blur-md transition-all"
                >
                  {t('العودة للمقررات', 'Back to Catalog', 'Retour au catalogue')}
                </button>
              </div>
            </div>

            <div className="w-full md:w-[400px] shrink-0">
              <div className="bg-[#FFFFFF]/10 p-1.5 md:p-2 rounded-2xl shadow-2xl relative group overflow-hidden">
                <div className="rounded-xl overflow-hidden">
                  <CourseThumbnail
                    src={activeCourse.thumbnail}
                    alt={getLocalized(activeCourse, 'title', lang)}
                  />
                </div>
                {hasCourseModules(activeCourse) && (
                  <div
                    onClick={startCourseFlow}
                    className="absolute inset-0 flex items-center justify-center bg-[#0B1B30]/35 group-hover:bg-[#0B1B30]/20 transition-all rounded-xl cursor-pointer"
                  >
                    <div className="w-14 h-14 md:w-16 md:h-16 bg-[#FFFFFF]/30 backdrop-blur-md rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <PlayCircle className="text-[#FFF8EC] w-9 h-9 md:w-10 md:h-10" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Course Curriculum & Player Area */}
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
          {!isCourseStarted ? (
            <div className="bg-[#FFFFFF] dark:bg-[#0B1B30] rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-[#E2E8F0] dark:border-[#23405F]">
              <h2 className="text-xl md:text-2xl font-bold mb-5 text-[#0B1B30] dark:text-[#FFF8EC] border-b border-[#E2E8F0] dark:border-[#23405F] pb-4 flex items-center gap-2">
                <Library className="text-[#1D6FE0] shrink-0" />
                <span>{t('حول هذه الدورة', 'About this Course', 'À propos de ce cours')}</span>
              </h2>
              <p className="text-[#23405F] dark:text-[#A9BCD4] leading-relaxed text-sm sm:text-base md:text-lg">
                {getLocalized(activeCourse, 'longDescription', lang) || getLocalized(activeCourse, 'description', lang)}
              </p>
            </div>
          ) : !activeCourse.modules || activeCourse.modules.length === 0 ? (
            <div className="text-center py-16 md:py-24 px-4 bg-[#FFFFFF] dark:bg-[#0B1B30] rounded-2xl md:rounded-3xl shadow-sm border border-[#E2E8F0] dark:border-[#23405F]">
              <Video className="w-14 h-14 text-[#7C8DA6] dark:text-[#5B6B82] mx-auto mb-4" />
              <h3 className="text-xl md:text-2xl font-bold text-[#0B1B30] dark:text-[#FFF8EC] mb-2">
                {t('الدروس قيد التجهيز', 'Curriculum is being prepared', 'Le programme est en cours de préparation')}
              </h3>
              <p className="text-sm md:text-base text-[#5B6B82] dark:text-[#A9BCD4]">
                {t('سيتم إضافة محتوى الفيديو قريباً. يرجى العودة لاحقاً.', 'Video content will be uploaded soon. Please check back later.', 'Le contenu vidéo sera bientôt disponible. Revenez plus tard.')}
              </p>
            </div>
          ) : showCourseIntro ? (
            <div className="max-w-4xl mx-auto bg-[#FFFFFF] dark:bg-[#0B1B30] rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-2xl border border-[#E2E8F0] dark:border-[#23405F] text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-5 text-[#0B1B30] dark:text-[#FFF8EC]">
                {t('مقدمة التدريب', 'Course Introduction', 'Introduction du cours')}
              </h2>

              {activeCourse.courseIntroVideo && (
                <div className="w-full aspect-video bg-[#0B1B30] rounded-2xl overflow-hidden mb-6 shadow-lg">
                  <iframe
                    src={activeCourse.courseIntroVideo}
                    className="w-full h-full"
                    allowFullScreen
                    title="Course Intro Video"
                  />
                </div>
              )}

              {activeCourse.courseIntroText && (
                <div className="prose dark:prose-invert max-w-none text-sm sm:text-base md:text-lg text-[#23405F] dark:text-[#A9BCD4] leading-relaxed mb-8 text-start px-1 md:px-4">
                  {activeCourse.courseIntroText}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowCourseIntro(false)}
                className="w-full sm:w-auto min-h-[48px] px-10 py-3.5 bg-[#0F2A4A] hover:bg-[#1D6FE0] text-[#FFF8EC] font-bold rounded-xl shadow-lg hover:shadow-[#0F2A4A]/30 transition-all text-base md:text-lg"
              >
                {t('ابدأ الدرس الأول', 'Start First Lesson', 'Commencer la première leçon')}
              </button>
            </div>
          ) : (
            <div className="gitm-card-grid grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
              <div className="lg:col-span-2">
                <LessonView
                  lesson={activeCourse.modules[currentModuleIndex]}
                  onComplete={handleLessonComplete}
                  lang={lang}
                />
              </div>
              <div className="lg:col-span-1">
                <div className="bg-[#FFFFFF] dark:bg-[#0B1B30] rounded-2xl md:rounded-3xl p-5 md:p-6 border border-[#E2E8F0] dark:border-[#23405F] shadow-sm lg:sticky lg:top-24">
                  <h3 className="text-lg md:text-xl font-bold mb-4 md:mb-6 text-[#0B1B30] dark:text-[#FFF8EC]">
                    {t('محتوى الدورة', 'Course Content', 'Contenu du cours')}
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    {activeCourse.modules.map((mod, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => unlockedModules.includes(idx) && setCurrentModuleIndex(idx)}
                        className={`min-h-[48px] flex items-center justify-between p-3.5 md:p-4 rounded-xl border text-left rtl:text-right transition-all ${
                          currentModuleIndex === idx
                            ? 'bg-[#FFFFFF] dark:bg-[#B4552D]/10 border-[#1D6FE0] text-[#7E3A1E] dark:text-[#9C7A1E] shadow-sm'
                            : unlockedModules.includes(idx)
                              ? 'bg-[#FFFFFF] dark:bg-[#12263F] border-[#E2E8F0] dark:border-[#23405F] hover:border-[#C99B2F]'
                              : 'bg-[#FFFFFF] dark:bg-[#12263F]/50 border-[#E2E8F0] dark:border-[#23405F] opacity-60 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {unlockedModules.includes(idx) ? (
                            <PlayCircle size={18} className={currentModuleIndex === idx ? 'text-[#1D6FE0]' : 'text-[#7C8DA6]'} />
                          ) : (
                            <Lock size={18} className="text-[#7C8DA6]" />
                          )}
                          <span className="font-semibold text-sm">
                            {t(`الدرس ${idx + 1}`, `Lesson ${idx + 1}`, `Leçon ${idx + 1}`)}
                          </span>
                        </div>
                        {currentModuleIndex > idx && <CheckCircle size={16} className="text-[#0F2A4A]" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FFFFFF] dark:bg-[#0B1B30] min-h-screen pb-16">
      {/* Academy Hero */}
      <div className="bg-[#0F2A4A] dark:bg-[#0B1B30] text-[#FFF8EC] pt-24 pb-10 md:py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F2A4A]/80 to-[#0F2A4A]/80" />
        <div className="max-w-7xl mx-auto relative z-10 text-start md:text-center">
          <h1 className="text-2xl sm:text-4xl md:text-6xl font-bold mb-3 md:mb-6 font-sans tracking-tight leading-tight">
            {t('تعلم بلا حدود مع', 'Learn Without Limits with', 'Apprenez sans limites avec')} <span className="text-[#9C7A1E]">GITM</span>
          </h1>
          <p className="text-sm sm:text-base md:text-2xl text-[#E2E8F0] max-w-3xl md:mx-auto mb-6 md:mb-10 leading-relaxed">
            {t('تصفح دورات أكاديمية GITM والمكتبة الرقمية المتاحة.', 'Browse available GITM Academy courses and digital library resources.', 'Parcourez les cours disponibles de la GITM Academy et la bibliothèque numérique.')}
          </p>

          <div className="max-w-2xl md:mx-auto relative flex items-center">
            <Search className="absolute left-4 rtl:left-auto rtl:right-4 text-[#5B6B82] w-5 h-5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder={t('ماذا تريد أن تتعلم اليوم؟', 'What do you want to learn today?', 'Que souhaitez-vous apprendre aujourd’hui ?')}
              className="w-full min-h-[48px] pl-12 pr-24 rtl:pr-12 rtl:pl-24 md:pl-14 md:pr-32 md:rtl:pr-14 md:rtl:pl-32 py-3.5 md:py-5 rounded-full bg-[#FFFFFF] text-[#0B1B30] placeholder:text-[#5B6B82] focus:outline-none focus:ring-4 focus:ring-[#1D6FE0]/30 text-base md:text-lg shadow-2xl"
            />
            <button
              type="button"
              className="absolute right-1.5 rtl:right-auto rtl:left-1.5 min-h-[44px] px-4 md:px-6 py-2 md:py-3 bg-[#B4552D] hover:bg-[#8F3E1E] text-[#FFF8EC] font-bold text-sm rounded-full transition-colors"
            >
              {t('بحث', 'Search', 'Rechercher')}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 md:py-12 flex flex-col lg:flex-row gap-6 md:gap-8">

        {/* Mobile Scrollable Filter Chips (< lg) */}
        <div className="lg:hidden space-y-3">
          <div>
            <p className="text-xs font-bold text-[#5B6B82] dark:text-[#A9BCD4] mb-2">
              {t('التخصصات', 'Categories', 'Catégories')}
            </p>
            <div className="filter-scroll pb-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { setSelectedCategory(cat); setCurrentPage(1); }}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-bold border whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#8F3E1E] text-[#FFF8EC] border-[#8F3E1E] shadow-sm'
                      : 'bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#23405F] dark:text-[#E2E8F0] border-[#E2E8F0] dark:border-[#23405F]'
                  }`}
                >
                  {getCategoryLabel(cat)}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'courses' ? (
            <div>
              <p className="text-xs font-bold text-[#5B6B82] dark:text-[#A9BCD4] mb-2">
                {t('المستوى', 'Level', 'Niveau')}
              </p>
              <div className="filter-scroll pb-1">
                {levels.map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => { setSelectedLevel(lvl); setCurrentPage(1); }}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-bold border whitespace-nowrap transition-colors ${
                      selectedLevel === lvl
                        ? 'bg-[#8F3E1E] text-[#FFF8EC] border-[#8F3E1E] shadow-sm'
                        : 'bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#23405F] dark:text-[#E2E8F0] border-[#E2E8F0] dark:border-[#23405F]'
                    }`}
                  >
                    {getLevelLabel(lvl)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <p className="text-xs font-bold text-[#5B6B82] dark:text-[#A9BCD4] mb-2">
                {t('لغة الكتاب', 'Book Language', 'Langue du livre')}
              </p>
              <div className="filter-scroll pb-1">
                {bookLangs.map(bl => (
                  <button
                    key={bl.value}
                    type="button"
                    onClick={() => { setSelectedBookLang(bl.value); setCurrentPage(1); }}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-bold border whitespace-nowrap transition-colors ${
                      selectedBookLang === bl.value
                        ? 'bg-[#B4552D] text-[#FFF8EC] border-[#1D6FE0] shadow-sm'
                        : 'bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#23405F] dark:text-[#E2E8F0] border-[#E2E8F0] dark:border-[#23405F]'
                    }`}
                  >
                    {lang === 'ar' ? bl.labelAr : lang === 'fr' ? bl.labelFr : bl.labelEn}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Desktop Sidebar Filters (lg+) */}
        <div className="hidden lg:block w-64 shrink-0">
          <div className="bg-[#FFFFFF] dark:bg-[#0B1B30] rounded-3xl p-6 border border-[#E2E8F0] dark:border-[#23405F] shadow-sm sticky top-24">
            <div className="flex items-center gap-2 mb-6 text-[#17233B] dark:text-[#FFF8EC]">
              <Filter size={20} />
              <h3 className="font-bold text-lg">{t('تصفية النتائج', 'Filters', 'Filtres')}</h3>
            </div>

            <div className="mb-8">
              <h4 className="text-sm font-bold text-[#5B6B82] dark:text-[#7C8DA6] uppercase tracking-wider mb-3">
                {t('التخصصات', 'Categories', 'Catégories')}
              </h4>
              <div className="flex flex-col gap-2">
                {categories.map(cat => (
                  <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === cat}
                      onChange={() => { setSelectedCategory(cat); setCurrentPage(1); }}
                      className="w-4 h-4 text-[#1D6FE0] focus:ring-[#1D6FE0] border-[#A9BCD4]"
                    />
                    <span className={`text-[#23405F] dark:text-[#A9BCD4] group-hover:text-[#0F2A4A] dark:group-hover:text-[#9C7A1E] transition-colors ${selectedCategory === cat ? 'font-bold text-[#0F2A4A] dark:text-[#9C7A1E]' : ''}`}>
                      {getCategoryLabel(cat)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {activeTab === 'courses' ? (
              <div>
                <h4 className="text-sm font-bold text-[#5B6B82] dark:text-[#7C8DA6] uppercase tracking-wider mb-3">
                  {t('المستوى', 'Level', 'Niveau')}
                </h4>
                <div className="flex flex-col gap-2">
                  {levels.map(lvl => (
                    <label key={lvl} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="level"
                        checked={selectedLevel === lvl}
                        onChange={() => { setSelectedLevel(lvl); setCurrentPage(1); }}
                        className="w-4 h-4 text-[#1D6FE0] focus:ring-[#1D6FE0] border-[#A9BCD4]"
                      />
                      <span className={`text-[#23405F] dark:text-[#A9BCD4] group-hover:text-[#0F2A4A] dark:group-hover:text-[#9C7A1E] transition-colors ${selectedLevel === lvl ? 'font-bold text-[#0F2A4A] dark:text-[#9C7A1E]' : ''}`}>
                        {getLevelLabel(lvl)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <h4 className="text-sm font-bold text-[#5B6B82] dark:text-[#7C8DA6] uppercase tracking-wider mb-3">
                  {t('لغة الكتاب', 'Book Language', 'Langue du livre')}
                </h4>
                <div className="flex flex-col gap-2">
                  {bookLangs.map(bl => (
                    <label key={bl.value} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="bookLang"
                        checked={selectedBookLang === bl.value}
                        onChange={() => { setSelectedBookLang(bl.value); setCurrentPage(1); }}
                        className="w-4 h-4 text-[#1D6FE0] focus:ring-[#1D6FE0] border-[#A9BCD4]"
                      />
                      <span className={`text-[#23405F] dark:text-[#A9BCD4] group-hover:text-[#1D6FE0] dark:group-hover:text-[#9C7A1E] transition-colors ${selectedBookLang === bl.value ? 'font-bold text-[#1D6FE0] dark:text-[#9C7A1E]' : ''}`}>
                        {lang === 'ar' ? bl.labelAr : lang === 'fr' ? bl.labelFr : bl.labelEn}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-[#0B1B30] dark:text-[#FFF8EC] flex flex-wrap items-baseline gap-2">
              <span>
                {activeTab === 'courses'
                  ? t('الدورات المتاحة', 'Available Courses', 'Cours disponibles')
                  : t('الكتب المتاحة', 'Available Books', 'Livres disponibles')}
              </span>
              <span className="text-[#5B6B82] dark:text-[#7C8DA6] text-sm font-normal">
                ({activeCount} {countLabel})
              </span>
            </h2>

            {/* Courses / Library Tabs (equal width on mobile, >=44px touch targets) */}
            <div className="gitm-card-grid grid grid-cols-2 sm:flex bg-[#E2E8F0]/80 dark:bg-[#12263F] p-1 rounded-xl w-full sm:w-auto gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('courses')}
                className={`min-h-[44px] sm:min-h-0 flex items-center justify-center gap-2 px-4 py-2 sm:py-1.5 rounded-lg text-sm font-bold transition-all ${
                  activeTab === 'courses'
                    ? 'bg-[#FFFFFF] dark:bg-[#23405F] shadow-sm text-[#7E3A1E] dark:text-[#C99B2F]'
                    : 'text-[#23405F] dark:text-[#A9BCD4] hover:text-[#0B1B30] dark:hover:text-[#FFF8EC]'
                }`}
              >
                <PlayCircle size={16} />
                <span>{t('الدورات', 'Courses', 'Cours')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className={`min-h-[44px] sm:min-h-0 flex items-center justify-center gap-2 px-4 py-2 sm:py-1.5 rounded-lg text-sm font-bold transition-all ${
                  activeTab === 'library'
                    ? 'bg-[#FFFFFF] dark:bg-[#23405F] shadow-sm text-[#8A3E20] dark:text-[#A9BCD4]'
                    : 'text-[#23405F] dark:text-[#A9BCD4] hover:text-[#0B1B30] dark:hover:text-[#FFF8EC]'
                }`}
              >
                <BookOpen size={16} />
                <span>{t('المكتبة والكتب', 'Library & Books', 'Bibliothèque & Livres')}</span>
              </button>
            </div>
          </div>

          {activeTab === 'courses' ? (
            loading ? (
              <div className="gitm-card-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="rounded-2xl md:rounded-3xl overflow-hidden bg-[#FFFFFF] dark:bg-[#12263F] border border-[#E2E8F0] dark:border-[#23405F] shadow-sm animate-pulse">
                    <div className="aspect-video w-full bg-[#E2E8F0] dark:bg-[#23405F]" />
                    <div className="p-4 md:p-6 space-y-3">
                      <div className="h-5 w-20 bg-[#E2E8F0] dark:bg-[#23405F] rounded-full" />
                      <div className="h-5 w-4/5 bg-[#E2E8F0] dark:bg-[#23405F] rounded" />
                      <div className="h-4 w-1/2 bg-[#E2E8F0] dark:bg-[#23405F] rounded" />
                      <div className="h-12 w-full bg-[#E2E8F0] dark:bg-[#23405F] rounded-xl mt-2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : currentCourses.length === 0 ? (
              <div className="text-center py-14 px-4 bg-[#FFFFFF] dark:bg-[#0B1B30] rounded-2xl md:rounded-3xl border border-[#E2E8F0] dark:border-[#23405F]">
                <BookOpen className="w-12 h-12 text-[#7C8DA6] mx-auto mb-3" />
                <p className="text-[#23405F] dark:text-[#A9BCD4] text-base md:text-lg font-medium">
                  {loadError ? t('تعذّر تحميل التكوينات حالياً. حاول مرة أخرى بعد قليل.', 'Courses could not be loaded right now. Please try again shortly.', 'Les formations sont temporairement indisponibles.') : courses.length === 0 ? t('لا توجد تكوينات منشورة حالياً — ستُنشر الدورات القادمة هنا قريباً.', 'No courses are published yet — upcoming courses will appear here soon.', 'Aucune formation publiée pour le moment.') : t('لا توجد دورات مطابقة لبحثك أو للفلتر المختار.', 'No courses match your search or selected filter.', 'Aucun cours ne correspond à votre recherche ou au filtre.')}
                </p>
                {courses.length > 0 && !loadError && (<button
                  type="button"
                  onClick={() => { setSelectedCategory('All'); setSelectedLevel('All'); setSearchQuery(''); }}
                  className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#12263F]/30 text-[#7E3A1E] dark:text-[#C99B2F] font-bold text-sm hover:bg-[#EEF4FB] transition-colors"
                >
                  {t('مسح الفلاتر', 'Clear Filters', 'Réinitialiser les filtres')}
                </button>)}
              </div>
            ) : (
              <div className="flex flex-col gap-6 items-center">
                <div className="w-full">
                  <motion.div layout className="gitm-card-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
                    <AnimatePresence>
                      {currentCourses.map((course) => (
                        <motion.article
                          layout
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          whileTap={{ scale: 0.99 }}
                          transition={{ duration: 0.3 }}
                          key={course.id}
                          onClick={() => startCourse(course)}
                          className="group flex flex-col w-full rounded-2xl md:rounded-3xl overflow-hidden cursor-pointer bg-[#FFFFFF] dark:bg-[#12263F] shadow-md hover:shadow-2xl hover:shadow-[#1D6FE0]/15 hover:-translate-y-1 transition-all duration-300 border border-[#E2E8F0] dark:border-[#23405F] hover:border-[#C99B2F] dark:hover:border-[#1D6FE0]/50"
                        >
                          {/* 16:9 Course Cover with Unified Fallback & Skeleton */}
                          <CourseThumbnail
                            src={course.thumbnail}
                            alt={getLocalized(course, 'title', lang)}
                          />

                          <div className="p-4 md:p-6 flex flex-col flex-grow">
                            {/* Level Badge cleanly separated above Title */}
                            {course.level && (
                              <div className="mb-2.5">
                                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#FFFFFF] dark:bg-[#12263F]/40 text-[#7E3A1E] dark:text-[#C99B2F] border border-[#D9E6F5]/70 dark:border-[#7E3A1E]/50">
                                  {getLevelLabel(course.level)}
                                </span>
                              </div>
                            )}

                            <h3 className="text-base sm:text-lg md:text-xl font-bold text-[#0B1B30] dark:text-[#FFF8EC] mb-3 leading-snug whitespace-normal break-words group-hover:text-[#0F2A4A] dark:group-hover:text-[#9C7A1E] transition-colors">
                              {getLocalized(course, 'title', lang)}
                            </h3>

                            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#5B6B82] dark:text-[#A9BCD4] mt-auto pt-3 pb-4 border-t border-[#E2E8F0] dark:border-[#23405F]">
                              {course.duration && (
                                <div className="flex items-center gap-1.5 font-medium">
                                  <Clock size={14} className="text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0" />
                                  <span>{course.duration}</span>
                                </div>
                              )}
                              {course.modules?.length > 0 && (
                                <div className="flex items-center gap-1.5 font-medium">
                                  <PlayCircle size={14} className="text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0" />
                                  <span>{course.modules.length} {t('دروس', 'lessons', 'leçons')}</span>
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                startCourse(course);
                              }}
                              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#8F3E1E] hover:bg-[#7E3A1E] text-[#FFF8EC] font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                            >
                              <PlayCircle size={17} />
                              <span>{t('ابدأ الدورة', 'Start Course', 'Commencer le cours')}</span>
                            </button>
                          </div>
                        </motion.article>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </div>

                {totalPages > 1 && (
                  <div className="mt-4">
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                  </div>
                )}
              </div>
            )
          ) : (
            /* Library View */
            <div className="flex flex-col gap-6 items-center">
              <div className="w-full">
                {booksLoading ? (
                  <div className="gitm-card-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="rounded-2xl md:rounded-3xl overflow-hidden bg-[#FFFFFF] dark:bg-[#12263F] border border-[#E2E8F0] dark:border-[#23405F] shadow-sm animate-pulse">
                        <div className="aspect-video w-full bg-[#E2E8F0] dark:bg-[#23405F]" />
                        <div className="p-4 md:p-6 space-y-3">
                          <div className="h-5 w-4/5 bg-[#E2E8F0] dark:bg-[#23405F] rounded" />
                          <div className="h-4 w-1/2 bg-[#E2E8F0] dark:bg-[#23405F] rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : books.length === 0 ? (
                  <div className="text-center py-14 px-4 bg-[#FFFFFF] dark:bg-[#0B1B30] rounded-2xl md:rounded-3xl border border-[#E2E8F0] dark:border-[#23405F]">
                    <Library className="w-12 h-12 text-[#7C8DA6] mx-auto mb-3" />
                    <h3 className="text-base md:text-lg font-bold text-[#0B1B30] dark:text-[#FFF8EC] mb-1">
                      {t('المكتبة فارغة حالياً', 'No books found right now', 'Aucun livre trouvé pour le moment')}
                    </h3>
                    <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4]">
                      {t('جرّب تغيير لغة البحث أو الكلمات المفتاحية.', 'Try adjusting the search keywords or language filter.', 'Essayez d’ajuster les mots-clés ou le filtre de langue.')}
                    </p>
                  </div>
                ) : (
                  <div className="gitm-card-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
                    {books.map((book) => {
                      const info = book.volumeInfo;
                      const thumbnail = info.imageLinks?.thumbnail;
                      return (
                        <motion.article
                          key={book.id}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => {
                            const link = (info.previewLink || info.infoLink || '').replace(/^http:\/\//, 'https://');
                            if (link) window.open(link, '_blank', 'noopener,noreferrer');
                          }}
                          className="group flex flex-col w-full rounded-2xl md:rounded-3xl overflow-hidden cursor-pointer bg-[#FFFFFF] dark:bg-[#12263F] shadow-md hover:shadow-2xl hover:shadow-[#1D6FE0]/15 hover:-translate-y-1 transition-all duration-300 border border-[#E2E8F0] dark:border-[#23405F] hover:border-[#A9BCD4] dark:hover:border-[#1D6FE0]/50"
                        >
                          <CourseThumbnail
                            src={thumbnail}
                            alt={info.title}
                            icon={Library}
                            contain
                          />
                          <div className="p-4 md:p-6 flex flex-col flex-grow">
                            <h3 className="text-base sm:text-lg md:text-xl font-bold text-[#0B1B30] dark:text-[#FFF8EC] mb-3 leading-snug whitespace-normal break-words group-hover:text-[#1D6FE0] dark:group-hover:text-[#9C7A1E] transition-colors">
                              {info.title}
                            </h3>
                            {info.authors && (
                              <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#A9BCD4] mt-auto pt-3 border-t border-[#E2E8F0] dark:border-[#23405F] line-clamp-1">
                                {info.authors.join(', ')}
                              </p>
                            )}
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

