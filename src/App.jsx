import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { useAuth, AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
const ParticleBackground = lazy(() => import('./components/ParticleBackground'));
const AIChatBot = lazy(() => import('./components/AIChatBot'));
import Footer from './components/Footer';
import ToastContainer from './components/ui/ToastContainer';
import GlobalSearch from './components/ui/GlobalSearch';
import SEO from './components/SEO';

// Lazy loading all major components for better performance
const Home = lazy(() => import('./components/Home'));
const NewsPage = lazy(() => import('./components/NewsPage'));
const NewsDetails = lazy(() => import('./components/NewsDetails'));
const GlobalNewsDetails = lazy(() => import('./components/GlobalNewsDetails'));
const GalleryPage = lazy(() => import('./components/GalleryPage'));
const EventsPage = lazy(() => import('./components/EventsPage'));
const EventDetails = lazy(() => import('./components/EventDetails'));
const TechProjectsPage = lazy(() => import('./components/TechProjectsPage'));
const Academy = lazy(() => import('./components/Academy'));
const ClassroomTheater = lazy(() => import('./components/academy/ClassroomTheater'));
const PublicProfile = lazy(() => import('./components/PublicProfile'));
const About = lazy(() => import('./components/About'));
const ProjectsHub = lazy(() => import('./components/ProjectsHub'));
const AuthForms = lazy(() => import('./components/AuthForms'));
const ForgotPassword = lazy(() => import('./components/ForgotPassword'));
const VerifyCertificate = lazy(() => import('./components/VerifyCertificate'));
const ProjectDetails = lazy(() => import('./components/ProjectDetails'));
const VirtualLab = lazy(() => import('./components/VirtualLab'));
const CollaborationBoard = lazy(() => import('./components/CollaborationBoard'));
const LibraryBookDetails = lazy(() => import('./components/LibraryBookDetails'));
const HackathonArena = lazy(() => import('./components/HackathonArena'));
const HardwareRequest = lazy(() => import('./components/HardwareRequest'));
const DigitalTwin = lazy(() => import('./components/DigitalTwin'));
const ArchitectureBuilder = lazy(() => import('./components/ArchitectureBuilder'));
const TalentHub = lazy(() => import('./components/TalentHub'));
const Contact = lazy(() => import('./components/Contact'));
const Archive = lazy(() => import('./components/Archive'));
const Methodology = lazy(() => import('./components/Methodology'));
const PrivacyPolicy = lazy(() => import('./components/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./components/TermsOfService'));

// Dashboards
const PresidentDashboard = lazy(() => import('./components/dashboards/PresidentDashboard'));
const TeacherDashboard = lazy(() => import('./components/dashboards/TeacherDashboard'));
const MemberDashboard = lazy(() => import('./components/dashboards/MemberDashboard'));
const StudentDashboard = lazy(() => import('./components/dashboards/StudentDashboard'));
const PartnerDashboard = lazy(() => import('./components/dashboards/PartnerDashboard'));
const UniversityDashboard = lazy(() => import('./components/dashboards/UniversityDashboard'));
const ContentManagerDashboard = lazy(() => import('./components/dashboards/ContentManagerDashboard'));
const SupervisorDashboard = lazy(() => import('./components/dashboards/SupervisorDashboard'));

// Standalone Editors
const SmartProjectBuilder = lazy(() => import('./components/dashboards/SmartProjectBuilder'));
const SmartArticleEditor = lazy(() => import('./components/dashboards/SmartArticleEditor'));
const SmartEventEditor = lazy(() => import('./components/dashboards/SmartEventEditor'));
const SmartCourseBuilder = lazy(() => import('./components/dashboards/SmartCourseBuilder'));

const LoadingFallback = () => (
  <div className="flex-1 flex items-center justify-center min-h-[60vh]">
    <div className="relative w-16 h-16">
      <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full"></div>
      <div className="absolute inset-0 border-4 border-cyan-500 rounded-full border-t-transparent animate-spin"></div>
    </div>
  </div>
);

const AppContent = () => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    // Only init things that are necessary
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    }, [location.pathname]);
  
  const isTheaterMode = location.pathname.includes('/academy/course/');

  const renderDashboard = () => {
    if (!currentUser || !currentUser.uid) return <Navigate to="/login" replace />;
    
    switch (currentUser.role) {
      case 'president': return <PresidentDashboard />;
      case 'teacher': return <TeacherDashboard />;
      case 'student': return <StudentDashboard />;
      case 'partner': return <PartnerDashboard />;
      case 'university': return <UniversityDashboard />;
      case 'content_manager': return <ContentManagerDashboard />;
      case 'supervisor': return <SupervisorDashboard />;
      case 'member': 
      default: return <MemberDashboard />;
    }
  };

  const renderRoutes = () => {
    return (
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetails />} />
        <Route path="/news/global/article" element={<GlobalNewsDetails />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/projects" element={<TechProjectsPage />} />
        <Route path="/academy" element={<Academy />} />
        <Route path="/academy/course/:id" element={<ClassroomTheater />} />
        <Route path="/about-us" element={<About />} />
        <Route path="/projects-hub" element={<ProjectsHub />} />
        <Route path="/profile/:id" element={<PublicProfile />} />
        <Route path="/project-details/:id" element={<ProjectDetails />} />
        <Route path="/virtual-lab" element={<VirtualLab />} />
        <Route path="/collab-board" element={<CollaborationBoard />} />
        <Route path="/hackathon-arena" element={<HackathonArena />} />
        <Route path="/hardware-request" element={<HardwareRequest />} />
        <Route path="/digital-twin" element={<DigitalTwin />} />
        <Route path="/architecture-builder" element={<ArchitectureBuilder />} />
        <Route path="/talent-hub" element={<TalentHub />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/methodology" element={<Methodology />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/login" element={<AuthForms initialMode="login" />} />
        <Route path="/register" element={<AuthForms initialMode="register" />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-certificate" element={<VerifyCertificate />} />
        <Route path="/library/book" element={<LibraryBookDetails />} />
        <Route path="/dashboard" element={renderDashboard()} />
        <Route path="/dashboard/:hash" element={renderDashboard()} />
        <Route path="/editor/project/new" element={<SmartProjectBuilder standalone />} />
        <Route path="/editor/project/edit/:id" element={<SmartProjectBuilder standalone />} />
        <Route path="/editor/article/new" element={<SmartArticleEditor standalone />} />
        <Route path="/editor/article/edit/:id" element={<SmartArticleEditor standalone />} />
        <Route path="/editor/event/new" element={<SmartEventEditor standalone />} />
        <Route path="/editor/event/edit/:id" element={<SmartEventEditor standalone />} />
        <Route path="/editor/course/new" element={<SmartCourseBuilder standalone />} />
        <Route path="/editor/course/edit/:id" element={<SmartCourseBuilder standalone />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  };

  // While Firebase auth is still resolving, show the app shell/loading
  // screen instead of the routes (which would bounce to /login) or a blank page.
  if (loading) {
    return <LoadingFallback />;
  }

  return (
    <div className="min-h-screen bg-cyan-50 dark:bg-[#0B132B] text-[#0B132B] dark:text-white transition-colors duration-300 font-sans relative overflow-x-hidden flex flex-col">
      {/* Global Background Elements */}
      <div className="fixed inset-0 z-0 bg-grid-slate-200 dark:bg-grid-white/[0.02] bg-[size:30px_30px]" />
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-transparent to-teal-50/50 dark:to-cyan-900/10 pointer-events-none" />
      
      {/* 3D Particle Background - Only shown on home page or behind transparent layers */}
      {location.pathname === '/' && (
        <div className="fixed inset-0 z-0">
          <Suspense fallback={null}>
            <ParticleBackground />
          </Suspense>
        </div>
      )}

      {/* Main App Layout */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <SEO />
        {!isTheaterMode && <Navbar />}
        {!isTheaterMode && <GlobalSearch />}
        
        {/* Main Content Area */}
        <main className={`flex-1 ${isTheaterMode ? 'w-full h-screen overflow-hidden' : 'mt-20 md:mt-24 pt-6 p-3 md:p-6 pb-24 md:pb-28 max-w-7xl mx-auto w-full'}`}>
          <Suspense fallback={<LoadingFallback />}>
            {renderRoutes()}
          </Suspense>
        </main>
        
        {!isTheaterMode && <Footer />}
      </div>

      {/* Global AI Assistant */}
      <Suspense fallback={null}>
        <AIChatBot />
      </Suspense>

      {/* Global Toast Notifications */}
      <ToastContainer />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
