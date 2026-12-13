import {projectField, projectCategory} from '../utils/projectPresentation';
import {
  buildProjectsHubParams,
  parseProjectsHubParams,
  resolveProjectsHubCategory,
  resolveProjectsHubPage,
} from '../utils/projectsHubUrl';
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { AlertCircle, ArrowRight, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../config/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import SearchBar from './ui/SearchBar';
import Pagination from './ui/Pagination';

const ProjectCardImage = ({ src, alt }) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setLoaded(false);
    setFailed(false);
  }, [src]);

  const handleError = () => {
  setFailed(true);
};

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-gitm-sandDeep dark:bg-gitm-cardDark">
      {!loaded && !failed && (
        <div className="absolute inset-0 animate-pulse bg-gitm-sand dark:bg-gitm-cardDark" />
      )}
      {!failed && currentSrc ? (
        <img
          src={currentSrc}
          alt={alt}
          onLoad={() => setLoaded(true)} width={800} height={600} loading="lazy" decoding="async"
          onError={handleError}
          className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gitm-clay dark:text-gitm-gold">
          <div className="w-12 h-12 rounded-2xl bg-gitm-paper/85 dark:bg-gitm-cardDark/80 flex items-center justify-center shadow-sm border border-gitm-gold/40">
            <Cpu size={26} />
          </div>
        </div>
      )}
    </div>
  );
};

const ProjectsHub = () => {
  const { lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination, Category & Search (URL-backed)
  const parsedParams = useMemo(() => parseProjectsHubParams(searchParams), [searchParams]);
  const searchQuery = parsedParams.q;
  const itemsPerPage = 8;

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const fetchedProjects = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        if (fetchedProjects.length > 0) {
          setProjects(fetchedProjects);
        } else {
          setProjects([]);
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [lang]);

  const PROJECT_TRANSLATIONS = {
    'تجربة الواقع الافتراضي للمدينة العتيقة': { en: 'Old Medina VR Experience', fr: "Expérience VR de l'Ancienne Médina" },
    'روبوت روح الأطلس': { en: 'Atlas Spirit Robot', fr: "Robot Esprit de l'Atlas" },
    'منصة التكنولوجيا الزراعية': { en: 'AgriTech Platform', fr: 'Plateforme AgriTech' },
    'منصة إديوكونيكت': { en: 'EduConnect Platform', fr: 'Plateforme EduConnect' },
    'تراث المغرب بالواقع الافتراضي': { en: 'Morocco Heritage VR', fr: 'Patrimoine du Maroc en VR' },
    'نظام الري الذكي بالطاقة الشمسية': { en: 'Solar Smart Irrigation System', fr: "Système d'Irrigation Solaire Intelligent" },
    'نظام الري الذكي': { en: 'Solar Smart Irrigation System', fr: "Système d'Irrigation Solaire Intelligent" },
    'تجربة الواقع الافتراضي للمدينة': { en: 'Smart City VR Experience', fr: 'Expérience VR Ville Intelligente' },
    'تجربة الواقع الافتراضي للمدينة الذكية': { en: 'Smart City VR Experience', fr: 'Expérience VR Ville Intelligente' },
    'نظام إدارة المرور الذكية عبر الدرونز': { en: 'Smart Drone Traffic Management', fr: 'Gestion Intelligente du Trafic par Drones' },
  };

  const DESCRIPTION_TRANSLATIONS = [
    {
      keywords: ['تجربة الواقع الافتراضي للمدينة العتيقة', 'المدينة العتيقة', 'medina'],
      en: 'An immersive virtual reality tour exploring the historic alleys, architecture, and heritage of the Old Medina.',
      fr: "Une visite immersive en réalité virtuelle explorant les ruelles historiques, l'architecture et le patrimoine de l'ancienne Médina."
    },
    {
      keywords: ['روبوت روح الأطلس', 'روح الأطلس', 'روبوت', 'atlas spirit', 'robot'],
      en: 'An autonomous intelligent robot engineered for exploration, assistance, and smart automation in challenging environments.',
      fr: "Un robot intelligent autonome conçu pour l'exploration, l'assistance et l'automatisation intelligente dans des environnements complexes."
    },
    {
      keywords: ['منصة التكنولوجيا الزراعية', 'التكنولوجيا الزراعية', 'الزراعية', 'agritech', 'agriculture'],
      en: 'A smart digital agriculture platform leveraging sensors and data analytics to boost crop yield and sustainability.',
      fr: "Une plateforme d'agriculture numérique intelligente exploitant des capteurs et l'analyse de données pour optimiser les rendements et la durabilité."
    },
    {
      keywords: ['إديوكونيكت', 'educonnect', 'تعليم', 'تعلم'],
      en: 'An interactive digital learning platform connecting students and educators with smart educational resources.',
      fr: "Une plateforme d'apprentissage numérique interactive reliant étudiants et enseignants avec des ressources pédagogiques intelligentes."
    },
    {
      keywords: ['تراث المغرب', 'heritage', 'تراث'],
      en: "An immersive virtual reality experience showcasing Morocco's rich historical landmarks and cultural heritage.",
      fr: 'Une expérience de réalité virtuelle immersive mettant en valeur les monuments historiques et le patrimoine culturel du Maroc.'
    },
    {
      keywords: ['الري الذكي', 'الطاقة الشمسية', 'irrigation', 'زراعة'],
      en: 'An IoT-powered automated irrigation system driven by solar energy to optimize agricultural water usage.',
      fr: "Un système d'irrigation automatisé alimenté par l'énergie solaire et l'IoT pour optimiser la consommation d'eau agricole."
    },
    {
      keywords: ['الواقع الافتراضي للمدينة', 'مدينة ذكية', 'smart city'],
      en: 'A virtual reality simulation exploring sustainable smart city infrastructure and urban innovation.',
      fr: "Une simulation en réalité virtuelle explorant les infrastructures durables des villes intelligentes et l'innovation urbaine."
    },
    {
      keywords: ['المرور', 'الدرونز', 'drone', 'درون'],
      en: 'An intelligent aerial monitoring system using autonomous drones and AI to optimize urban traffic flow.',
      fr: "Un système de surveillance aérienne intelligent utilisant des drones autonomes et l'IA pour fluidifier le trafic urbain."
    }
  ];


  const getProjectCoverImage = (proj) => {
    const img = (proj?.coverImage || proj?.imageUrl || proj?.image || '').trim();
    if (!img || img.includes('photo-1518770660439-4636190af475')) return '';
    return img;
  };

  const getLocalized = (obj,field) => projectField(obj,field,lang);

  const categories = useMemo(() => {
    const set = new Set();
    projects.forEach(p => {
      if (p.category) set.add(p.category);
    });
    return ['all', ...Array.from(set)];
  }, [projects]);

  const selectedCategory = resolveProjectsHubCategory(parsedParams.category, categories, loading);

  const filteredProjects = projects.filter(proj => {
    const matchesCategory = selectedCategory === 'all' || proj.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const title = (getLocalized(proj, 'title') || '').toLowerCase();
    const desc = (getLocalized(proj, 'description') || getLocalized(proj, 'desc') || '').toLowerCase();
    return title.includes(q) || desc.includes(q);
  });

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const currentPage = resolveProjectsHubPage(parsedParams.page, totalPages, loading);
  const currentProjects = filteredProjects.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    if (loading) return;
    const canonical = buildProjectsHubParams(searchParams, {
      q: searchQuery,
      category: selectedCategory,
      page: currentPage,
    });
    if (canonical.toString() !== searchParams.toString()) {
      setSearchParams(canonical, { replace: true });
    }
  }, [loading, searchParams, setSearchParams, searchQuery, selectedCategory, currentPage]);

  const searchParamsRef = useRef(searchParams);
  useEffect(() => {
    searchParamsRef.current = searchParams;
  }, [searchParams]);

  const handleSearch = useCallback((val) => {
    const prev = searchParamsRef.current;
    const next = buildProjectsHubParams(prev, { q: val, page: 1 });
    if (next.toString() === prev.toString()) return;
    setSearchParams(next, { replace: true });
  }, [setSearchParams]);

  const handleCategoryChange = useCallback((cat) => {
    const prev = searchParamsRef.current;
    const next = buildProjectsHubParams(prev, { category: cat, page: 1 });
    if (next.toString() === prev.toString()) return;
    setSearchParams(next);
  }, [setSearchParams]);

  const handlePageChange = useCallback((page) => {
    const prev = searchParamsRef.current;
    const next = buildProjectsHubParams(prev, { page });
    if (next.toString() === prev.toString()) return;
    setSearchParams(next);
  }, [setSearchParams]);

  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 px-4 md:px-8 max-w-7xl mx-auto">

      {/* Header */}
      <div className="text-start md:text-center max-w-3xl mx-auto mb-6 md:mb-14">
        <h1 className="text-2xl sm:text-3xl md:text-5xl font-black text-gitm-textLight dark:text-[#FFF8EC] mb-3 md:mb-4 leading-tight">
          {lang === 'ar'
            ? 'معرض الأفكار والمشاريع'
            : lang === 'fr'
              ? 'Galerie des Idées et Projets'
              : 'Ideas & Projects Gallery'}
        </h1>
        <div className="w-20 md:w-24 h-1.5 bg-gradient-to-r from-gitm-red to-gitm-blue md:mx-auto mb-4 md:mb-6 rounded-full" />
        <p className="text-[#23405F] dark:text-[#A9BCD4] text-sm sm:text-base md:text-lg leading-relaxed">
          {lang === 'ar'
            ? 'نشارك الأفكار المبتكرة والحلول الهندسية التي نطورها، إيماناً منا بأن الابتكار يبدأ بفكرة تلهم الجميع.'
            : lang === 'fr'
              ? "Nous partageons les idées innovantes et les solutions d'ingénierie que nous développons."
              : 'We share innovative ideas and engineering solutions we develop, believing that innovation starts with an inspiring idea.'}
        </p>
      </div>

      {/* Search */}
      <div className="max-w-2xl mx-auto mb-4 md:mb-8">
        <SearchBar
          value={searchQuery}
          onSearch={handleSearch}
          placeholder={
            lang === 'ar'
              ? 'ابحث في الأفكار والمشاريع...'
              : lang === 'fr'
                ? 'Rechercher des idées et projets...'
                : 'Search ideas and projects...'
          }
        />
      </div>

      {/* Scrollable Category Filter Chips (>=44px touch targets) */}
      {categories.length > 1 && (
        <div className="filter-scroll md:flex-wrap md:justify-center pb-2 mb-6 md:mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`min-h-[44px] px-4 md:px-5 py-2 rounded-full text-xs sm:text-sm font-bold border transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#B4552D] text-[#FFF8EC] border-gitm-blue shadow-md shadow-gitm-blue/20'
                  : 'bg-[#FFFFFF] dark:bg-gitm-cardDark text-[#23405F] dark:text-[#E2E8F0] border-[#E2E8F0] dark:border-gitm-borderDark hover:border-gitm-blue hover:text-gitm-blue'
              }`}
            >
              {cat === 'all' ? (lang === 'ar' ? 'الكل' : lang === 'fr' ? 'Tous' : 'All') : projectCategory(cat,lang)}
            </button>
          ))}
        </div>
      )}

      {/* Gallery Grid — 16:9 Skeleton while loading */}
      {loading ? (
        <div className="gitm-card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="rounded-2xl md:rounded-3xl overflow-hidden bg-[#FFFFFF] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-borderDark shadow-sm animate-pulse">
              <div className="aspect-video w-full bg-gitm-sand dark:bg-gitm-cardDark" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-20 bg-gitm-sand dark:bg-gitm-cardDark rounded-full" />
                <div className="h-5 w-4/5 bg-gitm-sand dark:bg-gitm-cardDark rounded" />
                <div className="h-4 w-full bg-gitm-sand dark:bg-gitm-cardDark rounded" />
                <div className="h-11 w-full bg-gitm-sand dark:bg-gitm-cardDark rounded-xl mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : currentProjects.length === 0 ? (
        <div className="text-center py-14 px-4 rounded-2xl bg-[#FFFFFF] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-borderDark">
          <AlertCircle className="w-12 h-12 text-[#7C8DA6] mx-auto mb-4 opacity-70" />
          <h3 className="text-lg md:text-2xl font-bold text-gitm-textLight dark:text-[#FFF8EC] mb-1">
            {lang === 'ar' ? 'لا توجد مشاريع مطابقة.' : lang === 'fr' ? 'Aucun projet trouvé.' : 'No projects found.'}
          </h3>
        </div>
      ) : (
        <div className="flex flex-col gap-8 md:gap-10">
          <motion.div layout className="gitm-card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <AnimatePresence>
              {currentProjects.map((proj) => {
                const title = getLocalized(proj, 'title');
                const desc = toPlainText(getLocalized(proj, 'description') || getLocalized(proj, 'desc'));

                return (
                  <motion.article
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.3 }}
                    key={proj.id}
                    onClick={() => navigate(`/project-details/${proj.id}`, { state: { from: `${location.pathname}${location.search}` } })}
                    className="group rounded-2xl md:rounded-3xl overflow-hidden cursor-pointer bg-[#FFFFFF] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-borderDark shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    {/* 16:9 Cover Image with Unified Fallback & Skeleton */}
                    <ProjectCardImage
                      src={getProjectCoverImage(proj)}
                     
                      alt={title}
                    />

                    {/* Card Body — Category Badge cleanly separated above Title */}
                    <div className="p-4 md:p-5 flex-1 flex flex-col">
                      <div className="mb-2.5">
                        <span className="inline-block bg-[#B4552D]/10 dark:bg-[#B4552D]/25 text-gitm-clay dark:text-gitm-gold text-xs font-bold px-3 py-1 rounded-full">
                          {projectCategory(proj.category,lang) || 'Innovation'}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-[#0B1B30] dark:text-[#FFF8EC] mb-2 leading-snug line-clamp-2 break-words group-hover:text-gitm-blue dark:group-hover:text-[#9C7A1E] transition-colors">
                        {title}
                      </h3>

                      {desc && (
                        <p className="text-[#5B6B82] dark:text-[#A9BCD4] text-sm line-clamp-2 leading-relaxed mb-4">
                          {desc}
                        </p>
                      )}

                      <div className="flex-1" />

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/project-details/${proj.id}`, { state: { from: `${location.pathname}${location.search}` } });
                        }}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#EEF4FB] dark:bg-[#12263F] group-hover:bg-[#B4552D] text-[#0B1B30] dark:text-[#FFF8EC] group-hover:text-[#FFF8EC] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>
                          {lang === 'ar' ? 'عرض التفاصيل' : lang === 'fr' ? 'Voir les détails' : 'View Details'}
                        </span>
                        <ArrowRight size={16} className={lang === 'ar' ? 'rotate-180' : ''} />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>

          {totalPages > 1 && (
            <div className="mt-2 flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                hasPrevPage={currentPage > 1}
                hasNextPage={currentPage < totalPages}
              />
            </div>
          )}
        </div>
      )}

    </div>
  );
};

// Descriptions may be stored as (double-encoded) HTML; show them as clean plain text in cards.
const toPlainText = (value) => {
  if (!value || typeof value !== 'string') return value;
  let text = value;
  for (let i = 0; i < 3; i += 1) {
    if (!/[<&]/.test(text)) break;
    const doc = new DOMParser().parseFromString(text, 'text/html');
    text = doc.body.textContent || '';
  }
  return text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
};

export default ProjectsHub;
