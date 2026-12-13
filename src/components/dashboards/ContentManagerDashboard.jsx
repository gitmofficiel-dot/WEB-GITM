import React, {useState, useEffect, lazy, Suspense} from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  PenTool, Image as ImageIcon, BarChart2, Plus, Edit, Trash2, Eye, Calendar, Globe, Settings,
  Search, CheckCircle, XCircle, Clock, Upload, FileText, Link2, ArrowUpRight,
  AlertTriangle, Send, Filter, X, Save, ListChecks, Loader2, MapPin, Users, BookOpen, Rocket, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserProfileSettings from './UserProfileSettings';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { db } from '../../config/firebase';
import { collection, addDoc, deleteDoc, doc, serverTimestamp, getDocs, query, orderBy, updateDoc } from 'firebase/firestore';
import { toast } from '../../utils/toast';
const SmartArticleEditor = lazy(() => import('./SmartArticleEditor'));
const SmartEventEditor = lazy(() => import('./SmartEventEditor'));
const SmartCourseBuilder = lazy(() => import('./SmartCourseBuilder'));
const SmartProjectBuilder = lazy(() => import('./SmartProjectBuilder'));
const VisitorAnalytics = lazy(() => import('./VisitorAnalytics'));
import MembersDashboard from './MembersDashboard';
import ActivityLog from './ActivityLog';

export default function ContentManagerDashboard() {
  const { lang } = useLanguage();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('articles');

  const managerName = currentUser?.name || (lang === 'ar' ? 'فريق الإعلام' : 'Media Team');
  const managerEmail = currentUser?.email || 'media@gitm.ma';

  // --- Articles State ---
  const [articles, setArticles] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [articleForm, setArticleForm] = useState({ title: '', titleEn: '', author: '', status: 'Draft', content: '', category: '' });
  const [articleImage, setArticleImage] = useState(null);
  const [isSavingArticle, setIsSavingArticle] = useState(false);

  // --- Events State ---
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [showEventEditor, setShowEventEditor] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [isSavingEvent, setIsSavingEvent] = useState(false);

  // --- Courses State ---
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [showCourseEditor, setShowCourseEditor] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [isSavingCourse, setIsSavingCourse] = useState(false);

  // --- Projects State ---
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [showProjectEditor, setShowProjectEditor] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [isSavingProject, setIsSavingProject] = useState(false);

  // --- Media State ---
  const [mediaItems, setMediaItems] = useState([]);
  const [loadingMedia, setLoadingMedia] = useState(true);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [mediaForm, setMediaForm] = useState({ title: '', category: '' });
  const [mediaFiles, setMediaFiles] = useState([]);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  // --- SEO & Queue State ---
  const [seoData, setSeoData] = useState({
    pageTitle: 'GITM - Global Institute of Technology Morocco',
    metaDescription: 'Leading tech education platform in Morocco specializing in AI, Robotics, and IoT.',
    sitemapStatus: 'healthy',
    lastCrawl: new Date().toISOString().split('T')[0],
    indexedPages: 156,
    errors: 0,
    titleScore: 92,
    descriptionScore: 85,
  });

  const [publishQueue, setPublishQueue] = useState([]);

  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  const confirmAction = (title, message, onConfirm) => {
    setConfirmDialog({ isOpen: true, title, message, onConfirm });
  };

  // --- Fetch Data ---
  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProjects(data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoadingProjects(false);
    }
  };

  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const q = query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchEvents = async () => {
    setLoadingEvents(true);
    try {
      const q = query(collection(db, 'events'), orderBy('startDate', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEvents(data);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoadingEvents(false);
    }
  };

  const fetchArticles = async () => {
    setLoadingArticles(true);
    try {
      const q = query(collection(db, 'news'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setArticles(data);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoadingArticles(false);
    }
  };

  const fetchMedia = async () => {
    setLoadingMedia(true);
    try {
      const q = query(collection(db, 'gallery'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMediaItems(data);
    } catch (error) {
      console.error('Error fetching media:', error);
    } finally {
      setLoadingMedia(false);
    }
  };

  useEffect(() => {
    fetchArticles();
    fetchMedia();
    fetchEvents();
    fetchCourses();
    fetchProjects();
  }, []);

  useEffect(() => {
    // Dynamically update Publish Queue from drafts
    const drafts = articles.filter(a => a.status === 'Draft' || a.status === 'Pending').map(a => ({
      id: a.id,
      title: a.titleEn || a.title,
      titleAr: a.title || a.titleEn,
      type: 'article',
      author: a.author || managerName,
      submittedDate: a.date || new Date().toISOString().split('T')[0],
      priority: 'medium'
    }));

    const eventDrafts = events.filter(e => e.status === 'Draft').map(e => ({
      id: e.id,
      title: e.title_en || e.title_ar,
      titleAr: e.title_ar || e.title_en,
      type: 'event',
      author: e.creatorName || managerName,
      submittedDate: e.startDate || new Date().toISOString().split('T')[0],
      priority: 'high'
    }));

    const queue = [...drafts, ...eventDrafts];
    setPublishQueue(queue);

    // Dynamically compute SEO data
    if (articles.length > 0 || events.length > 0) {
      setSeoData(prev => ({
        ...prev,
        indexedPages: 100 + articles.length + events.length + projects.length + courses.length,
        errors: Math.max(0, 3 - Math.floor(articles.length / 5))
      }));
    }
  }, [articles, events, projects, courses, loadingArticles, loadingEvents, managerName]);

  // --- Handlers ---
  const handleSaveArticle = async () => {
    if (!articleForm.title.trim() && !articleForm.titleEn.trim()) return;
    setIsSavingArticle(true);
    try {
      let imageUrl = editingArticle?.imageUrl || '';
      if (articleImage) {
        imageUrl = await uploadToCloudinary(articleImage);
      }

      const articleData = {
        title: articleForm.title || articleForm.titleEn,
        titleEn: articleForm.titleEn || articleForm.title,
        author: articleForm.author || managerName,
        status: articleForm.status || 'Draft',
        content: articleForm.content,
        category: articleForm.category,
        imageUrl,
        date: new Date().toISOString().split('T')[0],
        updatedAt: serverTimestamp(),
      };

      if (editingArticle) {
        const articleRef = doc(db, 'news', editingArticle.id);
        await updateDoc(articleRef, articleData);
      } else {
        articleData.createdAt = serverTimestamp();
        articleData.views = 0;
        await addDoc(collection(db, 'news'), articleData);
      }

      setShowArticleModal(false);
      setEditingArticle(null);
      setArticleForm({ title: '', titleEn: '', author: '', status: 'Draft', content: '', category: '' });
      setArticleImage(null);
      fetchArticles();
    } catch (error) {
      console.error('Error saving article:', error);
    } finally {
      setIsSavingArticle(false);
    }
  };

  const handleSaveArticleFromEditor = async (data) => {
    setIsSavingArticle(true);
    try {
      const articleData = {
        title: data.title,
        titleEn: data.title, // or handle translation
        author: managerName,
        status: 'Published', // you might want to read this from editor data
        content: data.content,
        category: data.category,
        tags: data.tags || [],
        attachments: data.attachments || [],
        date: new Date().toISOString().split('T')[0],
        updatedAt: serverTimestamp(),
      };

      if (editingArticle) {
        const articleRef = doc(db, 'news', editingArticle.id);
        await updateDoc(articleRef, articleData);
        toast.success(lang === 'ar' ? 'تم تحديث المقال بنجاح' : 'Article updated successfully');
      } else {
        articleData.createdAt = serverTimestamp();
        articleData.views = 0;
        await addDoc(collection(db, 'news'), articleData);
        toast.success(lang === 'ar' ? 'تم نشر المقال بنجاح' : 'Article published successfully');
      }

      setShowArticleModal(false);
      setEditingArticle(null);
      fetchArticles();
    } catch (error) {
      console.error('Error saving article from editor:', error);
      toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحفظ' : 'Error saving article');
    } finally {
      setIsSavingArticle(false);
    }
  };

  const handleDeleteArticle = (id) => {
    confirmAction(
      lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Deletion',
      lang === 'ar' ? 'هل أنت متأكد من حذف هذا المقال؟ لا يمكن التراجع عن هذا الإجراء.' : 'Are you sure you want to delete this article? This action cannot be undone.',
      async () => {
        try {
          await deleteDoc(doc(db, 'news', id));
          setArticles(prev => prev.filter(a => a.id !== id));
          toast.success(lang === 'ar' ? 'تم حذف المقال بنجاح' : 'Article deleted successfully');
        } catch (error) {
          console.error('Error deleting article:', error);
          toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحذف' : 'An error occurred during deletion');
        }
        setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    );
  };

  const handleSaveEventFromEditor = async (data, imageFile) => {
    setIsSavingEvent(true);
    try {
      let imageUrl = editingEvent?.imageUrl || '';
      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile);
      }

      const eventData = {
        ...data,
        imageUrl,
        updatedAt: serverTimestamp(),
      };

      if (editingEvent) {
        const eventRef = doc(db, 'events', editingEvent.id);
        await updateDoc(eventRef, eventData);
        toast.success(lang === 'ar' ? 'تم تحديث الفعالية بنجاح' : 'Event updated successfully');
      } else {
        eventData.createdAt = serverTimestamp();
        await addDoc(collection(db, 'events'), eventData);
        toast.success(lang === 'ar' ? 'تم نشر الفعالية بنجاح' : 'Event published successfully');
      }

      setShowEventEditor(false);
      setEditingEvent(null);
      fetchEvents();
    } catch (error) {
      console.error('Error saving event:', error);
      toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحفظ' : 'Error saving event');
    } finally {
      setIsSavingEvent(false);
    }
  };

  const handleDeleteEvent = (id) => {
    confirmAction(
      lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Deletion',
      lang === 'ar' ? 'هل أنت متأكد من حذف هذه الفعالية؟ لا يمكن التراجع.' : 'Are you sure you want to delete this event? Cannot be undone.',
      async () => {
        try {
          await deleteDoc(doc(db, 'events', id));
          setEvents(prev => prev.filter(a => a.id !== id));
          toast.success(lang === 'ar' ? 'تم حذف الفعالية بنجاح' : 'Event deleted successfully');
        } catch (error) {
          console.error('Error deleting event:', error);
          toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحذف' : 'An error occurred during deletion');
        }
        setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    );
  };

  const handleSaveCourseFromEditor = async (courseData) => {
    setIsSavingCourse(true);
    try {
      const dataToSave = {
        ...courseData,
        updatedAt: serverTimestamp(),
      };

      if (editingCourse) {
        const courseRef = doc(db, 'courses', editingCourse.id);
        await updateDoc(courseRef, dataToSave);
        toast.success(lang === 'ar' ? 'تم تحديث المسار بنجاح' : 'Course updated successfully');
      } else {
        dataToSave.createdAt = serverTimestamp();
        await addDoc(collection(db, 'courses'), dataToSave);
        toast.success(lang === 'ar' ? 'تم نشر المسار بنجاح' : 'Course published successfully');
      }

      setShowCourseEditor(false);
      setEditingCourse(null);
      fetchCourses();
    } catch (error) {
      console.error('Error saving course:', error);
      toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحفظ' : 'Error saving course');
    } finally {
      setIsSavingCourse(false);
    }
  };

  const handleDeleteCourse = (id) => {
    confirmAction(
      lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Deletion',
      lang === 'ar' ? 'هل أنت متأكد من حذف هذا المسار؟ لا يمكن التراجع.' : 'Are you sure you want to delete this course? Cannot be undone.',
      async () => {
        try {
          await deleteDoc(doc(db, 'courses', id));
          setCourses(prev => prev.filter(a => a.id !== id));
          toast.success(lang === 'ar' ? 'تم حذف المسار بنجاح' : 'Course deleted successfully');
        } catch (error) {
          console.error('Error deleting course:', error);
          toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحذف' : 'An error occurred during deletion');
        }
        setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    );
  };

  const handleSaveProjectFromEditor = async (projectData) => {
    setIsSavingProject(true);
    try {
      const dataToSave = {
        ...projectData,
        updatedAt: serverTimestamp(),
      };

      if (editingProject) {
        const projectRef = doc(db, 'projects', editingProject.id);
        await updateDoc(projectRef, dataToSave);
        toast.success(lang === 'ar' ? 'تم تحديث المشروع بنجاح' : 'Project updated successfully');
      } else {
        dataToSave.createdAt = serverTimestamp();
        await addDoc(collection(db, 'projects'), dataToSave);
        toast.success(lang === 'ar' ? 'تم حفظ المشروع بنجاح' : 'Project saved successfully');
      }

      setShowProjectEditor(false);
      setEditingProject(null);
      fetchProjects();
    } catch (error) {
      console.error('Error saving project:', error);
      toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحفظ' : 'Error saving project');
    } finally {
      setIsSavingProject(false);
    }
  };

  const handleDeleteProject = (id) => {
    confirmAction(
      lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Deletion',
      lang === 'ar' ? 'هل أنت متأكد من حذف هذا المشروع؟ لا يمكن التراجع.' : 'Are you sure you want to delete this project? Cannot be undone.',
      async () => {
        try {
          await deleteDoc(doc(db, 'projects', id));
          setProjects(prev => prev.filter(a => a.id !== id));
          toast.success(lang === 'ar' ? 'تم حذف المشروع بنجاح' : 'Project deleted successfully');
        } catch (error) {
          console.error('Error deleting project:', error);
          toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحذف' : 'An error occurred during deletion');
        }
        setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    );
  };

  const handleEditArticle = (article) => {
    setEditingArticle(article);
    setArticleForm({
      title: article.title || '',
      titleEn: article.titleEn || '',
      author: article.author || '',
      status: article.status || 'Draft',
      content: article.content || '',
      category: article.category || ''
    });
    setArticleImage(null);
    setShowArticleModal(true);
  };

  const handleUploadMedia = async () => {
    if (!mediaFiles || mediaFiles.length === 0) return;
    setIsUploadingMedia(true);
    try {
      const uploadPromises = mediaFiles.map(async (file) => {
        const url = await uploadToCloudinary(file);
        const isVideo = file.type.startsWith('video/');

        const mediaData = {
          title: mediaForm.title ? (mediaFiles.length > 1 ? `${mediaForm.title} - ${file.name}` : mediaForm.title) : file.name,
          category: mediaForm.category || 'General',
          url,
          type: isVideo ? 'video' : 'image',
          size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          createdAt: serverTimestamp(),
          date: new Date().toISOString().split('T')[0],
        };

        return addDoc(collection(db, 'gallery'), mediaData);
      });

      await Promise.all(uploadPromises);

      toast.success(lang === 'ar' ? `تم رفع ${mediaFiles.length} ملفات بنجاح` : `Successfully uploaded ${mediaFiles.length} files`);
      setShowMediaModal(false);
      setMediaForm({ title: '', category: '' });
      setMediaFiles([]);
      fetchMedia();
    } catch (error) {
      console.error('Error uploading media:', error);
      toast.error(lang === 'ar' ? 'حدث خطأ أثناء الرفع' : 'Error uploading files');
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleDeleteMedia = (id) => {
    confirmAction(
      lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Deletion',
      lang === 'ar' ? 'هل أنت متأكد من حذف هذا الملف؟ لا يمكن التراجع عن هذا الإجراء.' : 'Are you sure you want to delete this media? This action cannot be undone.',
      async () => {
        try {
          await deleteDoc(doc(db, 'gallery', id));
          setMediaItems(prev => prev.filter(m => m.id !== id));
          toast.success(lang === 'ar' ? 'تم حذف الملف بنجاح' : 'Media deleted successfully');
        } catch (error) {
          console.error('Error deleting media:', error);
          toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحذف' : 'An error occurred during deletion');
        }
        setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    );
  };

  const handleApproveQueue = (id) => {
    setPublishQueue(prev => prev.filter(item => item.id !== id));
  };
  const handleRejectQueue = (id) => {
    setPublishQueue(prev => prev.filter(item => item.id !== id));
  };

  const statusColors = {
    Published: 'bg-[#EAF2FB] text-[#0B1B30] dark:bg-[#12263F]/30 dark:text-[#1D6FE0]',
    Draft: 'bg-[#EEF4FB] text-[#7E3A1E] dark:bg-[#12263F]/30 dark:text-[#9C7A1E]',
    Archived: 'bg-[#EEF4FB] text-[#5B6B82] dark:bg-[#12263F] dark:text-[#7C8DA6]',
  };

  const tabs = [
    { id: 'analytics', icon: BarChart2, label: lang === 'ar' ? 'التحليلات' : 'Analytics' },
    { id: 'articles', icon: PenTool, label: lang === 'ar' ? 'المقالات' : 'Articles' },
    { id: 'events', icon: Calendar, label: lang === 'ar' ? 'إدارة الفعاليات' : 'Events' },
    { id: 'projects', icon: Rocket, label: lang === 'ar' ? 'إدارة المشاريع' : 'Projects' },
    { id: 'courses', icon: BookOpen, label: lang === 'ar' ? 'هيكلة التداريب' : 'Courses' },
    { id: 'members', icon: Users, label: lang === 'ar' ? 'إدارة الأعضاء' : 'Members' },
    { id: 'activity', icon: Activity, label: lang === 'ar' ? 'سجل النشاطات' : 'Activity Log' },
    { id: 'media', icon: ImageIcon, label: lang === 'ar' ? 'مكتبة الوسائط' : 'Media Library' },
    { id: 'seo', icon: Search, label: lang === 'ar' ? 'أدوات SEO' : 'SEO Tools' },
    { id: 'queue', icon: ListChecks, label: lang === 'ar' ? 'طابور النشر' : 'Publishing Queue' },
    { id: 'profile', icon: Settings, label: lang === 'ar' ? 'الملف الشخصي' : 'Profile & Settings' },
  ];

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' } }),
  };

  const ConfirmDialogComponent = () => {
    if (!confirmDialog.isOpen) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0B1B30]/60 dark:bg-[#0B1B30]/70 backdrop-blur-sm animate-fade-in">
        <div className="bg-[#FFFFFF] dark:bg-[#12263F] rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-[#E2E8F0] dark:border-[#23405F] text-center overflow-hidden">
          <div className="w-16 h-16 bg-[#EEF4FB] dark:bg-[#0F2A4A]/30 text-[#1D6FE0] rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={32} />
          </div>
          <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2">{confirmDialog.title}</h3>
          <p className="text-sm text-[#5B6B82] dark:text-[#7C8DA6] mb-6">{confirmDialog.message}</p>
          <div className="flex gap-3">
            <button
              onClick={() => setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null })}
              className="flex-1 min-h-[44px] py-3 font-bold text-sm text-[#23405F] dark:text-[#E2E8F0] bg-[#EEF4FB] dark:bg-[#23405F] hover:bg-[#E2E8F0] dark:hover:bg-[#5B6B82] rounded-xl transition-colors"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              onClick={confirmDialog.onConfirm}
              className="flex-1 min-h-[44px] py-3 font-bold text-sm text-[#FFF8EC] bg-[#B4552D] hover:bg-[#B4552D] rounded-xl shadow-lg shadow-[#1D6FE0]/30 transition-all"
            >
              {lang === 'ar' ? 'تأكيد' : 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={`flex flex-col md:flex-row gap-5 md:gap-6 animate-fade-in-up pb-24 md:pb-10 md:min-h-screen relative w-full max-w-full overflow-x-hidden ${lang === 'ar' ? 'md:flex-row-reverse' : ''}`}
    >
      <ConfirmDialogComponent />

      {/* Mobile Header + Horizontal Scrollable Tab Strip */}
      <div className="md:hidden space-y-3 w-full min-w-0">
        <div className="flex items-center justify-between gap-3 bg-[#FFFFFF]/90 dark:bg-[#0B1B30]/90 backdrop-blur-md p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] shadow-sm overflow-hidden">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-sans font-bold tracking-tight text-[#0F2A4A] dark:text-[#FFF8EC] truncate">
              {lang === 'ar' ? 'مدير المحتوى' : 'Content Manager'}
            </h2>
            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mt-0.5 truncate">{managerName}</p>
          </div>
          <div className="w-11 h-11 shrink-0 rounded-full bg-gradient-to-tr from-[#0F2A4A] to-[#1D6FE0] flex items-center justify-center text-[#FFF8EC] font-bold shadow-md">
            {managerName?.charAt(0) || 'M'}
          </div>
        </div>

        <nav
          aria-label={lang === 'ar' ? 'أقسام إدارة المحتوى' : 'Content manager sections'}
          className="filter-scroll flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-bold transition-all whitespace-nowrap border ${
                  isActive
                    ? 'bg-[#B4552D] text-[#FFF8EC] border-[#1D6FE0] shadow-sm'
                    : 'bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#23405F] dark:text-[#A9BCD4] border-[#E2E8F0] dark:border-[#23405F] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate max-w-[140px]">{tab.label}</span>
                {tab.id === 'queue' && publishQueue.length > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                      isActive
                        ? 'bg-[#FFFFFF]/25 text-[#FFF8EC]'
                        : 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/40 dark:text-[#A9BCD4]'
                    }`}
                  >
                    {publishQueue.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:block w-full md:w-64 shrink-0 min-w-0">
        <div className="glass-card rounded-3xl p-4 sticky top-24 border border-[#E2E8F0] dark:border-[#0F2A4A]/30 shadow-xl overflow-hidden">
          <div className="mb-6 px-2">
            <h2 className="text-xl font-sans font-bold tracking-tight text-[#0F2A4A] dark:text-[#FFF8EC]">
              {lang === 'ar' ? 'مدير المحتوى' : 'Content Manager'}
            </h2>
            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mt-1 truncate">{managerName}</p>
          </div>
          <nav className="space-y-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm ${
                    activeTab === tab.id
                      ? 'bg-[#B4552D] text-[#FFF8EC] shadow-sm'
                      : 'text-[#5B6B82] dark:text-[#7C8DA6] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]'
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{tab.label}</span>
                  {tab.id === 'queue' && publishQueue.length > 0 && (
                    <span className="ms-auto bg-[#FFFFFF]/30 text-[#FFF8EC] text-[11px] font-bold px-2 py-0.5 rounded-full">
                      {publishQueue.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 w-full min-w-0 max-w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-5 md:space-y-6 w-full min-w-0"
          >

            {/* ═══════════════ ANALYTICS TAB ═══════════════ */}
            {activeTab === 'analytics' && (
              <div className="space-y-6 w-full min-w-0">
                <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}><VisitorAnalytics /></Suspense>
              </div>
            )}

            {/* ═══════════════ ARTICLES TAB ═══════════════ */}
            {activeTab === 'articles' && (
              <div className="space-y-5 md:space-y-6 w-full min-w-0">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2 min-w-0">
                    <PenTool className="text-[#1D6FE0] shrink-0" size={22} />
                    <span className="truncate">{lang === 'ar' ? 'إدارة المقالات' : 'Article Management'}</span>
                  </h3>
                  <button
                    onClick={() => {
                      setEditingArticle(null);
                      setArticleForm({ title: '', titleEn: '', author: '', status: 'Draft', content: '', category: '' });
                      setArticleImage(null);
                      setShowArticleModal(true);
                    }}
                    className="w-full sm:w-auto min-h-[44px] justify-center bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-[#1D6FE0]/20 transition-all md:hover:scale-105"
                  >
                    <Plus size={18} className="shrink-0" />
                    <span>{lang === 'ar' ? 'مقال جديد (المحرر الذكي)' : 'New Article (Smart)'}</span>
                  </button>
                </div>

                {showArticleModal ? (
                  <div className="w-full min-w-0 overflow-x-auto">
                    <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}><SmartArticleEditor
                      initialData={editingArticle || null}
                      onCancel={() => setShowArticleModal(false)}
                      onSave={(data) => {
                        handleSaveArticleFromEditor(data);
                      }}
                    /></Suspense>
                  </div>
                ) : (
                  <>
                    {/* Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                      {[
                        { label: lang === 'ar' ? 'منشور' : 'Published', value: articles.filter(a => a.status === 'Published').length, color: 'text-[#0B1B30] dark:text-[#1D6FE0]', bg: 'bg-[#FFFFFF] dark:bg-[#12263F]/20' },
                        { label: lang === 'ar' ? 'مسودة' : 'Drafts', value: articles.filter(a => a.status === 'Draft').length, color: 'text-[#0F2A4A] dark:text-[#9C7A1E]', bg: 'bg-[#FFFFFF] dark:bg-[#12263F]/20' },
                        { label: lang === 'ar' ? 'أرشيف' : 'Archived', value: articles.filter(a => a.status === 'Archived').length, color: 'text-[#5B6B82] dark:text-[#A9BCD4]', bg: 'bg-[#FFFFFF] dark:bg-[#12263F]/50' },
                      ].map((s, i) => (
                        <motion.div
                          key={i}
                          custom={i}
                          variants={cardVariants}
                          initial="hidden"
                          animate="visible"
                          className={`glass-card rounded-2xl p-4 text-center overflow-hidden ${s.bg}`}
                        >
                          <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                          <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] font-semibold mt-1">{s.label}</p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Articles List */}
                    <div className="glass-card rounded-2xl p-4 md:p-6 overflow-hidden">
                      {loadingArticles ? (
                        <div className="flex justify-center p-8"><Loader2 className="animate-spin text-[#1D6FE0]" size={32} /></div>
                      ) : articles.length === 0 ? (
                        <div className="py-10 px-4 text-center">
                          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] flex items-center justify-center">
                            <PenTool size={26} />
                          </div>
                          <h4 className="text-base font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-1">
                            {lang === 'ar' ? 'لا توجد مقالات بعد' : 'No articles yet'}
                          </h4>
                          <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mb-4">
                            {lang === 'ar' ? 'ابدأ بإنشاء أول مقال باستخدام المحرر الذكي.' : 'Start by creating your first article with the smart editor.'}
                          </p>
                          <button
                            onClick={() => {
                              setEditingArticle(null);
                              setArticleForm({ title: '', titleEn: '', author: '', status: 'Draft', content: '', category: '' });
                              setArticleImage(null);
                              setShowArticleModal(true);
                            }}
                            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B4552D] text-[#FFF8EC] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#8A3E20] transition-colors"
                          >
                            <Plus size={16} />
                            {lang === 'ar' ? 'إنشاء مقال جديد' : 'Create Article'}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {articles.map((art, i) => (
                            <motion.div
                              key={art.id}
                              custom={i}
                              variants={cardVariants}
                              initial="hidden"
                              animate="visible"
                              className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border border-[#E2E8F0] dark:border-[#23405F] rounded-xl bg-[#FFFFFF] dark:bg-[#0B1B30]/50 hover:shadow-md transition-shadow gap-3 overflow-hidden"
                            >
                              <div className="flex-1 min-w-0 w-full flex items-start sm:items-center gap-3 md:gap-4">
                                {art.imageUrl && (
                                  <img src={art.imageUrl} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover shrink-0" width={800} height={600} loading="lazy" decoding="async" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-bold text-sm md:text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">
                                    {lang === 'ar' ? (art.title || art.titleEn) : (art.titleEn || art.title)}
                                  </h4>
                                  <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-1.5">
                                    <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1"><Calendar size={12} className="shrink-0" /> {art.date}</span>
                                    <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] truncate max-w-full">{lang === 'ar' ? 'الكاتب: ' : 'By: '}{art.author}</span>
                                    {art.views > 0 && <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1"><Eye size={12} className="shrink-0" /> {art.views}</span>}
                                    {art.category && <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1"><Filter size={12} className="shrink-0" /> {art.category}</span>}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end pt-2 md:pt-0 border-t md:border-t-0 border-[#E2E8F0] dark:border-[#23405F]">
                                <span className={`px-3 py-1 text-[11px] rounded-full uppercase font-bold shrink-0 ${statusColors[art.status] || statusColors.Draft}`}>
                                  {art.status || 'Draft'}
                                </span>
                                <div className="flex items-center gap-1.5 md:border-s md:border-[#E2E8F0] md:dark:border-[#23405F] md:ps-3">
                                  <button
                                    onClick={() => handleEditArticle(art)}
                                    aria-label={lang === 'ar' ? 'تعديل المقال' : 'Edit article'}
                                    className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-xl transition-colors"
                                  >
                                    <Edit size={16} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteArticle(art.id)}
                                    aria-label={lang === 'ar' ? 'حذف المقال' : 'Delete article'}
                                    className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-xl transition-colors"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ═══════════════ EVENTS TAB ═══════════════ */}
            {activeTab === 'events' && (
              <div className="space-y-5 md:space-y-6 w-full min-w-0">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2 min-w-0">
                    <Calendar className="text-[#1D6FE0] shrink-0" size={22} />
                    <span className="truncate">{lang === 'ar' ? 'إدارة الفعاليات' : 'Events Management'}</span>
                  </h3>
                  <button
                    onClick={() => {
                      setEditingEvent(null);
                      setShowEventEditor(true);
                    }}
                    className="w-full sm:w-auto min-h-[44px] justify-center bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-[#1D6FE0]/20 transition-all md:hover:scale-105"
                  >
                    <Plus size={18} className="shrink-0" />
                    <span>{lang === 'ar' ? 'فعالية جديدة' : 'New Event'}</span>
                  </button>
                </div>

                {showEventEditor ? (
                  <div className="w-full min-w-0 overflow-x-auto">
                    <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}><SmartEventEditor
                      initialData={editingEvent || null}
                      onCancel={() => setShowEventEditor(false)}
                      onSave={handleSaveEventFromEditor}
                    /></Suspense>
                  </div>
                ) : (
                  <div className="glass-card rounded-2xl p-4 md:p-6 overflow-hidden">
                    {loadingEvents ? (
                      <div className="flex justify-center p-8"><Loader2 className="animate-spin text-[#1D6FE0]" size={32} /></div>
                    ) : events.length === 0 ? (
                      <div className="py-10 px-4 text-center">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] flex items-center justify-center">
                          <Calendar size={26} />
                        </div>
                        <h4 className="text-base font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-1">
                          {lang === 'ar' ? 'لا توجد فعاليات حالياً' : 'No events found'}
                        </h4>
                        <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mb-4">
                          {lang === 'ar' ? 'أضف فعالية جديدة ليتمكن الأعضاء من التسجيل فيها.' : 'Create a new event so members can register.'}
                        </p>
                        <button
                          onClick={() => {
                            setEditingEvent(null);
                            setShowEventEditor(true);
                          }}
                          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B4552D] text-[#FFF8EC] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#8A3E20] transition-colors"
                        >
                          <Plus size={16} />
                          {lang === 'ar' ? 'إضافة فعالية' : 'Add Event'}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {events.map((ev, i) => (
                          <motion.div
                            key={ev.id}
                            custom={i}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border border-[#E2E8F0] dark:border-[#23405F] rounded-xl bg-[#FFFFFF] dark:bg-[#0B1B30]/50 hover:shadow-md transition-shadow gap-3 overflow-hidden"
                          >
                            <div className="flex-1 min-w-0 w-full flex items-start sm:items-center gap-3 md:gap-4">
                              {ev.imageUrl && (
                                <img src={ev.imageUrl} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover shrink-0" width={800} height={600} loading="lazy" decoding="async" />
                              )}
                              <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-sm md:text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">
                                  {lang === 'ar' ? (ev.title || ev.titleEn) : (ev.titleEn || ev.title)}
                                </h4>
                                <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-1.5">
                                  <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1"><Calendar size={12} className="shrink-0" /> {ev.startDate}</span>
                                  <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1"><MapPin size={12} className="shrink-0" /> {ev.mode === 'Online' ? 'عن بُعد' : ev.location}</span>
                                  <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1"><Users size={12} className="shrink-0" /> {ev.maxCapacity} Seats</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end pt-2 md:pt-0 border-t md:border-t-0 border-[#E2E8F0] dark:border-[#23405F]">
                              <span className={`px-3 py-1 text-[11px] rounded-full uppercase font-bold shrink-0 ${ev.isRegistrationOpen ? 'bg-[#EAF2FB] text-[#0B1B30] dark:bg-[#12263F]/30 dark:text-[#1D6FE0]' : 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#9C7A1E]'}`}>
                                {ev.isRegistrationOpen ? 'Open' : 'Closed'}
                              </span>
                              <div className="flex items-center gap-1.5 md:border-s md:border-[#E2E8F0] md:dark:border-[#23405F] md:ps-3">
                                <button
                                  onClick={() => { setEditingEvent(ev); setShowEventEditor(true); }}
                                  aria-label={lang === 'ar' ? 'تعديل الفعالية' : 'Edit event'}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-xl transition-colors"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteEvent(ev.id)}
                                  aria-label={lang === 'ar' ? 'حذف الفعالية' : 'Delete event'}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-xl transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ COURSES TAB ═══════════════ */}
            {activeTab === 'courses' && (
              <div className="space-y-5 md:space-y-6 w-full min-w-0">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2 min-w-0">
                    <BookOpen className="text-[#1D6FE0] shrink-0" size={22} />
                    <span className="truncate">{lang === 'ar' ? 'هيكلة التداريب (Academy)' : 'Course Management'}</span>
                  </h3>
                  <button
                    onClick={() => {
                      setEditingCourse(null);
                      setShowCourseEditor(true);
                    }}
                    className="w-full sm:w-auto min-h-[44px] justify-center bg-gradient-to-r from-[#0F2A4A] to-[#0B1B30] text-[#FFF8EC] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-[#1D6FE0]/20 transition-all md:hover:scale-105"
                  >
                    <Plus size={18} className="shrink-0" />
                    <span>{lang === 'ar' ? 'مسار جديد' : 'New Course'}</span>
                  </button>
                </div>

                {showCourseEditor ? (
                  <div className="w-full min-w-0 overflow-x-auto">
                    <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}><SmartCourseBuilder
                      initialData={editingCourse || null}
                      onCancel={() => setShowCourseEditor(false)}
                      onSave={handleSaveCourseFromEditor}
                    /></Suspense>
                  </div>
                ) : (
                  <div className="glass-card rounded-2xl p-4 md:p-6 overflow-hidden">
                    {loadingCourses ? (
                      <div className="flex justify-center p-8"><Loader2 className="animate-spin text-[#1D6FE0]" size={32} /></div>
                    ) : courses.length === 0 ? (
                      <div className="py-10 px-4 text-center">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#12263F]/20 text-[#1D6FE0] flex items-center justify-center">
                          <BookOpen size={26} />
                        </div>
                        <h4 className="text-base font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-1">
                          {lang === 'ar' ? 'لا توجد مسارات أكاديمية' : 'No courses found'}
                        </h4>
                        <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mb-4">
                          {lang === 'ar' ? 'أنشئ مساراً تدريبياً جديداً لنشره في الأكاديمية.' : 'Create a new training course to publish in the Academy.'}
                        </p>
                        <button
                          onClick={() => {
                            setEditingCourse(null);
                            setShowCourseEditor(true);
                          }}
                          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#8F3E1E] text-[#FFF8EC] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#7E3A1E] transition-colors"
                        >
                          <Plus size={16} />
                          {lang === 'ar' ? 'إنشاء مسار جديد' : 'Create Course'}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {courses.map((course, i) => (
                          <motion.div
                            key={course.id}
                            custom={i}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border border-[#E2E8F0] dark:border-[#23405F] rounded-xl bg-[#FFFFFF] dark:bg-[#0B1B30]/50 hover:shadow-md transition-shadow gap-3 overflow-hidden"
                          >
                            <div className="flex-1 min-w-0 w-full flex items-start sm:items-center gap-3 md:gap-4">
                              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg bg-[#EEF4FB] dark:bg-[#12263F]/30 flex items-center justify-center text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0">
                                <BookOpen size={22} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-sm md:text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{course.title}</h4>
                                <div className="flex flex-wrap gap-2 mt-1.5">
                                  {course.track && <span className="text-xs font-bold text-[#5B6B82] dark:text-[#A9BCD4] bg-[#EEF4FB] dark:bg-[#12263F] px-2.5 py-0.5 rounded-md">{course.track}</span>}
                                  {course.level && <span className="text-xs font-bold text-[#5B6B82] dark:text-[#A9BCD4] bg-[#EEF4FB] dark:bg-[#12263F] px-2.5 py-0.5 rounded-md">{course.level}</span>}
                                  <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1">{course.modules?.length || 0} Modules</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end pt-2 md:pt-0 border-t md:border-t-0 border-[#E2E8F0] dark:border-[#23405F]">
                              <span className="px-3 py-1 text-[11px] rounded-full uppercase font-bold shrink-0 bg-[#EAF2FB] text-[#0B1B30] dark:bg-[#12263F]/30 dark:text-[#1D6FE0]">
                                {course.status || 'Published'}
                              </span>
                              <div className="flex items-center gap-1.5 md:border-s md:border-[#E2E8F0] md:dark:border-[#23405F] md:ps-3">
                                <button
                                  onClick={() => { setEditingCourse(course); setShowCourseEditor(true); }}
                                  aria-label={lang === 'ar' ? 'تعديل المسار' : 'Edit course'}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-xl transition-colors"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteCourse(course.id)}
                                  aria-label={lang === 'ar' ? 'حذف المسار' : 'Delete course'}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-xl transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ PROJECTS TAB ═══════════════ */}
            {activeTab === 'projects' && (
              <div className="space-y-5 md:space-y-6 w-full min-w-0">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2 min-w-0">
                    <Rocket className="text-[#1D6FE0] shrink-0" size={22} />
                    <span className="truncate">{lang === 'ar' ? 'إدارة المشاريع الهندسية' : 'Engineering Projects'}</span>
                  </h3>
                  <button
                    onClick={() => {
                      setEditingProject(null);
                      setShowProjectEditor(true);
                    }}
                    className="w-full sm:w-auto min-h-[44px] justify-center bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-[#1D6FE0]/20 transition-all md:hover:scale-105"
                  >
                    <Plus size={18} className="shrink-0" />
                    <span>{lang === 'ar' ? 'مشروع جديد' : 'New Project'}</span>
                  </button>
                </div>

                {showProjectEditor ? (
                  <div className="w-full min-w-0 overflow-x-auto">
                    <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}><SmartProjectBuilder
                      initialData={editingProject || null}
                      onCancel={() => setShowProjectEditor(false)}
                      onSave={handleSaveProjectFromEditor}
                    /></Suspense>
                  </div>
                ) : (
                  <div className="glass-card rounded-2xl p-4 md:p-6 overflow-hidden">
                    {loadingProjects ? (
                      <div className="flex justify-center p-8"><Loader2 className="animate-spin text-[#1D6FE0]" size={32} /></div>
                    ) : projects.length === 0 ? (
                      <div className="py-10 px-4 text-center">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] flex items-center justify-center">
                          <Rocket size={26} />
                        </div>
                        <h4 className="text-base font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-1">
                          {lang === 'ar' ? 'لا توجد مشاريع هندسية' : 'No projects found'}
                        </h4>
                        <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mb-4">
                          {lang === 'ar' ? 'أضف أول مشروع هندسي لعرضه في بوابة المشاريع.' : 'Add your first engineering project to showcase in the Projects Hub.'}
                        </p>
                        <button
                          onClick={() => {
                            setEditingProject(null);
                            setShowProjectEditor(true);
                          }}
                          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B4552D] text-[#FFF8EC] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#8A3E20] transition-colors"
                        >
                          <Plus size={16} />
                          {lang === 'ar' ? 'إضافة مشروع' : 'Add Project'}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {projects.map((project, i) => (
                          <motion.div
                            key={project.id}
                            custom={i}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border border-[#E2E8F0] dark:border-[#23405F] rounded-xl bg-[#FFFFFF] dark:bg-[#0B1B30]/50 hover:shadow-md transition-shadow gap-3 overflow-hidden"
                          >
                            <div className="flex-1 min-w-0 w-full flex items-start sm:items-center gap-3 md:gap-4">
                              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg bg-[#EEF4FB] dark:bg-[#0F2A4A]/30 flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] shrink-0">
                                <Rocket size={22} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-sm md:text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">
                                  {lang === 'ar' ? (project.titleAr || project.titleEn) : (project.titleEn || project.titleAr)}
                                </h4>
                                <div className="flex flex-wrap gap-2 mt-1.5">
                                  {project.category && <span className="text-xs font-bold text-[#5B6B82] dark:text-[#A9BCD4] bg-[#EEF4FB] dark:bg-[#12263F] px-2.5 py-0.5 rounded-md">{project.category}</span>}
                                  <span className="text-xs font-bold bg-[#FFFFFF] dark:bg-[#0F2A4A]/30 px-2.5 py-0.5 rounded-md text-[#1D6FE0] dark:text-[#9C7A1E]">{project.progress}%</span>
                                  <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1"><Users size={12} className="shrink-0" /> {project.teamMembers?.length || 0} Members</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end pt-2 md:pt-0 border-t md:border-t-0 border-[#E2E8F0] dark:border-[#23405F]">
                              <span className="px-3 py-1 text-[11px] rounded-full uppercase font-bold shrink-0 bg-[#EEF4FB] text-[#7E3A1E] dark:bg-[#12263F]/30 dark:text-[#9C7A1E]">
                                {project.status}
                              </span>
                              <div className="flex items-center gap-1.5 md:border-s md:border-[#E2E8F0] md:dark:border-[#23405F] md:ps-3">
                                <button
                                  onClick={() => { setEditingProject(project); setShowProjectEditor(true); }}
                                  aria-label={lang === 'ar' ? 'تعديل المشروع' : 'Edit project'}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-xl transition-colors"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteProject(project.id)}
                                  aria-label={lang === 'ar' ? 'حذف المشروع' : 'Delete project'}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-xl transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ MEMBERS TAB ═══════════════ */}
            {activeTab === 'members' && (
              <div className="space-y-6 w-full min-w-0 overflow-x-auto">
                <MembersDashboard />
              </div>
            )}

            {/* ═══════════════ ACTIVITY TAB ═══════════════ */}
            {activeTab === 'activity' && (
              <div className="space-y-6 w-full min-w-0 overflow-x-auto">
                <ActivityLog />
              </div>
            )}

            {/* ═══════════════ MEDIA LIBRARY TAB ═══════════════ */}
            {activeTab === 'media' && (
              <div className="space-y-5 md:space-y-6 w-full min-w-0">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2 min-w-0">
                    <ImageIcon className="text-[#1D6FE0] shrink-0" size={22} />
                    <span className="truncate">{lang === 'ar' ? 'مكتبة الوسائط' : 'Media Library'}</span>
                  </h3>
                  <button
                    onClick={() => { setShowMediaModal(true); setMediaForm({ title: '', category: '' }); setMediaFiles([]); }}
                    className="w-full sm:w-auto min-h-[44px] justify-center bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg transition-all md:hover:scale-105"
                  >
                    <Upload size={18} className="shrink-0" />
                    <span>{lang === 'ar' ? 'رفع ملف' : 'Upload File'}</span>
                  </button>
                </div>

                {loadingMedia ? (
                  <div className="flex justify-center p-8"><Loader2 className="animate-spin text-[#1D6FE0]" size={32} /></div>
                ) : mediaItems.length === 0 ? (
                  <div className="glass-card rounded-2xl p-10 text-center overflow-hidden">
                    <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] flex items-center justify-center">
                      <ImageIcon size={26} />
                    </div>
                    <h4 className="text-base font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-1">
                      {lang === 'ar' ? 'مكتبة الوسائط فارغة' : 'Media library is empty'}
                    </h4>
                    <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mb-4">
                      {lang === 'ar' ? 'ارفع الصور أو الفيديوهات لتظهر في المعرض.' : 'Upload images or videos to display them in the gallery.'}
                    </p>
                    <button
                      onClick={() => { setShowMediaModal(true); setMediaForm({ title: '', category: '' }); setMediaFiles([]); }}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B4552D] text-[#FFF8EC] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#8A3E20] transition-colors"
                    >
                      <Upload size={16} />
                      {lang === 'ar' ? 'رفع أول ملف' : 'Upload First File'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {mediaItems.map((item, i) => (
                      <motion.div
                        key={item.id}
                        custom={i}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        className="glass-card rounded-2xl overflow-hidden border border-[#E2E8F0]/50 dark:border-[#23405F] group relative hover:shadow-lg transition-all"
                      >
                        <div className="aspect-video md:aspect-auto md:h-32 relative bg-[#EEF4FB] dark:bg-[#12263F] overflow-hidden">
                          {item.type === 'image' && item.url ? (
                            <img src={item.url} alt={item.title} className="w-full h-full object-cover" width={800} height={600} loading="lazy" decoding="async" />
                          ) : item.type === 'video' && item.url ? (
                            <video src={item.url} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#FFFFFF] dark:bg-[#0F2A4A]/20">
                              <ImageIcon size={32} className="text-[#A9BCD4]" />
                            </div>
                          )}
                          <div className="hidden md:flex absolute inset-0 bg-[#0B1B30]/0 group-hover:bg-[#0B1B30]/40 transition-all items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={lang === 'ar' ? 'معاينة الملف' : 'Preview media'}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#FFFFFF]/20 rounded-full hover:bg-[#FFFFFF]/40 text-[#FFF8EC] backdrop-blur-sm transition-all"
                            >
                              <Eye size={20} />
                            </a>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteMedia(item.id); }}
                              aria-label={lang === 'ar' ? 'حذف الملف' : 'Delete media'}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#B4552D]/80 rounded-full hover:bg-[#B4552D] text-[#FFF8EC] backdrop-blur-sm transition-all"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                          {item.type === 'video' && (
                            <span className="absolute top-2 end-2 bg-[#0B1B30]/60 text-[#FFF8EC] text-[11px] px-2.5 py-0.5 rounded-full font-bold">VIDEO</span>
                          )}
                        </div>
                        <div className="p-3">
                          <p className="text-xs font-bold text-[#0F2A4A] dark:text-[#FFF8EC] truncate">{item.title}</p>
                          <div className="flex justify-between items-center gap-2 mt-1">
                            <span className="text-[11px] text-[#5B6B82] dark:text-[#7C8DA6]">{item.size}</span>
                            <span className="text-[11px] text-[#5B6B82] dark:text-[#7C8DA6]">{item.date}</span>
                          </div>
                          <div className="flex md:hidden items-center gap-2 mt-3 pt-2.5 border-t border-[#E2E8F0] dark:border-[#23405F]">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 min-h-[44px] rounded-xl bg-[#EEF4FB] dark:bg-[#12263F] text-[#0F2A4A] dark:text-[#FFF8EC] text-xs font-bold flex items-center justify-center gap-1.5"
                            >
                              <Eye size={16} />
                              <span>{lang === 'ar' ? 'عرض' : 'View'}</span>
                            </a>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteMedia(item.id); }}
                              aria-label={lang === 'ar' ? 'حذف الملف' : 'Delete media'}
                              className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] dark:text-[#9C7A1E] flex items-center justify-center"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Media Upload Modal */}
                <AnimatePresence>
                  {showMediaModal && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-[100] bg-[#0B1B30]/60 dark:bg-[#0B1B30]/70 backdrop-blur-sm flex items-center justify-center p-4"
                      onClick={() => setShowMediaModal(false)}
                    >
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={e => e.stopPropagation()}
                        className="bg-[#FFFFFF] dark:bg-[#0B1B30] rounded-2xl p-5 md:p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto border border-[#E2E8F0] dark:border-[#23405F] shadow-2xl"
                      >
                        <div className="flex justify-between items-center gap-3 mb-5">
                          <h3 className="text-lg md:text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">
                            {lang === 'ar' ? 'رفع وسائط جديدة' : 'Upload New Media'}
                          </h3>
                          <button
                            onClick={() => setShowMediaModal(false)}
                            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5B6B82] dark:text-[#7C8DA6] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] rounded-xl transition-colors"
                          >
                            <X size={20} />
                          </button>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-bold text-[#5B6B82] dark:text-[#A9BCD4] mb-2 block">{lang === 'ar' ? 'العنوان (اختياري)' : 'Title (Optional)'}</label>
                            <input
                              type="text"
                              value={mediaForm.title}
                              onChange={e => setMediaForm(p => ({ ...p, title: e.target.value }))}
                              className="w-full min-h-[44px] p-3 text-base sm:text-sm rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] focus:ring-2 focus:ring-[#1D6FE0] outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-bold text-[#5B6B82] dark:text-[#A9BCD4] mb-2 block">{lang === 'ar' ? 'التصنيف' : 'Category'}</label>
                            <input
                              type="text"
                              value={mediaForm.category}
                              onChange={e => setMediaForm(p => ({ ...p, category: e.target.value }))}
                              className="w-full min-h-[44px] p-3 text-base sm:text-sm rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] focus:ring-2 focus:ring-[#1D6FE0] outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-bold text-[#5B6B82] dark:text-[#A9BCD4] mb-2 block">{lang === 'ar' ? 'الملفات' : 'Files'}</label>
                            <input
                              type="file"
                              multiple
                              accept="image/*,video/*"
                              onChange={e => setMediaFiles(Array.from(e.target.files))}
                              className="w-full p-2.5 text-sm rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] focus:ring-2 focus:ring-[#1D6FE0] outline-none file:me-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#FFFFFF] file:text-[#8A3E20] hover:file:bg-[#EEF4FB] dark:file:bg-[#0F2A4A]/30 dark:file:text-[#9C7A1E]"
                            />
                            {mediaFiles.length > 0 && (
                              <p className="text-xs text-[#1D6FE0] dark:text-[#9C7A1E] mt-2 font-bold">
                                {mediaFiles.length} {lang === 'ar' ? 'ملفات محددة' : 'files selected'}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={handleUploadMedia}
                            disabled={mediaFiles.length === 0 || isUploadingMedia}
                            className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                          >
                            {isUploadingMedia ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                            {isUploadingMedia ? (lang === 'ar' ? 'جاري الرفع...' : 'Uploading...') : (lang === 'ar' ? 'رفع الملفات' : 'Upload Files')}
                          </button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* ═══════════════ SEO TOOLS TAB ═══════════════ */}
            {activeTab === 'seo' && (
              <div className="space-y-5 md:space-y-6 w-full min-w-0">
                <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2">
                  <Search className="text-[#0F2A4A] shrink-0" size={22} />
                  <span>{lang === 'ar' ? 'أدوات تحسين محركات البحث' : 'SEO Tools Dashboard'}</span>
                </h3>

                {/* SEO Status Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {[
                    { label: lang === 'ar' ? 'الصفحات المفهرسة' : 'Indexed Pages', value: seoData.indexedPages, icon: Globe, color: 'text-[#1D6FE0]', bg: 'bg-[#FFFFFF] dark:bg-[#0F2A4A]/20' },
                    { label: lang === 'ar' ? 'آخر زحف' : 'Last Crawl', value: seoData.lastCrawl, icon: Calendar, color: 'text-[#0F2A4A]', bg: 'bg-[#FFFFFF] dark:bg-[#12263F]/20' },
                    { label: lang === 'ar' ? 'حالة خريطة الموقع' : 'Sitemap', value: lang === 'ar' ? 'سليمة' : 'Healthy', icon: CheckCircle, color: 'text-[#0F2A4A]', bg: 'bg-[#FFFFFF] dark:bg-[#12263F]/20' },
                    { label: lang === 'ar' ? 'أخطاء' : 'Errors', value: seoData.errors, icon: AlertTriangle, color: 'text-[#1D6FE0]', bg: 'bg-[#FFFFFF] dark:bg-[#0F2A4A]/20' },
                  ].map((stat, i) => (
                    <motion.div
                      key={i}
                      custom={i}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      className={`glass-card rounded-2xl p-4 overflow-hidden ${stat.bg}`}
                    >
                      <stat.icon className={`mb-2 ${stat.color}`} size={22} />
                      <p className="text-lg font-bold text-[#0F2A4A] dark:text-[#FFF8EC] truncate">{stat.value}</p>
                      <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] font-semibold">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Page Title Checker */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="glass-card rounded-2xl p-4 md:p-6 overflow-hidden"
                >
                  <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2">
                    <FileText size={18} className="text-[#1D6FE0] shrink-0" />
                    <span>{lang === 'ar' ? 'فحص عنوان الصفحة' : 'Page Title Checker'}</span>
                  </h4>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={seoData.pageTitle}
                      onChange={e => setSeoData(p => ({ ...p, pageTitle: e.target.value }))}
                      className="w-full min-h-[44px] p-3 text-base sm:text-sm rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] focus:ring-2 focus:ring-[#1D6FE0] outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-1 min-w-[160px] max-w-xs">
                        <div className="flex-1 bg-[#E2E8F0] dark:bg-[#23405F] rounded-full h-2.5 overflow-hidden">
                          <div className="h-2.5 rounded-full bg-gradient-to-r from-[#0F2A4A] to-[#C99B2F]" style={{ width: `${seoData.titleScore}%` }} />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-[#0B1B30] dark:text-[#1D6FE0] shrink-0">{seoData.titleScore}/100</span>
                      </div>
                      <span className={`text-xs font-bold shrink-0 ${seoData.pageTitle.length <= 60 ? 'text-[#0B1B30] dark:text-[#1D6FE0]' : 'text-[#0F2A4A] dark:text-[#9C7A1E]'}`}>
                        {seoData.pageTitle.length}/60 {lang === 'ar' ? 'حرف' : 'chars'}
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Meta Description Editor */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass-card rounded-2xl p-4 md:p-6 overflow-hidden"
                >
                  <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2">
                    <Edit size={18} className="text-[#1D6FE0] shrink-0" />
                    <span>{lang === 'ar' ? 'محرر الوصف التعريفي' : 'Meta Description Editor'}</span>
                  </h4>
                  <div className="space-y-3">
                    <textarea
                      rows={3}
                      value={seoData.metaDescription}
                      onChange={e => setSeoData(p => ({ ...p, metaDescription: e.target.value }))}
                      className="w-full p-3 text-base sm:text-sm rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] focus:ring-2 focus:ring-[#1D6FE0] outline-none resize-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-1 min-w-[160px] max-w-xs">
                        <div className="flex-1 bg-[#E2E8F0] dark:bg-[#23405F] rounded-full h-2.5 overflow-hidden">
                          <div className="h-2.5 rounded-full bg-gradient-to-r from-[#0F2A4A] to-[#C99B2F]" style={{ width: `${seoData.descriptionScore}%` }} />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-[#1D6FE0] dark:text-[#9C7A1E] shrink-0">{seoData.descriptionScore}/100</span>
                      </div>
                      <span className={`text-xs font-bold shrink-0 ${seoData.metaDescription.length <= 160 ? 'text-[#0B1B30] dark:text-[#1D6FE0]' : 'text-[#1D6FE0] dark:text-[#9C7A1E]'}`}>
                        {seoData.metaDescription.length}/160 {lang === 'ar' ? 'حرف' : 'chars'}
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Sitemap Status */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="glass-card rounded-2xl p-4 md:p-6 overflow-hidden"
                >
                  <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2">
                    <Link2 size={18} className="text-[#0F2A4A] shrink-0" />
                    <span>{lang === 'ar' ? 'حالة خريطة الموقع' : 'Sitemap Status'}</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                    <div className="p-4 bg-[#FFFFFF] dark:bg-[#12263F]/20 rounded-xl border border-[#C9D9EE]/50 dark:border-[#23405F]/30 flex items-center gap-3 overflow-hidden">
                      <CheckCircle className="text-[#0F2A4A] shrink-0" size={24} />
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#0F2A4A] dark:text-[#FFF8EC] truncate">sitemap.xml</p>
                        <p className="text-xs text-[#0B1B30] dark:text-[#1D6FE0]">{lang === 'ar' ? 'سليمة ومحدثة' : 'Valid & Up-to-date'}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-[#FFFFFF] dark:bg-[#12263F]/20 rounded-xl border border-[#C9D9EE]/50 dark:border-[#23405F]/30 flex items-center gap-3 overflow-hidden">
                      <CheckCircle className="text-[#0F2A4A] shrink-0" size={24} />
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#0F2A4A] dark:text-[#FFF8EC] truncate">robots.txt</p>
                        <p className="text-xs text-[#0B1B30] dark:text-[#1D6FE0]">{lang === 'ar' ? 'مُعدّ بشكل صحيح' : 'Properly Configured'}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-[#FFFFFF] dark:bg-[#12263F]/20 rounded-xl border border-[#EAD9A8]/50 dark:border-[#23405F]/30 flex items-center gap-3 overflow-hidden">
                      <AlertTriangle className="text-[#1D6FE0] shrink-0" size={24} />
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#0F2A4A] dark:text-[#FFF8EC] truncate">canonical URLs</p>
                        <p className="text-xs text-[#7E3A1E] dark:text-[#9C7A1E]">{lang === 'ar' ? 'خطأان يحتاجان إصلاح' : '2 issues need fixing'}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* ═══════════════ PUBLISHING QUEUE TAB ═══════════════ */}
            {activeTab === 'queue' && (
              <div className="space-y-5 md:space-y-6 w-full min-w-0">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2 min-w-0">
                    <ListChecks className="text-[#1D6FE0] shrink-0" size={22} />
                    <span className="truncate">{lang === 'ar' ? 'طابور النشر' : 'Publishing Queue'}</span>
                  </h3>
                  <span className="self-start sm:self-auto px-4 py-1.5 bg-[#EEF4FB] dark:bg-[#12263F]/30 text-[#7E3A1E] dark:text-[#E3C26A] rounded-full text-xs sm:text-sm font-bold">
                    {publishQueue.length} {lang === 'ar' ? 'بانتظار المراجعة' : 'Pending Review'}
                  </span>
                </div>

                {publishQueue.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="glass-card rounded-2xl p-8 md:p-12 text-center overflow-hidden"
                  >
                    <CheckCircle className="mx-auto text-[#0F2A4A] mb-4" size={44} />
                    <h4 className="text-lg md:text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2">
                      {lang === 'ar' ? 'كل شيء محدث!' : 'All Caught Up!'}
                    </h4>
                    <p className="text-sm text-[#5B6B82] dark:text-[#7C8DA6]">
                      {lang === 'ar' ? 'لا توجد عناصر بانتظار المراجعة.' : 'No items pending review.'}
                    </p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {publishQueue.map((item, i) => (
                      <motion.div
                        key={item.id}
                        custom={i}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        className="glass-card rounded-2xl p-4 md:p-5 border border-[#E2E8F0]/50 dark:border-[#23405F] overflow-hidden"
                      >
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="flex-1 min-w-0 w-full">
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span className={`px-2.5 py-0.5 text-[11px] rounded-full uppercase font-bold ${
                                item.type === 'article' ? 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#9C7A1E]'
                                : item.type === 'press' ? 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#9C7A1E]'
                                : 'bg-[#EAF2FB] text-[#0B1B30] dark:bg-[#12263F]/30 dark:text-[#1D6FE0]'
                              }`}>{item.type}</span>
                              <span className={`px-2.5 py-0.5 text-[11px] rounded-full uppercase font-bold ${
                                item.priority === 'high' ? 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#9C7A1E]'
                                : item.priority === 'medium' ? 'bg-[#EEF4FB] text-[#7E3A1E] dark:bg-[#12263F]/30 dark:text-[#9C7A1E]'
                                : 'bg-[#EEF4FB] text-[#5B6B82] dark:bg-[#23405F] dark:text-[#7C8DA6]'
                              }`}>{item.priority}</span>
                            </div>
                            <h4 className="font-bold text-sm md:text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">
                              {lang === 'ar' ? item.titleAr : item.title}
                            </h4>
                            <div className="flex flex-wrap gap-3 mt-1.5">
                              <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6]">{lang === 'ar' ? 'بواسطة: ' : 'By: '}{item.author}</span>
                              <span className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] flex items-center gap-1"><Clock size={12} className="shrink-0" /> {item.submittedDate}</span>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                            <button
                              onClick={() => handleApproveQueue(item.id)}
                              className="w-full sm:w-auto min-h-[44px] justify-center bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:shadow-lg transition-all md:hover:scale-105"
                            >
                              <CheckCircle size={16} /> {lang === 'ar' ? 'موافقة' : 'Approve'}
                            </button>
                            <button
                              onClick={() => handleRejectQueue(item.id)}
                              className="w-full sm:w-auto min-h-[44px] justify-center bg-[#EEF4FB] dark:bg-[#12263F] text-[#1D6FE0] dark:text-[#9C7A1E] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 transition-colors"
                            >
                              <XCircle size={16} /> {lang === 'ar' ? 'رفض' : 'Reject'}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ PROFILE TAB ═══════════════ */}
            {activeTab === 'profile' && (
              <div className="w-full min-w-0">
                <UserProfileSettings currentUser={{
                  name: managerName,
                  role: 'content_manager',
                  email: managerEmail,
                  badges: currentUser?.badges || ['writer', 'designer'],
                  membershipId: currentUser?.membershipId || 'GITM-2026-MEDIA'
                }} />
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
