import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Sun, Moon, Globe, Menu, X, LayoutDashboard, LogOut, ChevronDown, Search, Bell, Home, BookOpen, Calendar, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { algoliasearch } from 'algoliasearch';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useNotifications } from '../hooks/useNotifications';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { lang, changeLanguage, t, languages, theme, toggleTheme, users } = useLanguage();
  const { currentUser: user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const isRtl = lang === 'ar';

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langDropdown, setLangDropdown] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [toolsDropdown, setToolsDropdown] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [directoryItems, setDirectoryItems] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [directoryLoaded, setDirectoryLoaded] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  // Local member search: Firestore team members + cached users + the
  // logged-in user. Algolia index `gitm_users` may not contain a member
  // (no Firestore -> Algolia sync in this repo), and a successful Algolia
  // search previously discarded local members entirely, so these matches
  // are always merged into the results below.
  const getLocalMemberMatches = (q) => {
    const byKey = new Map();
    const candidates = [
      ...teamMembers,
      ...users.map((u) => ({ ...u, type: 'member' })),
      ...(user
        ? [{ id: user.uid || user.id, name: user.displayName || user.name || '', email: user.email || '', role: user.role || '', photoURL: user.photoURL || '', type: 'member' }]
        : []),
    ];
    candidates.forEach((u) => {
      const name = u.name || u.displayName || '';
      if (!name) return;
      const key = String(u.id || u.uid || u.email || name).toLowerCase();
      if (!byKey.has(key)) {
        byKey.set(key, {
          id: u.id || u.uid || key,
          name,
          email: u.email || '',
          role: u.role || '',
          photoURL: u.photoURL || u.avatar || '',
          type: 'member',
          searchText: [name, u.displayName, u.email, u.role].filter(Boolean).join(' '),
        });
      }
    });
    return [...byKey.values()].filter((u) => u.searchText.toLowerCase().includes(q)).slice(0, 8);
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const fetchSearchResults = async () => {
      const queryLower = searchQuery.toLowerCase();
      const directoryMatches = directoryItems.filter((item) => item.searchText.toLowerCase().includes(queryLower)).slice(0, 8);
      try {
        const apiKey = import.meta.env.VITE_ALGOLIA_SEARCH_KEY;
        if (apiKey) {
          const client = algoliasearch('53BOZ8TCA9', apiKey);
          const { results } = await client.search([{ indexName: 'gitm_users', query: searchQuery }]);

          if (results && results[0] && results[0].hits) {
            setSearchResults([...results[0].hits.map(h => ({
              id: h.objectID || h.id,
              name: h.name,
              memberId: h.memberId,
              role: h.role,
              type: 'member'
            })), ...getLocalMemberMatches(queryLower).filter((m) => !results[0].hits.some((h) => (h.name || '').toLowerCase() === m.name.toLowerCase())), ...directoryMatches]);
          }
        } else {
          const q = searchQuery.toLowerCase();
        const results = getLocalMemberMatches(queryLower);
          setSearchResults([...results.map((u) => ({ ...u, type: 'member' })), ...directoryMatches]);
        }
      } catch (err) {
        console.warn("Algolia search failed (using fallback):", err);
        const q = searchQuery.toLowerCase();
        const results = getLocalMemberMatches(queryLower);
        setSearchResults([...results.map((u) => ({ ...u, type: 'member' })), ...directoryMatches]);
      }
    };

    fetchSearchResults();
  }, [searchQuery, users, directoryItems, teamMembers]);

  // Load events + projects once (Firestore) so header search covers more than members.
  useEffect(() => {
    if (!searchOpen || directoryLoaded) return;
    let cancelled = false;
    const loadDirectory = async () => {
      try {
        const [eventsSnap, projectsSnap, usersSnap] = await Promise.all([
          getDocs(collection(db, 'events')),
          getDocs(collection(db, 'projects')),
        getDocs(query(collection(db, 'users'), where('isTeamMember', '==', true))),
        ]);
        if (cancelled) return;
        const pickTitle = (d) => d.title || d.titleEn || d.titleAr || d.name || '';
        const toItem = (docSnap, type) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            type,
            name: pickTitle(d),
            category: d.category || '',
            location: d.location || '',
            searchText: [pickTitle(d), d.title, d.titleEn, d.titleAr, d.description, d.desc, d.descriptionEn, d.descriptionAr, d.category, d.location].filter(Boolean).join(' '),
          };
        };
        setDirectoryItems([
          ...eventsSnap.docs.map((docSnap) => toItem(docSnap, 'event')),
          ...projectsSnap.docs.map((docSnap) => toItem(docSnap, 'project')),
        ].filter((item) => item.name));
      setTeamMembers(usersSnap.docs.map((d) => ({ id: d.id, ...d.data(), type: 'member' })));
        setDirectoryLoaded(true);
      } catch (err) {
        console.error('Failed to load events/projects for search:', err);
      }
    };
    loadDirectory();
    return () => { cancelled = true; };
  }, [searchOpen, directoryLoaded]);

  const searchResultPath = (res) => res.type === 'event' ? `/events/${res.id}` : res.type === 'project' ? `/project-details/${res.id}` : `/profile/${res.id}`;
  const searchResultLabel = (res) => res.type === 'event' ? `Event${res.category ? ` - ${res.category}` : ''}${res.location ? ` - ${res.location}` : ''}` : res.type === 'project' ? `Project${res.category ? ` - ${res.category}` : ''}` : `${res.memberId || 'N/A'} - ${res.role}`;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setLangDropdown(false);
    setProfileDropdown(false);
    setToolsDropdown(false);
    setSearchOpen(false);
  }, [currentPath, location.search, location.key]);

  useEffect(() => {
    document.body.classList.toggle('mobile-drawer-open', mobileOpen);
    return () => {
      document.body.classList.remove('mobile-drawer-open');
    };
  }, [mobileOpen]);

  const navItems = [
    { id: 'home', path: '/', tKey: 'nav.home' },
    { id: 'news', path: '/news', tKey: 'nav.news' },
    { id: 'academy', path: '/academy', tKey: 'nav.academy' },
    { id: 'projects-hub', path: '/projects-hub', tKey: 'nav.projects' },
    { id: 'events', path: '/events', tKey: 'nav.events' },
    { id: 'gallery', path: '/gallery', tKey: 'nav.gallery' },
    { id: 'about-us', path: '/about-us', tKey: 'nav.about' }
  ];

  const toolItems = [
    { id: 'verify', path: '/verify-certificate', tKey: 'nav.verifyCertificate', icon: '\uD83C\uDF93' },
    { id: 'contact', path: '/contact', tKey: 'nav.contactUs', icon: '\u2709\uFE0F' }
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'glass-nav h-16 md:h-auto md:py-3 shadow-soft'
            : 'glass-nav md:bg-transparent md:backdrop-blur-none md:border-b-0 h-16 md:h-auto md:py-5'
        }`}
      >
        <div className={`max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-2 ${searchOpen ? 'flex-wrap py-2' : ''}`} >

          {/* Start Side: Mobile Menu Button (rightmost in RTL, leftmost in LTR) + Logo */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={lang === 'ar' ? 'فتح القائمة' : 'Open menu'}
              className="md:hidden flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl text-gitm-textLight dark:text-gitm-textDark hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] active:scale-95 transition-colors"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-3 group min-h-[44px]"
            >
              <span className="inline-flex items-center justify-center bg-[#FFFFFF] rounded-xl p-1 md:p-1.5 shadow-sm">
                <img
                  src="/gitm-logo.webp"
                  alt="GITM Logo"
                  className="h-8 md:h-10 w-auto object-contain group-hover:scale-105 transition-transform" width={320} height={379} loading="eager" fetchPriority="high" decoding="async" />
              </span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className={`hidden md:flex items-center gap-0.5 ${searchOpen ? 'flex-wrap basis-full order-3 justify-center' : ''}`} >
            {navItems.map(item => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`relative px-2 lg:px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-gitm-clay dark:text-gitm-gold bg-gitm-claySoft/60 dark:bg-gitm-gold/10'
                      : 'text-gitm-textLight dark:text-gitm-textDark hover:text-gitm-clay dark:hover:text-gitm-gold hover:bg-[#EEF4FB]/50 dark:hover:bg-[#0F2A4A]/50'
                  }`}
                >
                  {t(item.tKey)}
                </button>
              );
            })}

            {/* Innovation Tools Dropdown */}
            <div className="relative">
              <button
                onClick={() => setToolsDropdown(!toolsDropdown)}
                className={`flex items-center gap-1 px-2 lg:px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  toolsDropdown
                    ? 'text-gitm-clay dark:text-gitm-gold bg-gitm-claySoft/60 dark:bg-gitm-gold/10'
                    : 'text-gitm-textLight dark:text-gitm-textDark hover:text-gitm-clay dark:hover:text-gitm-gold hover:bg-[#EEF4FB]/50 dark:hover:bg-[#0F2A4A]/50'
                }`}
              >
                <span>{t('nav.innovationHub')}</span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${toolsDropdown ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {toolsDropdown && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setToolsDropdown(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full mt-2 right-0 rtl:right-auto rtl:left-0 w-72 bg-[#FFFFFF]/95 dark:bg-[#0B1B30]/95 backdrop-blur-xl border border-[#E2E8F0] dark:border-gitm-gold/40 rounded-2xl shadow-2xl z-50 p-2 grid grid-cols-1 gap-1"
                    >
                      <div className="px-3 py-2 text-xs font-bold text-[#5B6B82] dark:text-gitm-gold/80 uppercase tracking-wider border-b border-[#E2E8F0] dark:border-[#23405F]">
                        {t('nav.innovationHubDesc')}
                      </div>
                      {toolItems.map(tool => (
                        <button
                          key={tool.id}
                          onClick={() => { navigate(tool.path); setToolsDropdown(false); }}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#23405F] dark:text-[#E2E8F0] hover:bg-gitm-goldSoft hover:text-gitm-clay dark:hover:text-gitm-gold transition-all text-left rtl:text-right"
                        >
                          <span className="text-base">{tool.icon}</span>
                          <span>{t(tool.tKey)}</span>
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* End Side Controls: Theme + Notifications + Language (Desktop) + Login/Profile */}
          <div className="flex items-center gap-2 relative">

            {/* Search Bar (Desktop/Tablet) */}
            <div className="relative hidden md:flex items-center">
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 200, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    className="overflow-hidden mr-2 rtl:mr-0 rtl:ml-2"
                  >
                    <input
                      type="text"
                      placeholder={t('nav.searchFull')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full p-2 text-sm bg-[#EEF4FB] dark:bg-[#12263F] border-none outline-none rounded-lg text-gitm-textLight dark:text-gitm-textDark focus:ring-2 focus:ring-gitm-clay"
                      autoFocus
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              <button
                type="button"
                aria-label={t('nav.search') || 'Search'}
                onClick={() => { setSearchOpen(!searchOpen); setSearchQuery(''); }}
                className="p-2.5 rounded-lg text-gitm-mutedLight dark:text-gitm-mutedDark hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"
              >
                {searchOpen ? <X size={18} /> : <Search size={18} />}
              </button>

              <AnimatePresence>
                {searchOpen && searchQuery && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full mt-2 right-0 rtl:right-auto rtl:left-0 w-72 max-h-80 overflow-y-auto bg-[#FFFFFF] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-borderDark rounded-xl shadow-xl z-50 py-2"
                  >
                    {searchResults.length > 0 ? (
                      searchResults.map(res => (
                        <button
                          key={res.id}
                          onClick={() => { navigate(searchResultPath(res)); setSearchOpen(false); setSearchQuery(''); }}
                          className="w-full text-left rtl:text-right px-4 py-3 hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A] flex flex-col border-b border-[#E2E8F0] dark:border-[#23405F] last:border-0"
                        >
                          <span className="font-bold text-sm text-gitm-textLight dark:text-gitm-textDark">{res.name}{res.type === 'event' && (<span className="ml-2 rounded-full bg-[#EEF4FB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8A3E20] dark:bg-[#0F2A4A]/40 dark:text-[#A9BCD4]">Event</span>)}{res.type === 'project' && (<span className="ml-2 rounded-full bg-[#EAF2FB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0B1B30] dark:bg-[#12263F]/40 dark:text-[#7FB3E8]">Project</span>)}</span>
                          <span className="text-xs text-gitm-mutedLight dark:text-gitm-mutedDark">{searchResultLabel(res)}</span>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-sm text-center text-gitm-mutedLight dark:text-gitm-mutedDark">
                        {t('nav.noResults')}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              aria-label={t('nav.darkMode') || 'Toggle theme'}
              onClick={toggleTheme}
              className="flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:p-2.5 rounded-xl md:rounded-lg text-[#23405F] dark:text-[#E2E8F0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] active:scale-95 transition-colors"
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {user && (
              <div className="relative">
                <button
                  type="button"
                  aria-label={t('nav.notifications') || 'Notifications'}
                  onClick={() => { setNotificationsOpen(!notificationsOpen); setProfileDropdown(false); setLangDropdown(false); }}
                  className="flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:p-2.5 rounded-xl md:rounded-lg text-[#23405F] dark:text-[#E2E8F0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors relative"
                >
                  <Bell size={19} />
                  {unreadCount > 0 && (
                    <span className="absolute top-2.5 right-2.5 md:top-2 md:right-2 w-2 h-2 bg-[#B4552D] rounded-full animate-pulse" />
                  )}
                </button>
                <AnimatePresence>
                  {notificationsOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full mt-2 right-0 rtl:right-auto rtl:left-0 w-[calc(100vw-2rem)] max-w-80 bg-[#FFFFFF] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-borderDark rounded-xl shadow-xl z-50 overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#23405F] flex justify-between items-center">
                          <h4 className="font-bold text-sm text-gitm-textLight dark:text-gitm-textDark">{t('nav.notifications')}</h4>
                          <div className="flex gap-2 items-center">
                            {unreadCount > 0 && (
                              <button onClick={() => markAllAsRead()} className="text-xs text-gitm-clay hover:underline">
                                {t('nav.markAllRead')}
                              </button>
                            )}
                            <span className="text-xs bg-gitm-clay text-[#FFF8EC] px-2 py-0.5 rounded-full">{unreadCount}</span>
                          </div>
                        </div>
                        <div className="max-h-72 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-4 text-center text-[#5B6B82] text-sm">
                              {t('nav.noNotifications')}
                            </div>
                          ) : (
                            notifications.map(n => (
                              <div
                                key={n.id}
                                onClick={() => { markAsRead(n.id); if (n.link) { navigate(n.link); setNotificationsOpen(false); } }}
                                className={`p-4 border-b border-[#FFFFFF] dark:border-[#23405F]/50 hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/50 cursor-pointer ${!n.read ? 'bg-[#FFFFFF]/30 dark:bg-[#0F2A4A]/10' : ''}`}
                              >
                                <h5 className="font-bold text-sm text-gitm-textLight dark:text-gitm-textDark mb-1">{n.title}</h5>
                                <p className="text-xs text-gitm-mutedLight dark:text-gitm-mutedDark mb-1">{n.message}</p>
                                <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6]">
                                  {n.createdAt && typeof n.createdAt.toDate === 'function'
                                    ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(n.createdAt.toDate())
                                    : 'Recently'}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Desktop Language Switcher */}
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => { setLangDropdown(!langDropdown); setProfileDropdown(false); }}
                className="flex items-center gap-1 p-2.5 rounded-lg text-sm font-semibold text-gitm-mutedLight dark:text-gitm-mutedDark hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"
              >
                <Globe size={18} />
                <span className="uppercase ml-1">{lang}</span>
                <ChevronDown size={14} className="ml-1 opacity-50" />
              </button>

              <AnimatePresence>
                {langDropdown && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setLangDropdown(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full mt-2 right-0 rtl:right-auto rtl:left-0 w-40 bg-[#FFFFFF] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-borderDark rounded-xl shadow-xl z-50 overflow-hidden py-1"
                    >
                      {Object.entries(languages).filter(([code]) => code !== 'tzm').map(([code, langInfo]) => (
                        <button
                          key={code}
                          onClick={() => { changeLanguage(code); setLangDropdown(false); }}
                          className={`w-full text-left rtl:text-right px-4 py-2.5 text-sm font-medium hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A] flex items-center gap-2 ${lang === code ? 'text-gitm-clay font-bold' : 'text-[#17233B] dark:text-[#FFF8EC]'}`}
                        >
                          <span>{langInfo.flag}</span>
                          <span>{langInfo.name}</span>
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile / Login Button */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setProfileDropdown(!profileDropdown); setLangDropdown(false); }}
                  className="flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 px-1.5 md:pl-3 md:pr-1 md:py-1.5 rounded-full border border-[#E2E8F0] dark:border-gitm-borderDark hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A] transition-colors"
                >
                  <span className="text-sm font-semibold hidden md:block">{user.name}</span>
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.name} className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0]" width={800} height={600} loading="lazy" decoding="async" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gitm-clay text-[#FFF8EC] flex items-center justify-center text-xs font-bold">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                </button>
                <AnimatePresence>
                  {profileDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setProfileDropdown(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full mt-2 right-0 rtl:left-0 rtl:right-auto w-56 bg-[#FFFFFF] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-borderDark rounded-xl shadow-xl z-50 overflow-hidden py-2"
                      >
                        <div className="px-4 py-2 border-b border-[#E2E8F0] dark:border-gitm-borderDark mb-2 flex items-center gap-3">
                          {user.photoURL ? (
                            <img src={user.photoURL} alt={user.name} className="w-10 h-10 rounded-full object-cover" width={800} height={600} loading="lazy" decoding="async" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gitm-clay text-[#FFF8EC] flex items-center justify-center text-sm font-bold">
                              {user.name?.[0]?.toUpperCase()}
                            </div>
                          )}
                          <div className="overflow-hidden">
                            <p className="font-bold text-sm truncate">{user.name}</p>
                            <p className="text-xs text-gitm-mutedLight dark:text-gitm-mutedDark truncate">{user.email}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => { navigate('/dashboard'); setProfileDropdown(false); }}
                          className="w-full min-h-[44px] md:min-h-0 text-left rtl:text-right flex items-center gap-3 px-4 py-2 text-sm font-medium hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]"
                        >
                          <LayoutDashboard size={16} className="text-gitm-clay" /> {t('nav.dashboard')}
                        </button>
                        <button
                          onClick={async () => { await logout(); navigate('/'); setProfileDropdown(false); }}
                          className="w-full min-h-[44px] md:min-h-0 text-left rtl:text-right flex items-center gap-3 px-4 py-2 text-sm font-medium text-[#1D6FE0] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 mt-1"
                        >
                          <LogOut size={16} /> {t('nav.logout')}
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="bg-gitm-clay hover:bg-[#8A3E20] text-[#FFF8EC] min-h-[44px] md:min-h-0 px-4 md:px-5 py-2 rounded-xl md:rounded-full text-xs sm:text-sm font-bold whitespace-nowrap active:scale-95 transition-colors"
              >
                {t('nav.login')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer (opens from Right in RTL, Left in LTR) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[999] md:hidden flex" role="dialog" aria-modal="true" aria-label={lang === 'ar' ? 'قائمة التنقل' : 'Navigation menu'}>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#0B1B30]/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />

            {/* Drawer Panel */}
            <motion.aside
              initial={{ x: isRtl ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '100%' : '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
              className="relative z-10 w-[85vw] max-w-[320px] h-full bg-[#FFFFFF] dark:bg-gitm-dark text-gitm-textLight dark:text-gitm-textDark shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="px-4 h-16 shrink-0 flex justify-between items-center border-b border-[#E2E8F0] dark:border-gitm-borderDark">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center bg-[#FFFFFF] rounded-xl p-1 shadow-sm">
                    <img
                      src="/gitm-logo.webp"
                      alt="GITM"
                      className="h-7 w-auto object-contain" width={320} height={379} loading="eager" fetchPriority="high" decoding="async" />
                  </span>
                  <span className="font-bold text-lg tracking-tight">GITM</span>
                </div>
                <button
                  type="button"
                  aria-label={lang === 'ar' ? 'إغلاق القائمة' : 'Close menu'}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center min-w-[44px] min-h-[44px] bg-[#EEF4FB] dark:bg-[#12263F] text-[#23405F] dark:text-[#E2E8F0] rounded-xl active:scale-95 transition-transform"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-4 pb-28 flex flex-col gap-2.5 overflow-y-auto flex-1 scroll-container">
                {/* Search Bar in Mobile Drawer */}
                <div className="relative mb-1">
                  <Search size={18} className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2 text-[#5B6B82] dark:text-[#7C8DA6]" />
                  <input
                    type="text"
                    placeholder={t('nav.search')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full min-h-[48px] py-2.5 pl-10 pr-3 rtl:pr-10 rtl:pl-3 text-base bg-[#EEF4FB] dark:bg-gitm-cardDark border border-[#E2E8F0] dark:border-gitm-borderDark rounded-xl text-gitm-textLight dark:text-gitm-textDark focus:ring-2 focus:ring-gitm-clay outline-none"
                  />
                </div>

                {/* Mobile Search Results */}
                {searchQuery.trim() && (
                  <div className="mb-2 rounded-xl border border-[#E2E8F0] dark:border-gitm-borderDark bg-[#FFFFFF] dark:bg-gitm-cardDark overflow-hidden">
                    {searchResults.length > 0 ? (
                      searchResults.slice(0, 5).map(res => (
                        <button
                          key={res.id}
                          onClick={() => { navigate(searchResultPath(res)); setMobileOpen(false); setSearchQuery(''); }}
                          className="w-full min-h-[44px] text-left rtl:text-right px-3.5 py-2.5 hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A] flex flex-col border-b border-[#E2E8F0] dark:border-[#23405F] last:border-0"
                        >
                          <span className="font-bold text-sm text-gitm-textLight dark:text-gitm-textDark">{res.name}{res.type === 'event' && (<span className="ml-2 rounded-full bg-[#EEF4FB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8A3E20] dark:bg-[#0F2A4A]/40 dark:text-[#A9BCD4]">Event</span>)}{res.type === 'project' && (<span className="ml-2 rounded-full bg-[#EAF2FB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0B1B30] dark:bg-[#12263F]/40 dark:text-[#7FB3E8]">Project</span>)}</span>
                          <span className="text-xs text-[#5B6B82] dark:text-[#A9BCD4]">{searchResultLabel(res)}</span>
                        </button>
                      ))
                    ) : (
                      <div className="px-3.5 py-3 text-xs text-center text-[#5B6B82] dark:text-[#A9BCD4]">
                        {t('nav.noResults')}
                      </div>
                    )}
                  </div>
                )}

                {navItems.map(item => {
                  const isActive = currentPath === item.path;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { navigate(item.path); setMobileOpen(false); }}
                      className={`min-h-[44px] text-base font-bold text-left rtl:text-right px-4 py-3 rounded-xl transition-colors active:scale-[0.98] ${
                        isActive
                          ? 'bg-gitm-clay/10 dark:bg-gitm-clay/20 text-gitm-clay dark:text-gitm-gold border border-gitm-clay/25'
                          : 'bg-[#FFFFFF] dark:bg-gitm-cardDark text-[#17233B] dark:text-[#FFF8EC] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]'
                      }`}
                    >
                      {t(item.tKey)}
                    </button>
                  );
                })}

                {/* Innovation Tools in Mobile Drawer */}
                <div className="mt-2 pt-3 border-t border-[#E2E8F0] dark:border-gitm-borderDark">
                  <h4 className="text-xs font-bold text-[#5B6B82] dark:text-gitm-gold uppercase tracking-wider mb-2 px-1">
                    {t('nav.innovationHub')}
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {toolItems.map(tool => (
                      <button
                        key={tool.id}
                        onClick={() => { navigate(tool.path); setMobileOpen(false); }}
                        className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-gitm-cardDark hover:bg-gitm-goldSoft text-sm font-medium text-[#17233B] dark:text-[#FFF8EC] transition-colors text-left rtl:text-right"
                      >
                        <span>{tool.icon}</span>
                        <span className="truncate">{t(tool.tKey)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme Toggle in Mobile Drawer */}
                <div className="mt-2 pt-3 border-t border-[#E2E8F0] dark:border-gitm-borderDark">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="w-full min-h-[48px] flex items-center justify-between px-4 py-3 rounded-xl bg-[#FFFFFF] dark:bg-gitm-cardDark text-[#17233B] dark:text-[#FFF8EC]"
                  >
                    <span className="font-bold text-sm">{t('nav.darkMode')}</span>
                    <div className={`w-12 h-7 rounded-full relative transition-colors ${theme === 'dark' ? 'bg-gitm-clay' : 'bg-[#A9BCD4]'}`}>
                      <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-[#FFFFFF] shadow transition-transform ${theme === 'dark' ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0.5 rtl:-translate-x-0.5'}`} />
                    </div>
                  </button>
                </div>

                {/* Language Selection */}
                <div className="mt-2 pt-3 border-t border-[#E2E8F0] dark:border-gitm-borderDark">
                  <h4 className="text-xs font-bold text-[#5B6B82] dark:text-[#A9BCD4] uppercase tracking-wider mb-2.5 px-1">
                    {t('nav.chooseLanguage')}
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(languages).filter(([code]) => code !== 'tzm').map(([code, langInfo]) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => changeLanguage(code)}
                        className={`min-h-[44px] px-2 py-2.5 text-center rounded-xl text-xs font-bold transition-colors active:scale-95 ${
                          lang === code
                            ? 'bg-gitm-clay text-[#FFF8EC] shadow-md'
                            : 'bg-[#EEF4FB] dark:bg-[#12263F] text-[#17233B] dark:text-[#FFF8EC]'
                        }`}
                      >
                        {langInfo.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Account CTA at bottom of Drawer */}
                <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-gitm-borderDark">
                  {user ? (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => { navigate('/dashboard'); setMobileOpen(false); }}
                        className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-gitm-clay text-[#FFF8EC] font-bold text-sm"
                      >
                        <LayoutDashboard size={18} />
                        <span>{t('nav.dashboard')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => { await logout(); navigate('/'); setMobileOpen(false); }}
                        className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] dark:text-[#9C7A1E] font-bold text-sm"
                      >
                        <LogOut size={16} />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { navigate('/login'); setMobileOpen(false); }}
                      className="w-full min-h-[48px] flex items-center justify-center rounded-xl bg-gitm-clay hover:bg-[#8A3E20] text-[#FFF8EC] font-bold text-sm"
                    >
                      {t('nav.login')}
                    </button>
                  )}
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* App-like Bottom Navigation for Mobile (64px height, >=11px labels, >=44px touch targets) */}
      <nav
        aria-label={lang === 'ar' ? 'التنقل السفلي' : 'Bottom navigation'}
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 min-h-[64px] bg-[#FFFFFF]/95 dark:bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-[#E2E8F0]/80 dark:border-gitm-borderDark mobile-bottom-nav px-2 pt-1.5 pb-2 flex justify-between items-center shadow-[0_-4px_30px_rgba(0,0,0,0.12)]"
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className={`flex flex-col items-center justify-center gap-0.5 w-[20%] min-h-[44px] py-1 rounded-xl transition-colors active:scale-95 ${
            currentPath === '/' ? 'text-gitm-clay dark:text-gitm-gold' : 'text-[#5B6B82] dark:text-[#7C8DA6]'
          }`}
        >
          <Home size={20} strokeWidth={currentPath === '/' ? 2.5 : 1.75} />
          <span className="text-[11px] font-bold leading-tight whitespace-nowrap">{t('nav.home')}</span>
          {currentPath === '/' && <span className="mobile-nav-active-dot" />}
        </button>

        <button
          type="button"
          onClick={() => navigate('/projects-hub')}
          className={`flex flex-col items-center justify-center gap-0.5 w-[20%] min-h-[44px] py-1 rounded-xl transition-colors active:scale-95 ${
            currentPath.startsWith('/project') ? 'text-gitm-clay dark:text-gitm-gold' : 'text-[#5B6B82] dark:text-[#7C8DA6]'
          }`}
        >
          <Compass size={20} strokeWidth={currentPath.startsWith('/project') ? 2.5 : 1.75} />
          <span className="text-[11px] font-bold leading-tight whitespace-nowrap">{t('nav.projects')}</span>
          {currentPath.startsWith('/project') && <span className="mobile-nav-active-dot" />}
        </button>

        <button
          type="button"
          onClick={() => navigate('/academy')}
          className={`flex flex-col items-center justify-center gap-0.5 w-[20%] min-h-[44px] py-1 rounded-xl transition-colors active:scale-95 ${
            currentPath.startsWith('/academy') ? 'text-gitm-clay dark:text-gitm-gold' : 'text-[#5B6B82] dark:text-[#7C8DA6]'
          }`}
        >
          <BookOpen size={20} strokeWidth={currentPath.startsWith('/academy') ? 2.5 : 1.75} />
          <span className="text-[11px] font-bold leading-tight whitespace-nowrap">{t('nav.academy')}</span>
          {currentPath.startsWith('/academy') && <span className="mobile-nav-active-dot" />}
        </button>

        <button
          type="button"
          onClick={() => navigate('/events')}
          className={`flex flex-col items-center justify-center gap-0.5 w-[20%] min-h-[44px] py-1 rounded-xl transition-colors active:scale-95 ${
            currentPath.startsWith('/events') ? 'text-gitm-clay dark:text-gitm-gold' : 'text-[#5B6B82] dark:text-[#7C8DA6]'
          }`}
        >
          <Calendar size={20} strokeWidth={currentPath.startsWith('/events') ? 2.5 : 1.75} />
          <span className="text-[11px] font-bold leading-tight whitespace-nowrap">{t('nav.events')}</span>
          {currentPath.startsWith('/events') && <span className="mobile-nav-active-dot" />}
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 w-[20%] min-h-[44px] py-1 rounded-xl text-[#5B6B82] dark:text-[#7C8DA6] active:scale-95 transition-transform"
        >
          <Menu size={20} strokeWidth={1.75} />
          <span className="text-[11px] font-bold leading-tight whitespace-nowrap">{t('nav.more')}</span>
        </button>
      </nav>
    </>
  );
};

export default Navbar;
