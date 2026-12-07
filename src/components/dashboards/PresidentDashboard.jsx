import React, {useState, useEffect, lazy, Suspense} from 'react';
import { autoFetchNewsAndEvents } from '../../services/autoFetchService';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot, doc, updateDoc, setDoc, addDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import UserProfileSettings from './UserProfileSettings';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  Users, BookOpen, Newspaper, Activity, Shield,
  Edit, Trash2, Bot, TrendingUp, AlertTriangle, Plus,
  CheckCircle, XCircle, LayoutDashboard, Settings, BrainCircuit,
  GraduationCap, Calendar, Eye, Image, X, Save, Target, MapPin,
  Link, Handshake, Info, Rocket
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '../../utils/toast';
const VisitorAnalytics = lazy(() => import('./VisitorAnalytics'));
import { localizedText } from '../../utils/localizedText';

export default function PresidentDashboard() {
  const navigate = useNavigate();
  const { lang, eventRegistrations, setEventRegistrations } = useLanguage();
  const { currentUser: user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // --- Firebase User Data State ---
  const [firebaseUsers, setFirebaseUsers] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setFirebaseUsers(usersData);
    });
    return () => unsubscribe();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    confirmAction(
      lang === 'ar' ? 'تأكيد تغيير الصلاحية' : 'Confirm Role Change',
      lang === 'ar' ? `هل أنت متأكد من تغيير صلاحية هذا المستخدم إلى ${newRole}؟` : `Change this user role to ${newRole}?`,
      async () => {
        try {
          const userRef = doc(db, 'users', userId);
          const updates = { role: newRole };

          if (newRole === 'member') {
            const targetUser = firebaseUsers.find(u => u.id === userId);
            if (!targetUser?.membershipId) {
              updates.membershipId = `GITM-MBR-${Math.floor(Math.random() * 10000)}`;
            }
          }

          await updateDoc(userRef, updates);
          toast.success(lang === 'ar' ? 'تم تغيير الصلاحية بنجاح' : 'Role updated successfully');
        } catch (err) {
          console.error("Error updating role", err);
          toast.error(lang === 'ar' ? "فشل في تحديث الصلاحية" : "Failed to update role");
        }
        setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    );
  };

  const [news, setNews] = useState([]);
  const [courses, setCourses] = useState([]);
  const [events, setEvents] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [projects, setProjects] = useState([]);
  const [partners, setPartners] = useState([]);
  const [aboutData, setAboutData] = useState({ vision_ar: '', mission_ar: '', history_ar: '' });
  const [allUsers, setAllUsers] = useState([]);

  useEffect(() => {
    const unsubNews = onSnapshot(collection(db, 'news'), snap => setNews(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubCourses = onSnapshot(collection(db, 'courses'), snap => setCourses(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubEvents = onSnapshot(collection(db, 'events'), snap => setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubGallery = onSnapshot(collection(db, 'gallery'), snap => setGallery(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubProjects = onSnapshot(collection(db, 'projects'), snap => setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubPartners = onSnapshot(collection(db, 'partners'), snap => setPartners(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubAbout = onSnapshot(doc(db, 'settings', 'about'), docSnap => {
      if (docSnap.exists()) setAboutData(docSnap.data());
    });
    const unsubUsers = onSnapshot(collection(db, 'users'), snap => {
      const usersData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const roleOrder = { president: 1, supervisor: 2, teacher: 3, partner: 4, university: 5, content_manager: 6, member: 7, student: 8, suspended: 9 };
      usersData.sort((a, b) => {
        const orderA = roleOrder[a.role] || 10;
        const orderB = roleOrder[b.role] || 10;
        if (orderA !== orderB) return orderA - orderB;
        return (a.nameLatin || a.name || '').localeCompare(b.nameLatin || b.name || '');
      });
      setAllUsers(usersData);
    });
    return () => { unsubNews(); unsubCourses(); unsubEvents(); unsubGallery(); unsubProjects(); unsubPartners(); unsubAbout(); unsubUsers(); };
  }, []);

  useEffect(() => {
    const runAutoFetch = async () => {
      const lastFetchTimestamp = parseInt(localStorage.getItem('last_gitm_auto_fetch_ts') || '0', 10);
      const now = Date.now();
      const FIFTEEN_MINUTES = 15 * 60 * 1000;

      if (now - lastFetchTimestamp > FIFTEEN_MINUTES) {
        console.log('Running 15-min auto-fetch for news and events...');
        const res = await autoFetchNewsAndEvents();
        if (res && res.success && (res.addedNews > 0 || res.addedEvents > 0)) {
          toast.success(lang === 'ar' ? `تم جلب ${res.addedNews} خبر و ${res.addedEvents} فعالية تلقائياً` : `Auto-fetched ${res.addedNews} News & ${res.addedEvents} Events`);
          localStorage.setItem('last_gitm_auto_fetch_ts', now.toString());
        } else if (res && res.success) {
          localStorage.setItem('last_gitm_auto_fetch_ts', now.toString());
        }
      }
    };
    runAutoFetch();
    const interval = setInterval(runAutoFetch, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, [lang]);

  const [aiSettings, setAiSettings] = useState({
    moderation: { model: 'meta-llama/llama-3.3-70b-instruct', actions: 1450, active: true },
    predictive: { model: 'google/gemma-2-9b-it', threshold: 85, active: true }
  });

  // --- Modal States ---
  const [modalState, setModalState] = useState({ isOpen: false, type: '', data: null });
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  const openModal = (type, data = null) => setModalState({ isOpen: true, type, data });
  const closeModal = () => setModalState({ isOpen: false, type: '', data: null });

  const confirmAction = (title, message, onConfirm) => {
    setConfirmDialog({ isOpen: true, title, message, onConfirm });
  };

  // --- CRUD Handlers ---
  const handleSaveAbout = async () => {
    try {
      await setDoc(doc(db, 'settings', 'about'), aboutData, { merge: true });
      toast.success(lang === 'ar' ? 'تم حفظ صفحة من نحن بنجاح' : 'About page saved successfully');
    } catch (err) {
      console.error(err);
      toast.error(lang === 'ar' ? 'خطأ في الحفظ' : 'Error saving');
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      const isLeadership = ['president', 'teacher', 'supervisor', 'content_manager', 'member'].includes(newRole);
      await updateDoc(doc(db, 'users', userId), {
        role: newRole,
        isTeamMember: isLeadership
      });
      toast.success(lang === 'ar' ? 'تم تحديث الصلاحية والربط بالصفحة الرئيسية بنجاح' : 'Role and visibility updated successfully');
    } catch (err) {
      console.error(err);
      toast.error(lang === 'ar' ? 'خطأ في التحديث' : 'Error updating role');
    }
  };

  const toggleTeamMember = async (userId, currentStatus) => {
    try {
      await updateDoc(doc(db, 'users', userId), { isTeamMember: !currentStatus });
      toast.success(lang === 'ar' ? 'تم تحديث حالة الظهور في الفريق' : 'Team visibility updated');
    } catch (err) {
      console.error(err);
      toast.error(lang === 'ar' ? 'خطأ في التحديث' : 'Error updating team visibility');
    }
  };

  const handleSave = async (formData) => {
    const isEdit = !!modalState.data;
    const colName = modalState.type === 'event' ? 'events' :
      modalState.type === 'course' ? 'courses' :
        modalState.type === 'news' ? 'news' :
          modalState.type === 'partner' ? 'partners' :
            modalState.type === 'gallery' ? 'gallery' : null;

    if (!colName) return closeModal();

    try {
      if (isEdit) {
        await updateDoc(doc(db, colName, modalState.data.id), { ...formData, updatedAt: serverTimestamp() });
      } else {
        const extraData = modalState.type === 'event' ? { attendees: 0, status: 'Planning' } :
          modalState.type === 'course' ? { enrolled: 0, status: 'Upcoming' } :
            modalState.type === 'news' ? { date: new Date().toISOString().split('T')[0], status: 'Draft' } :
              modalState.type === 'partner' ? { status: 'Active' } :
                modalState.type === 'gallery' ? { type: 'image' } : {};
        await addDoc(collection(db, colName), { ...formData, ...extraData, createdAt: serverTimestamp() });
      }
      toast.success(lang === 'ar' ? 'تم الحفظ بنجاح' : 'Saved successfully');
    } catch (error) {
      console.error("Save error:", error);
      toast.error(lang === 'ar' ? 'حدث خطأ' : 'An error occurred');
    }
    closeModal();
  };

  const handleDelete = (type, id) => {
    confirmAction(
      lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Deletion',
      lang === 'ar' ? 'هل أنت متأكد من الحذف؟ لا يمكن التراجع عن هذا الإجراء.' : 'Are you sure you want to delete this? This action cannot be undone.',
      async () => {
        if (type === 'member') {
          handleRoleChange(id, 'suspended');
          setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
          return;
        }
        const colName = type === 'event' ? 'events' :
          type === 'course' ? 'courses' :
            type === 'news' ? 'news' :
              type === 'project' ? 'projects' :
                type === 'partner' ? 'partners' :
                  type === 'gallery' ? 'gallery' : null;
        if (colName) {
          try {
            await deleteDoc(doc(db, colName, id));
            toast.success(lang === 'ar' ? 'تم الحذف بنجاح' : 'Deleted successfully');
          } catch (error) {
            console.error("Delete error:", error);
            toast.error(lang === 'ar' ? 'حدث خطأ أثناء الحذف' : 'An error occurred during deletion');
          }
        }
        setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
      }
    );
  };

  const handleUpdateRegStatus = (id, newStatus) => {
    setEventRegistrations(prev => prev.map(reg => reg.id === id ? { ...reg, status: newStatus } : reg));
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <motion.div whileHover={{ y: -3 }} className="glass-card p-5 md:p-6 rounded-2xl relative overflow-hidden group border border-[#E2E8F0]/70 dark:border-[#23405F]">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 bg-${color}-500 group-hover:scale-150 transition-transform duration-500`} />
      <div className="flex justify-between items-start gap-3 relative z-10">
        <div className="min-w-0">
          <p className="text-[#5B6B82] dark:text-[#A9BCD4] text-xs sm:text-sm font-medium mb-1">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{value}</h3>
          {trend && (
            <p className={`text-xs sm:text-sm mt-2 font-medium ${trend.startsWith('+') ? 'text-[#0B1B30] dark:text-[#1D6FE0]' : 'text-[#8F3E1E] dark:text-[#9C7A1E]'}`}>
              {trend} this month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl shrink-0 bg-${color}-100 dark:bg-${color}-900/30 text-${color}-600 dark:text-${color}-400`}>
          <Icon size={22} />
        </div>
      </div>
    </motion.div>
  );

  const tabs = [
    { id: 'overview', icon: LayoutDashboard, label: lang === 'ar' ? 'نظرة عامة' : 'Overview' },
    { id: 'vision', icon: Target, label: lang === 'ar' ? 'الرؤية الاستراتيجية' : 'Strategic Vision' },
    { id: 'about_cms', icon: Info, label: lang === 'ar' ? 'إدارة صفحة من نحن' : 'About Us CMS' },
    { id: 'members', icon: Shield, label: lang === 'ar' ? 'إدارة التوظيف والصلاحيات' : 'Roles & Hiring' },
    { id: 'partners', icon: Handshake, label: lang === 'ar' ? 'الشركات والجمعيات' : 'Partners & NGOs' },
    { id: 'academy', icon: GraduationCap, label: lang === 'ar' ? 'الأكاديمية والتداريب' : 'Academy & Training' },
    { id: 'projects', icon: Rocket, label: lang === 'ar' ? 'إدارة المشاريع' : 'Projects Management' },
    { id: 'events', icon: Calendar, label: lang === 'ar' ? 'إدارة الفعاليات' : 'Events Management' },
    { id: 'news', icon: Newspaper, label: lang === 'ar' ? 'إدارة الأخبار' : 'News & Media' },
    { id: 'gallery', icon: Image, label: lang === 'ar' ? 'المعرض والصور' : 'Gallery & Media' },
    { id: 'ai', icon: BrainCircuit, label: lang === 'ar' ? 'إدارة الذكاء الاصطناعي' : 'AI Management' },
    { id: 'profile', icon: Settings, label: lang === 'ar' ? 'الملف الشخصي والإعدادات' : 'Profile & Settings' }
  ];

  // --- Modal Component ---
  const CrudModal = () => {
    if (!modalState.isOpen) return null;
    const isEdit = !!modalState.data;
    const [formData, setFormData] = useState(modalState.data || {});

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const inputClass = "w-full min-h-[48px] p-3 mb-3 rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0B1B30] dark:text-[#FFF8EC] text-base sm:text-sm";
    const labelClass = "text-xs sm:text-sm font-bold text-[#23405F] dark:text-[#A9BCD4] mb-1 block";

    const renderFields = () => {
      switch (modalState.type) {
        case 'event':
          return (
            <>
              <label className={labelClass}>{lang === 'ar' ? "عنوان الحدث (عربي)" : "Event Title (Arabic)"}</label>
              <input name="title_ar" value={formData.title_ar || formData.title || ''} onChange={handleChange} placeholder={lang === 'ar' ? "عنوان الحدث" : "Event Title"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "عنوان الحدث (إنجليزي)" : "Event Title (English)"}</label>
              <input name="title_en" value={formData.title_en || ''} onChange={handleChange} placeholder="Event Title" className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "التاريخ" : "Date"}</label>
              <input type="date" name="date" value={formData.date || ''} onChange={handleChange} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "المكان" : "Location"}</label>
              <input name="location" value={formData.location || ''} onChange={handleChange} placeholder={lang === 'ar' ? "المكان" : "Location"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "وصف الحدث" : "Description"}</label>
              <textarea name="description_ar" value={formData.description_ar || ''} onChange={handleChange} rows={3} placeholder={lang === 'ar' ? "الوصف بالعربية" : "Arabic Description"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "نوع الحدث" : "Event Type"}</label>
              <select name="type" value={formData.type || 'workshop'} onChange={handleChange} className={inputClass}>
                <option value="workshop">{lang === 'ar' ? "ورشة عمل" : "Workshop"}</option>
                <option value="conference">{lang === 'ar' ? "مؤتمر" : "Conference"}</option>
                <option value="hackathon">{lang === 'ar' ? "هاكاثون" : "Hackathon"}</option>
                <option value="meetup">{lang === 'ar' ? "لقاء" : "Meetup"}</option>
              </select>
              {isEdit && (
                <>
                  <label className={labelClass}>{lang === 'ar' ? "الحالة" : "Status"}</label>
                  <select name="status" value={formData.status || ''} onChange={handleChange} className={inputClass}>
                    <option value="Planning">Planning</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                  </select>
                </>
              )}
            </>
          );
        case 'partner':
          return (
            <>
              <label className={labelClass}>{lang === 'ar' ? "اسم الشريك / الجمعية" : "Partner / NGO Name"}</label>
              <input name="name" value={formData.name || ''} onChange={handleChange} placeholder={lang === 'ar' ? "الاسم" : "Name"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "نوع الشراكة" : "Partnership Type"}</label>
              <select name="type" value={formData.type || 'corporate'} onChange={handleChange} className={inputClass}>
                <option value="corporate">{lang === 'ar' ? "شريك مؤسسي" : "Corporate Partner"}</option>
                <option value="academic">{lang === 'ar' ? "شريك أكاديمي" : "Academic Partner"}</option>
                <option value="ngo">{lang === 'ar' ? "جمعية" : "NGO"}</option>
              </select>
              {isEdit && (
                <>
                  <label className={labelClass}>{lang === 'ar' ? "الحالة" : "Status"}</label>
                  <select name="status" value={formData.status || ''} onChange={handleChange} className={inputClass}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </>
              )}
            </>
          );
        case 'course':
          return (
            <>
              <label className={labelClass}>{lang === 'ar' ? "اسم الدورة (عربي)" : "Course Title (Arabic)"}</label>
              <input name="title_ar" value={formData.title_ar || formData.title || ''} onChange={handleChange} placeholder={lang === 'ar' ? "اسم الدورة" : "Course Title"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "اسم الدورة (إنجليزي)" : "Course Title (English)"}</label>
              <input name="title_en" value={formData.title_en || ''} onChange={handleChange} placeholder="Course Title" className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "المدرب" : "Instructor"}</label>
              <input name="instructor" value={formData.instructor || ''} onChange={handleChange} placeholder={lang === 'ar' ? "المدرب" : "Instructor"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "وصف الدورة" : "Description"}</label>
              <textarea name="description_ar" value={formData.description_ar || ''} onChange={handleChange} rows={3} placeholder={lang === 'ar' ? "الوصف" : "Description"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "الوضع" : "Mode"}</label>
              <select name="mode" value={formData.mode || 'remote'} onChange={handleChange} className={inputClass}>
                <option value="remote">{lang === 'ar' ? "عن بعد" : "Remote"}</option>
                <option value="in-person">{lang === 'ar' ? "حضوري" : "In-Person"}</option>
              </select>
              {isEdit && (
                <>
                  <label className={labelClass}>{lang === 'ar' ? "الحالة" : "Status"}</label>
                  <select name="status" value={formData.status || ''} onChange={handleChange} className={inputClass}>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Active">Active</option>
                    <option value="Archived">Archived</option>
                  </select>
                </>
              )}
            </>
          );
        case 'news':
          return (
            <>
              <label className={labelClass}>{lang === 'ar' ? "عنوان المقال (عربي)" : "Article Title (Arabic)"}</label>
              <input name="title_ar" value={formData.title_ar || formData.title || ''} onChange={handleChange} placeholder={lang === 'ar' ? "عنوان المقال" : "Article Title"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "عنوان المقال (إنجليزي)" : "Article Title (English)"}</label>
              <input name="title_en" value={formData.title_en || ''} onChange={handleChange} placeholder="Article Title" className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "المحتوى (عربي)" : "Content (Arabic)"}</label>
              <textarea name="content_ar" value={formData.content_ar || ''} onChange={handleChange} rows={4} placeholder={lang === 'ar' ? "محتوى المقال" : "Article Content"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "صورة المقال (رابط)" : "Image URL"}</label>
              <input name="imageUrl" value={formData.imageUrl || ''} onChange={handleChange} placeholder="https://..." className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "القسم" : "Category"}</label>
              <select name="category" value={formData.category || 'Technology'} onChange={handleChange} className={inputClass}>
                <option value="Technology">Technology</option>
                <option value="Events">Events</option>
                <option value="Academy">Academy</option>
                <option value="Partners">Partners</option>
              </select>
              {isEdit && (
                <>
                  <label className={labelClass}>{lang === 'ar' ? "الحالة" : "Status"}</label>
                  <select name="status" value={formData.status || ''} onChange={handleChange} className={inputClass}>
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </>
              )}
            </>
          );
        case 'gallery':
          return (
            <>
              <label className={labelClass}>{lang === 'ar' ? "اسم الصورة/الملف" : "File Name"}</label>
              <input name="name" value={formData.name || ''} onChange={handleChange} placeholder={lang === 'ar' ? "اسم الصورة/الملف" : "File Name"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "الصورة" : "Image"}</label>
              <input type="file" className={inputClass} />
            </>
          );
        case 'ai':
          return (
            <>
              <label className={labelClass}>AI Model</label>
              <input name="model" value={formData.model || ''} onChange={handleChange} className={inputClass} />
              <label className={labelClass}>Parameter</label>
              <input type="number" name="param" value={formData.param || ''} onChange={handleChange} className={inputClass} />
            </>
          );
        case 'member':
          return (
            <>
              <label className={labelClass}>{lang === 'ar' ? "الاسم" : "Name"}</label>
              <input name="name" value={formData.name || ''} onChange={handleChange} placeholder={lang === 'ar' ? "الاسم" : "Name"} className={inputClass} />
              <label className={labelClass}>{lang === 'ar' ? "البريد الإلكتروني" : "Email"}</label>
              <input name="email" value={formData.email || ''} onChange={handleChange} placeholder={lang === 'ar' ? "البريد الإلكتروني" : "Email"} className={inputClass} />
            </>
          );
        default:
          return null;
      }
    };

    return (
      <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-[#0B1B30]/60 backdrop-blur-sm animate-fade-in">
        <div className="bg-[#FFFFFF] dark:bg-[#12263F] rounded-2xl sm:rounded-3xl p-5 sm:p-6 w-full max-w-lg shadow-2xl border border-[#E2E8F0] dark:border-[#23405F] max-h-[90dvh] overflow-y-auto">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-lg sm:text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">
              {isEdit ? (lang === 'ar' ? 'تعديل' : 'Edit') : (lang === 'ar' ? 'إضافة جديد' : 'Add New')}
            </h3>
            <button
              type="button"
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              onClick={closeModal}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#23405F] transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <div className="mb-5">
            {renderFields()}
          </div>
          <button
            type="button"
            onClick={() => handleSave(formData)}
            className="w-full min-h-[48px] bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] font-bold py-3 rounded-xl hover:shadow-lg hover:shadow-[#1D6FE0]/30 transition-all flex justify-center items-center gap-2"
          >
            <Save size={20} /> {lang === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
          </button>
        </div>
      </div>
    );
  };

  // --- Confirm Dialog Component ---
  const ConfirmDialog = () => {
    if (!confirmDialog.isOpen) return null;
    return (
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-[#0B1B30]/60 backdrop-blur-sm animate-fade-in">
        <div className="bg-[#FFFFFF] dark:bg-[#12263F] rounded-2xl sm:rounded-3xl p-5 sm:p-6 w-full max-w-sm shadow-2xl border border-[#E2E8F0] dark:border-[#23405F] text-center">
          <div className="w-14 h-14 bg-[#EEF4FB] dark:bg-[#0F2A4A]/30 text-[#1D6FE0] rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={28} />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2">{confirmDialog.title}</h3>
          <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4] mb-6 leading-relaxed">{confirmDialog.message}</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null })}
              className="flex-1 min-h-[44px] py-3 font-bold text-sm text-[#23405F] dark:text-[#E2E8F0] bg-[#EEF4FB] dark:bg-[#23405F] hover:bg-[#E2E8F0] dark:hover:bg-[#5B6B82] rounded-xl transition-colors"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={confirmDialog.onConfirm}
              className="flex-1 min-h-[44px] py-3 font-bold text-sm text-[#FFF8EC] bg-[#B4552D] hover:bg-[#8A3E20] rounded-xl shadow-lg shadow-[#1D6FE0]/30 transition-all"
            >
              {lang === 'ar' ? 'تأكيد' : 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col md:flex-row gap-5 md:gap-6 animate-fade-in-up pb-12 md:pb-10 min-h-screen relative w-full max-w-[100vw] overflow-x-hidden">

      {/* Mobile Header + Scrollable Top Tabs (no collision with global bottom nav) */}
      <div className="md:hidden space-y-3">
        <div className="flex items-center justify-between bg-[#FFFFFF]/95 dark:bg-[#0B1B30]/95 backdrop-blur-md p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] shadow-sm">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#0F2A4A] dark:text-[#FFF8EC] truncate">
              {lang === 'ar' ? 'رئاسة المنظمة' : 'Executive Office'}
            </h2>
            <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4] mt-0.5 truncate">
              {user?.name || 'GITM President'}
            </p>
          </div>
          <div className="w-10 h-10 shrink-0 rounded-full bg-[#0B1B30] dark:bg-[#B4552D] flex items-center justify-center text-[#FFF8EC] font-bold shadow-md">
            {(user?.name || 'P').charAt(0)}
          </div>
        </div>

        {/* Scrollable Horizontal Tab Strip (>=44px touch targets) */}
        <nav
          aria-label={lang === 'ar' ? 'تبويبات لوحة التحكم' : 'Dashboard tabs'}
          className="filter-scroll pb-1 -mx-1 px-1"
        >
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#0B1B30] dark:bg-[#B4552D] text-[#FFF8EC] border-[#0B1B30] dark:border-[#1D6FE0] shadow-sm'
                    : 'bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#23405F] dark:text-[#E2E8F0] border-[#E2E8F0] dark:border-[#23405F]'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Desktop Sidebar Navigation */}
      <div className="hidden md:block w-full md:w-64 shrink-0 min-w-0">
        <div className="glass-card rounded-3xl p-4 sticky top-24 border border-[#E2E8F0] dark:border-[#23405F] shadow-lg">
          <div className="mb-6 px-2">
            <h2 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{lang === 'ar' ? 'رئاسة المنظمة' : 'Executive Office'}</h2>
            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mt-1">{lang === 'ar' ? 'الحوكمة والإشراف العام' : 'Governance & Administration'}</p>
          </div>
          <nav className="flex flex-col gap-2 w-full">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm ${
                    isActive
                      ? 'bg-[#0B1B30] dark:bg-[#B4552D] text-[#FFF8EC] shadow-sm'
                      : 'text-[#5B6B82] dark:text-[#7C8DA6] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]'
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full min-w-0 max-w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6 w-full"
          >

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard title={lang === 'ar' ? 'إجمالي الأعضاء والطلاب' : 'Total Registered'} value={firebaseUsers.length.toString()} icon={Users} color="blue" />
                  <StatCard title={lang === 'ar' ? 'المشاريع والفعاليات' : 'Events & Projects'} value={((events?.length || 0) + (projects?.length || 0)).toString()} icon={Activity} color="emerald" />
                  <StatCard title={lang === 'ar' ? 'الدورات التدريبية' : 'Courses'} value={courses.length.toString()} icon={BookOpen} color="purple" />
                  <StatCard title={lang === 'ar' ? 'المقالات والأخبار' : 'News Articles'} value={news.length.toString()} icon={Newspaper} color="pink" />
                </div>

                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-8 border border-[#1D6FE0]/30 shadow-sm bg-gradient-to-br from-[#FFFFFF] to-[#EEF4FB] dark:from-[#0B1B30] dark:to-[#0B1B30]/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none"><Bot size={150} /></div>
                  <div className="flex justify-between items-center mb-5 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 md:p-3 bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] rounded-xl shadow-lg shadow-[#1D6FE0]/30 text-[#FFF8EC] shrink-0"><Bot size={22} /></div>
                      <h3 className="text-lg md:text-xl font-bold font-sans tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] dark:from-[#C99B2F] dark:to-[#C99B2F]">
                        {lang === 'ar' ? 'موجز الذكاء الاصطناعي التنبؤي' : 'AI Predictive Summary'}
                      </h3>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 relative z-10">
                    <div className="bg-[#FFFFFF]/80 dark:bg-[#0B1B30]/70 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-[#E2E8F0] dark:border-[#0F2A4A]/50">
                      <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2.5 flex items-center gap-2 text-sm">
                        <TrendingUp size={16} className="text-[#0F2A4A] shrink-0" />
                        <span>{lang === 'ar' ? 'نمو الأكاديمية' : 'Academy Growth'}</span>
                      </h4>
                      <p className="text-sm text-[#23405F] dark:text-[#A9BCD4] leading-relaxed">
                        {lang === 'ar'
                          ? `تمتلك الأكاديمية حالياً ${courses.length} دورة تقنية. تشير التحليلات إلى نمو مستمر في المحتوى التعليمي.`
                          : `The academy currently has ${courses.length} tech courses. Analytics indicate continuous growth in educational content.`}
                      </p>
                    </div>
                    <div className="bg-[#FFFFFF]/80 dark:bg-[#0B1B30]/70 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-[#E2E8F0] dark:border-[#0F2A4A]/50">
                      <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2.5 flex items-center gap-2 text-sm">
                        <AlertTriangle size={16} className="text-[#1D6FE0] shrink-0" />
                        <span>{lang === 'ar' ? 'تحليل تفاعل الأعضاء' : 'Member Engagement'}</span>
                      </h4>
                      <p className="text-sm text-[#23405F] dark:text-[#A9BCD4] leading-relaxed">
                        {lang === 'ar'
                          ? `لدينا ${allUsers.filter(u => u.role === 'member' || u.role === 'student').length} عضو (طالب/عضو) في مجتمعنا. ننصح بإطلاق فعاليات جديدة لتعزيز تفاعل الأعضاء وتطوير المهارات.`
                          : `We have ${allUsers.filter(u => u.role === 'member' || u.role === 'student').length} members (students/members) in our community. We recommend launching new events to boost engagement.`}
                      </p>
                    </div>
                  </div>
                </div>

                <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}><VisitorAnalytics /></Suspense>
              </div>
            )}

            {/* STRATEGIC VISION TAB */}
            {activeTab === 'vision' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-8 border-t-4 border-[#1D6FE0]">
                  <div className="flex justify-between items-center mb-5 md:mb-6">
                    <h3 className="text-xl md:text-2xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <Target className="text-[#1D6FE0] shrink-0" size={24} />
                      <span>{lang === 'ar' ? 'الأهداف الاستراتيجية لـ GITM' : 'GITM Strategic Goals'}</span>
                    </h3>
                  </div>

                  <p role="note" className="mb-5 p-4 rounded-xl bg-[#FFFFFF] text-[#17233B] dark:bg-[#0B1B30]/40 dark:text-[#EEF4FB] text-sm">{lang === 'ar' ? 'أهداف تخطيطية، وليست إنجازات مكتملة تم التحقق منها. عدد الحسابات المسجلة لا يثبت إتمام التدريب.' : 'Planning goals, not verified completed achievements. Registered accounts do not prove completed training.'}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="bg-[#FFFFFF]/80 dark:bg-[#0B1B30]/70 p-4 md:p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F]">
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <h4 className="font-bold text-base md:text-lg text-[#0F2A4A] dark:text-[#FFF8EC]">{lang === 'ar' ? 'تدريب الكفاءات المغربية' : 'Train Moroccan Talents'}</h4>
                        <span className="text-[#8F3E1E] dark:text-[#9C7A1E] font-bold shrink-0">{Math.min((allUsers.filter(u => u.role === 'student' || u.role === 'member').length / 10000) * 100, 100).toFixed(1)}%</span>
                      </div>
                      <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4] mb-4 leading-relaxed">{lang === 'ar' ? 'الهدف: تدريب 10,000 طالب في مجالات الذكاء الاصطناعي والتكنولوجيا المتقدمة بحلول 2028.' : 'Goal: Train 10,000 students in AI and advanced tech by 2028.'}</p>
                      <div className="w-full bg-[#E2E8F0] dark:bg-[#23405F] rounded-full h-3">
                        <div className="bg-gradient-to-r from-[#C99B2F] to-[#1D6FE0] h-3 rounded-full" style={{ width: `${Math.min((allUsers.filter(u => u.role === 'student' || u.role === 'member').length / 10000) * 100, 100)}%` }} />
                      </div>
                      <p className="text-end text-xs mt-2 font-bold text-[#5B6B82] dark:text-[#A9BCD4]">{allUsers.filter(u => u.role === 'student' || u.role === 'member').length.toLocaleString()} / 10,000</p>
                    </div>

                    <div className="bg-[#FFFFFF]/80 dark:bg-[#0B1B30]/70 p-4 md:p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F]">
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <h4 className="font-bold text-base md:text-lg text-[#0F2A4A] dark:text-[#FFF8EC]">{lang === 'ar' ? 'التوسع الإقليمي' : 'Regional Expansion'}</h4>
                        <span className="text-[#1D6FE0] dark:text-[#9C7A1E] font-bold shrink-0">{lang === 'ar' ? 'غير موثّق' : 'Unverified'}</span>
                      </div>
                      <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4] mb-4 leading-relaxed">{lang === 'ar' ? 'الهدف: افتتاح مختبرات GITM في 5 مدن مغربية رئيسية (الدار البيضاء، الرباط، طنجة، مراكش، أكادير).' : 'Goal: Open GITM labs in 5 major Moroccan cities.'}</p>
                      <p className="text-end text-xs mt-2 font-bold text-[#5B6B82] dark:text-[#A9BCD4] flex items-center justify-end gap-1"><MapPin size={12} /> {lang === 'ar' ? 'لا يوجد مقياس إنجاز موثّق' : 'No verified completion metric'}</p>
                    </div>

                    <div className="bg-[#FFFFFF]/80 dark:bg-[#0B1B30]/70 p-4 md:p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] md:col-span-2">
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <h4 className="font-bold text-base md:text-lg text-[#0F2A4A] dark:text-[#FFF8EC]">{lang === 'ar' ? 'البحث والتطوير (R&D)' : 'Research & Development'}</h4>
                        <span className="text-[#0B1B30] dark:text-[#1D6FE0] font-bold shrink-0">{lang === 'ar' ? 'غير موثّق' : 'Unverified'}</span>
                      </div>
                      <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4] mb-4 leading-relaxed">{lang === 'ar' ? 'الهدف: إطلاق نظام ذكاء اصطناعي مغربي 100% للشركات الناشئة.' : 'Goal: Launch a 100% Moroccan AI system for startups.'}</p>
                      <p className="text-end text-xs mt-2 font-bold text-[#5B6B82] dark:text-[#A9BCD4]">{lang === 'ar' ? 'عدد المشاريع لا يثبت اكتمال البحث والتطوير' : 'Project count does not prove completed R&D'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ABOUT US CMS TAB */}
            {activeTab === 'about_cms' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-8 border-t-4 border-[#0F2A4A]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <Info className="text-[#1D6FE0] shrink-0" size={22} />
                      <span>{lang === 'ar' ? 'نظام إدارة محتوى (من نحن)' : 'About Us Content Management'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={handleSaveAbout}
                      className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:shadow-[#1D6FE0]/30 transition-shadow"
                    >
                      {lang === 'ar' ? 'حفظ التغييرات ونشر' : 'Save & Publish'}
                    </button>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-[#23405F] dark:text-[#E2E8F0] mb-2">
                        {lang === 'ar' ? 'رؤية المجموعة (Vision)' : 'Our Vision'}
                      </label>
                      <textarea
                        className="w-full bg-[#FFFFFF] dark:bg-[#0B1B30]/70 border border-[#A9BCD4] dark:border-[#23405F] rounded-xl p-3.5 text-base sm:text-sm text-[#0F2A4A] dark:text-[#FFF8EC] focus:outline-none focus:ring-2 focus:ring-[#1D6FE0] transition-all h-28"
                        value={lang === 'ar' ? aboutData.vision_ar || '' : aboutData.vision_en || ''}
                        onChange={(e) => setAboutData({ ...aboutData, [lang === 'ar' ? 'vision_ar' : 'vision_en']: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-[#23405F] dark:text-[#E2E8F0] mb-2">
                        {lang === 'ar' ? 'رسالتنا (Mission)' : 'Our Mission'}
                      </label>
                      <textarea
                        className="w-full bg-[#FFFFFF] dark:bg-[#0B1B30]/70 border border-[#A9BCD4] dark:border-[#23405F] rounded-xl p-3.5 text-base sm:text-sm text-[#0F2A4A] dark:text-[#FFF8EC] focus:outline-none focus:ring-2 focus:ring-[#1D6FE0] transition-all h-28"
                        value={lang === 'ar' ? aboutData.mission_ar || '' : aboutData.mission_en || ''}
                        onChange={(e) => setAboutData({ ...aboutData, [lang === 'ar' ? 'mission_ar' : 'mission_en']: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-[#23405F] dark:text-[#E2E8F0] mb-2">
                        {lang === 'ar' ? 'تاريخ وإنجازات المجموعة (History & Milestones)' : 'Group History & Milestones'}
                      </label>
                      <textarea
                        className="w-full bg-[#FFFFFF] dark:bg-[#0B1B30]/70 border border-[#A9BCD4] dark:border-[#23405F] rounded-xl p-3.5 text-base sm:text-sm text-[#0F2A4A] dark:text-[#FFF8EC] focus:outline-none focus:ring-2 focus:ring-[#1D6FE0] transition-all h-36"
                        value={lang === 'ar' ? aboutData.history_ar || '' : aboutData.history_en || ''}
                        onChange={(e) => setAboutData({ ...aboutData, [lang === 'ar' ? 'history_ar' : 'history_en']: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MEMBERS TAB (ROLE MANAGEMENT — Horizontally Scrollable Table) */}
            {activeTab === 'members' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-8 border-t-4 border-[#1D6FE0]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC] mb-1">
                        <Shield className="text-[#1D6FE0] shrink-0" size={22} />
                        <span>{lang === 'ar' ? 'إدارة التوظيف والترقيات' : 'Roles & Promotions Management'}</span>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#A9BCD4] leading-relaxed">
                        {lang === 'ar' ? 'جميع المسجلين الجدد هم (طالب). لا أحد يرتقي إلا بتغيير صلاحياته من هنا، أو بإرسال رابط دعوة خاص.' : 'All new signups are Students. Upgrade their roles here or send a direct invite link.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        toast.success(lang === 'ar' ? 'تم نسخ رابط الدعوة للفريق: https://gitm.ma/invite/XYZ-123' : 'Team Invite Link Copied: https://gitm.ma/invite/XYZ-123');
                      }}
                      className="w-full sm:w-auto min-h-[44px] bg-[#0B1B30] dark:bg-[#12263F] text-[#FFF8EC] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md hover:bg-[#0F2A4A] dark:hover:bg-[#23405F] transition-colors shrink-0"
                    >
                      <Link size={16} /> {lang === 'ar' ? 'إنشاء رابط دعوة' : 'Generate Invite Link'}
                    </button>
                  </div>

                  {/* Horizontal Scroll Container for Table */}
                  <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                    <table className="block sm:table w-full sm:min-w-[680px] text-start border-collapse">
                      <thead className="hidden sm:table-header-group">
                        <tr className="border-b-2 border-[#E2E8F0] dark:border-[#23405F] text-[#5B6B82] dark:text-[#A9BCD4] uppercase tracking-wider text-xs">
                          <th className="p-3 font-bold text-start">User</th>
                          <th className="p-3 font-bold text-start">Current Role</th>
                          <th className="p-3 font-bold text-start">Promote To</th>
                          <th className="p-3 font-bold text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="block sm:table-row-group divide-y divide-[#E2E8F0] dark:divide-[#23405F]">
                        {allUsers.map(m => (
                          <tr key={m.id} className={`flex flex-col gap-2 py-3 sm:py-0 sm:table-row hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/60 transition-colors ${m.role === 'suspended' ? 'opacity-50' : ''}`}>
                            <td className="block sm:table-cell px-1 py-1 sm:p-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-tr from-[#C99B2F] to-[#1D6FE0] text-[#FFF8EC] flex items-center justify-center font-bold shadow-sm">
                                  {m.name ? m.name.charAt(0).toUpperCase() : '?'}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="font-bold text-sm text-[#0F2A4A] dark:text-[#FFF8EC] flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <span className="break-words">{m.name}</span>
                                    {m.membershipId && <span className="text-xs bg-[#EEF4FB] text-[#5A2E18] px-2 py-0.5 rounded-full border border-[#EAD9A8] shrink-0">{m.membershipId}</span>}
                                  </p>
                                  <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] truncate" dir="ltr">{m.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="block sm:table-cell px-1 py-1 sm:p-3">
                              <span className={`px-2.5 py-1 text-xs rounded-md uppercase font-bold ${
                                m.role === 'student' ? 'bg-[#EEF4FB] dark:bg-[#12263F] text-[#23405F] dark:text-[#E2E8F0]' :
                                  m.role === 'suspended' ? 'bg-[#EEF4FB] text-[#8A3E20]' : 'bg-[#EEF4FB] dark:bg-[#0F2A4A]/40 text-[#8A3E20] dark:text-[#A9BCD4]'
                              }`}>{m.role}</span>
                            </td>
                            <td className="block sm:table-cell px-1 py-1 sm:p-3">
                              <select
                                value={m.role || 'student'}
                                onChange={(e) => updateUserRole(m.id, e.target.value)}
                                className="w-full sm:w-auto min-h-[44px] bg-[#FFFFFF] dark:bg-[#0B1B30] border border-[#A9BCD4] dark:border-[#23405F] rounded-xl px-3 py-2 text-sm font-semibold text-[#17233B] dark:text-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#1D6FE0] cursor-pointer"
                              >
                                <option value="student">Student (Default)</option>
                                <option value="member">Member</option>
                                <option value="teacher">Teacher</option>
                                <option value="supervisor">Supervisor</option>
                                <option value="content_manager">Content Manager</option>
                                <option value="partner">Partner</option>
                                <option value="university">University</option>
                                <option value="president">President</option>
                                <option value="suspended" className="text-[#1D6FE0] font-bold">Suspend Account</option>
                              </select>
                            </td>
                            <td className="block sm:table-cell px-1 py-1 sm:p-3 text-start sm:text-end">
                              <div className="flex flex-wrap sm:justify-end gap-2 items-center">
                                <label className="min-h-[44px] flex items-center gap-2 cursor-pointer text-xs font-bold text-[#23405F] dark:text-[#A9BCD4] border border-[#E2E8F0] dark:border-[#23405F] px-3 py-1.5 rounded-xl hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A] transition-colors whitespace-nowrap">
                                  <input
                                    type="checkbox"
                                    checked={!!m.isTeamMember}
                                    onChange={() => toggleTeamMember(m.id, !!m.isTeamMember)}
                                    className="accent-[#1D6FE0] w-4 h-4"
                                  />
                                  {lang === 'ar' ? 'فريق About' : 'About Team'}
                                </label>
                                <button
                                  type="button"
                                  aria-label={lang === 'ar' ? 'عرض الملف' : 'View profile'}
                                  onClick={() => navigate(`/profile/${m.id}`)}
                                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#23405F] dark:text-[#A9BCD4] hover:text-[#8F3E1E] transition-colors bg-[#EEF4FB] dark:bg-[#12263F] rounded-xl"
                                >
                                  <Eye size={17} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={lang === 'ar' ? 'حذف' : 'Delete'}
                                  onClick={() => handleDelete('user', m.id)}
                                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#23405F] dark:text-[#A9BCD4] hover:text-[#1D6FE0] transition-colors bg-[#EEF4FB] dark:bg-[#12263F] rounded-xl"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* PARTNERS & NGOs TAB */}
            {activeTab === 'partners' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <Handshake className="text-[#0F2A4A] shrink-0" size={22} />
                      <span>{lang === 'ar' ? 'إدارة الشراكات والجمعيات' : 'Partnerships & NGOs'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => openModal('partner')}
                      className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-[#0F2A4A] to-[#8F3E1E] text-[#FFF8EC] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-[0.98]"
                    >
                      <Plus size={16} /> {lang === 'ar' ? 'إضافة شريك جديد' : 'Add Partner'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {partners.length === 0 ? (
                      <p className="text-[#5B6B82] dark:text-[#A9BCD4] text-sm">No partners added yet.</p>
                    ) : (
                      partners.map(partner => (
                        <div key={partner.id} className="p-4 sm:p-5 border border-[#E2E8F0] dark:border-[#23405F] rounded-2xl bg-[#FFFFFF] dark:bg-[#0B1B30]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:shadow-md transition-shadow">
                          <div className="min-w-0">
                            <h4 className="font-bold text-base sm:text-lg text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{partner.name}</h4>
                            <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#A9BCD4] flex items-center gap-1.5 mt-1">
                              <CheckCircle size={14} className="text-[#0F2A4A] shrink-0" />
                              <span>{partner.type === 'corporate' ? 'Corporate Partner' : partner.type === 'academic' ? 'Academic Partner' : 'NGO'}</span>
                            </p>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0] dark:border-[#23405F]">
                            <span className={`px-3 py-1 font-bold text-xs rounded-full ${partner.status === 'Active' ? 'bg-[#EAF2FB] text-[#0B1B30]' : 'bg-[#EEF4FB] text-[#23405F]'}`}>{partner.status}</span>
                            <div className="flex gap-1.5">
                              <button type="button" aria-label="Edit" onClick={() => openModal('partner', partner)} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"><Edit size={17} /></button>
                              <button type="button" aria-label="Delete" onClick={() => handleDelete('partner', partner.id)} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"><Trash2 size={17} /></button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ACADEMY TAB */}
            {activeTab === 'academy' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <GraduationCap className="text-[#1D6FE0] shrink-0" size={22} />
                      <span>{lang === 'ar' ? 'الإدارة الأكاديمية والتداريب' : 'Academy & Training Management'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => window.open('/editor/course/new', '_blank')}
                      className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-[0.98]"
                    >
                      <Plus size={16} /> {lang === 'ar' ? 'دورة جديدة' : 'New Course'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {courses.map(course => (
                      <div key={course.id} className="p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30]/60 hover:border-[#A9BCD4] dark:hover:border-[#0F2A4A] transition-colors">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-bold text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{course.title}</h4>
                          <span className={`px-2.5 py-1 text-xs rounded-full uppercase font-bold shrink-0 ${course.status === 'Active' ? 'bg-[#EAF2FB] text-[#0B1B30]' : 'bg-[#EEF4FB] text-[#7E3A1E]'}`}>{course.status}</span>
                        </div>
                        <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4] mb-3 flex items-center gap-2"><Users size={14} /> {course.enrolled || 0} {lang === 'ar' ? 'طالب مسجل' : 'Students Enrolled'}</p>
                        <div className="flex justify-between items-center pt-3 border-t border-[#E2E8F0] dark:border-[#23405F]">
                          <span className="text-xs font-semibold text-[#5B6B82] dark:text-[#A9BCD4]">Inst: {course.instructor || 'Admin'}</span>
                          <div className="flex gap-1.5">
                            <button type="button" aria-label="Edit" onClick={() => window.open(`/editor/course/edit/${course.id}`, '_blank')} className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/30 rounded-xl"><Edit size={17} /></button>
                            <button type="button" aria-label="Delete" onClick={() => handleDelete('course', course.id)} className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/30 rounded-xl"><Trash2 size={17} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PROJECTS TAB */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <Rocket className="text-[#1D6FE0] shrink-0" size={22} />
                      <span>{lang === 'ar' ? 'إدارة المشاريع وفرق العمل' : 'Projects & Teams Management'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => window.open('/editor/project/new', '_blank')}
                      className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-[#0F2A4A] to-[#8F3E1E] text-[#FFF8EC] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-[0.98]"
                    >
                      <Plus size={16} /> {lang === 'ar' ? 'مشروع جديد' : 'New Project'}
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {projects.map(project => (
                      <div key={project.id} className="bg-[#FFFFFF]/80 dark:bg-[#0B1B30]/60 p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="font-bold text-base sm:text-xl text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{project.titleAr || project.title}</h4>
                          {project.status && (
                            <span className="bg-[#EAF2FB] text-[#0B1B30] text-xs font-bold px-2.5 py-1 rounded-full mt-2 inline-block uppercase">{project.status}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0] dark:border-[#23405F]">
                          <button type="button" aria-label="Edit" onClick={() => window.open(`/editor/project/edit/${project.id}`, '_blank')} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"><Edit size={17} /></button>
                          <button type="button" aria-label="Delete" onClick={() => handleDelete('project', project.id)} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"><Trash2 size={17} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* EVENTS TAB */}
            {activeTab === 'events' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <Calendar className="text-[#1D6FE0] shrink-0" size={22} />
                      <span>{lang === 'ar' ? 'إدارة الفعاليات والهاكاثونات' : 'Events & Hackathons Management'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => window.open('/editor/event/new', '_blank')}
                      className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-[#0F2A4A] to-[#8F3E1E] text-[#FFF8EC] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-[0.98]"
                    >
                      <Plus size={16} /> {lang === 'ar' ? 'حدث جديد' : 'New Event'}
                    </button>
                  </div>
                  <div className="space-y-3.5">
                    {events.map(event => (
                      <div key={event.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 bg-[#FFFFFF] dark:bg-[#0B1B30]/60 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] gap-3">
                        <div className="min-w-0">
                          <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] text-base sm:text-lg break-words">{event.titleAr || event.title}</h4>
                          <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#A9BCD4] flex flex-wrap items-center gap-2 mt-1">
                            <span className="inline-flex items-center gap-1"><Calendar size={14} /> {event.startDate || event.date}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1"><Users size={14} /> {event.attendees || 0} Registered</span>
                          </p>
                        </div>
                        <div className="flex items-center justify-between md:justify-end gap-2 w-full md:w-auto pt-2 md:pt-0 border-t md:border-t-0 border-[#E2E8F0] dark:border-[#23405F]">
                          <span className="px-3 py-1 bg-[#EEF4FB] dark:bg-[#12263F] text-[#23405F] dark:text-[#E2E8F0] rounded-full text-xs font-bold">{event.status || 'Published'}</span>
                          <div className="flex gap-1.5">
                            <button type="button" aria-label="Edit" onClick={() => window.open(`/editor/event/edit/${event.id}`, '_blank')} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"><Edit size={17} /></button>
                            <button type="button" aria-label="Delete" onClick={() => handleDelete('event', event.id)} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"><Trash2 size={17} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                    <CheckCircle className="text-[#0F2A4A] shrink-0" size={20} />
                    <span>{lang === 'ar' ? 'طلبات تسجيل الحضور/المشاريع' : 'Registration Requests'}</span>
                  </h3>
                  {(!eventRegistrations || eventRegistrations.length === 0) ? (
                    <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4] text-center py-5 bg-[#FFFFFF] dark:bg-[#0B1B30]/50 rounded-xl">No pending requests at the moment.</p>
                  ) : (
                    <div className="space-y-3">
                      {eventRegistrations.map(reg => (
                        <div key={reg.id} className="p-3.5 border border-[#E2E8F0] dark:border-[#23405F] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFFFF] dark:bg-[#0B1B30]/60">
                          <div>
                            <p className="font-bold text-sm sm:text-base text-[#0F2A4A] dark:text-[#FFF8EC]">{reg.eventTitle}</p>
                            <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4]">{reg.userName} - {reg.status}</p>
                          </div>
                          {reg.status === 'pending' && (
                            <div className="flex gap-2">
                              <button type="button" aria-label="Approve" onClick={() => handleUpdateRegStatus(reg.id, 'approved')} className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#0B1B30] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/30 rounded-xl"><CheckCircle size={20} /></button>
                              <button type="button" aria-label="Reject" onClick={() => handleUpdateRegStatus(reg.id, 'rejected')} className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#1D6FE0] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/30 rounded-xl"><XCircle size={20} /></button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* NEWS TAB */}
            {activeTab === 'news' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <Newspaper className="text-[#1D6FE0] shrink-0" size={22} />
                      <span>{lang === 'ar' ? 'إدارة الأخبار والميديا' : 'News & Media Management'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => window.open('/editor/article/new', '_blank')}
                      className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-[#0F2A4A] to-[#8F3E1E] text-[#FFF8EC] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-[0.98]"
                    >
                      <Plus size={16} /> {lang === 'ar' ? 'مقال جديد' : 'Write Article'}
                    </button>
                  </div>
                  <div className="space-y-3.5">
                    {news.map(n => (
                      <div key={n.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-[#E2E8F0] dark:border-[#23405F] rounded-2xl hover:shadow-md transition-shadow bg-[#FFFFFF] dark:bg-[#0B1B30]/60">
                        <div className="min-w-0">
                          <h4 className="font-bold text-base sm:text-lg text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{localizedText(n, 'title', lang, lang === 'ar' ? 'بدون عنوان' : 'Untitled')}</h4>
                          <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#A9BCD4] mt-1">{n.date}</p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0] dark:border-[#23405F]">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${n.status === 'Published' ? 'bg-[#EAF2FB] text-[#0B1B30]' : 'bg-[#EEF4FB] text-[#23405F] dark:bg-[#12263F] dark:text-[#A9BCD4]'}`}>{n.status}</span>
                          <div className="flex gap-1.5 sm:border-s sm:border-[#E2E8F0] sm:dark:border-[#23405F] sm:ps-3">
                            <button type="button" aria-label="Edit" onClick={() => window.open(`/editor/article/edit/${n.id}`, '_blank')} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"><Edit size={17} /></button>
                            <button type="button" aria-label="Delete" onClick={() => handleDelete('news', n.id)} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5B6B82] dark:text-[#A9BCD4] hover:text-[#1D6FE0] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A] transition-colors"><Trash2 size={17} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* GALLERY TAB */}
            {activeTab === 'gallery' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <Image className="text-[#1D6FE0] shrink-0" size={22} />
                      <span>{lang === 'ar' ? 'إدارة المعرض والصور' : 'Gallery Management'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => openModal('gallery')}
                      className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-[0.98]"
                    >
                      <Plus size={16} /> {lang === 'ar' ? 'رفع صور جديدة' : 'Upload Media'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {gallery.map(img => (
                      <div key={img.id} className="relative group rounded-xl overflow-hidden aspect-square bg-[#EEF4FB] dark:bg-[#12263F] border border-[#E2E8F0] dark:border-[#23405F]">
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#0F2A4A]/20 to-[#1D6FE0]/20 mix-blend-overlay" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-30 group-hover:scale-110 transition-transform duration-500">
                          <Image size={42} className="text-[#5B6B82] dark:text-[#7C8DA6]" />
                        </div>
                        <div className="absolute inset-0 bg-[#0B1B30]/60 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[1px]">
                          <button type="button" aria-label="Edit" onClick={() => openModal('gallery', img)} className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#FFFFFF]/15 hover:bg-[#B4552D] text-[#FFF8EC] rounded-xl transition-colors"><Edit size={17} /></button>
                          <button type="button" aria-label="Delete" onClick={() => handleDelete('gallery', img.id)} className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#FFFFFF]/15 hover:bg-[#B4552D] text-[#FFF8EC] rounded-xl transition-colors"><Trash2 size={17} /></button>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-[#0B1B30]/85 to-transparent">
                          <p className="text-[#FFF8EC] text-xs font-bold truncate">{img.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* AI TAB */}
            {activeTab === 'ai' && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl md:rounded-3xl p-4 sm:p-6 border border-[#E2E8F0] dark:border-[#0F2A4A]/30">
                  <h3 className="text-lg md:text-xl font-bold mb-5 flex items-center gap-2 text-[#1D6FE0] dark:text-[#9C7A1E]">
                    <BrainCircuit size={22} className="shrink-0" />
                    <span>{lang === 'ar' ? 'إعدادات وكلاء الذكاء الاصطناعي' : 'AI Agents Configuration'}</span>
                  </h3>

                  <p role="note" className="mb-5 p-4 rounded-xl bg-[#FFFFFF] text-[#17233B] dark:bg-[#0B1B30]/40 dark:text-[#EEF4FB] text-sm">{lang === 'ar' ? 'عرض تجريبي محلي فقط: الأرقام والتحكمات أدناه لا تحفظ إعدادات فعلية ولا تشغّل مراقبة مباشرة. خدمة الذكاء الاصطناعي العامة متوقفة مؤقتاً لحين إكمال الحماية.' : 'Local UI demo only: the figures and controls below do not save live settings or run moderation. The public AI service is temporarily disabled pending security work.'}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="p-4 sm:p-5 bg-[#FFFFFF] dark:bg-[#0B1B30]/80 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F]">
                      <div className="flex justify-between items-start gap-3 mb-4">
                        <div className="min-w-0">
                          <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2"><Bot size={18} className="text-[#1D6FE0] shrink-0" /> Content Moderation AI</h4>
                          <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4] mt-1">Scans forums and comments for policy violations.</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Toggle Content Moderation AI"
                          onClick={() => setAiSettings({ ...aiSettings, moderation: { ...aiSettings.moderation, active: !aiSettings.moderation.active } })}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
                        >
                          <div className={`w-11 h-6 rounded-full relative transition-colors ${aiSettings.moderation.active ? 'bg-[#0F2A4A]' : 'bg-[#A9BCD4] dark:bg-[#23405F]'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-[#FFFFFF] rounded-full transition-all ${aiSettings.moderation.active ? 'right-1' : 'left-1'}`} />
                          </div>
                        </button>
                      </div>
                      <div className="space-y-2 text-xs sm:text-sm text-[#23405F] dark:text-[#A9BCD4]">
                        <p className="flex flex-wrap justify-between gap-2"><span>Model:</span> <span className="font-mono bg-[#EEF4FB] dark:bg-[#12263F] px-2 py-0.5 rounded break-all">{aiSettings.moderation.model}</span></p>
                        <p className="flex justify-between"><span>Demo Actions/Day:</span> <span className="font-bold">{aiSettings.moderation.actions}</span></p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openModal('ai', { type: 'moderation', model: aiSettings.moderation.model, param: aiSettings.moderation.actions })}
                        className="mt-4 w-full min-h-[44px] py-2.5 border border-[#A9BCD4] dark:border-[#23405F] rounded-xl text-sm font-bold text-[#0F2A4A] dark:text-[#FFF8EC] bg-[#FFFFFF] dark:bg-[#12263F] hover:bg-[#EEF4FB] dark:hover:bg-[#23405F] transition-colors"
                      >
                        Configure Rules
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 bg-[#FFFFFF] dark:bg-[#0B1B30]/80 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F]">
                      <div className="flex justify-between items-start gap-3 mb-4">
                        <div className="min-w-0">
                          <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2"><Bot size={18} className="text-[#1D6FE0] shrink-0" /> Predictive Analytics AI</h4>
                          <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4] mt-1">Generates weekly growth and risk reports.</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Toggle Predictive Analytics AI"
                          onClick={() => setAiSettings({ ...aiSettings, predictive: { ...aiSettings.predictive, active: !aiSettings.predictive.active } })}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
                        >
                          <div className={`w-11 h-6 rounded-full relative transition-colors ${aiSettings.predictive.active ? 'bg-[#0F2A4A]' : 'bg-[#A9BCD4] dark:bg-[#23405F]'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-[#FFFFFF] rounded-full transition-all ${aiSettings.predictive.active ? 'right-1' : 'left-1'}`} />
                          </div>
                        </button>
                      </div>
                      <div className="space-y-2 text-xs sm:text-sm text-[#23405F] dark:text-[#A9BCD4]">
                        <p className="flex flex-wrap justify-between gap-2"><span>Model:</span> <span className="font-mono bg-[#EEF4FB] dark:bg-[#12263F] px-2 py-0.5 rounded break-all">{aiSettings.predictive.model}</span></p>
                        <p className="flex justify-between"><span>Demo Confidence Threshold:</span> <span className="font-bold">{aiSettings.predictive.threshold}%</span></p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openModal('ai', { type: 'predictive', model: aiSettings.predictive.model, param: aiSettings.predictive.threshold })}
                        className="mt-4 w-full min-h-[44px] py-2.5 border border-[#A9BCD4] dark:border-[#23405F] rounded-xl text-sm font-bold text-[#0F2A4A] dark:text-[#FFF8EC] bg-[#FFFFFF] dark:bg-[#12263F] hover:bg-[#EEF4FB] dark:hover:bg-[#23405F] transition-colors"
                      >
                        Adjust Parameters
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PROFILE & SETTINGS TAB */}
            {activeTab === 'profile' && (
              <UserProfileSettings currentUser={{ name: 'Mourad', role: 'president', email: 'mourad@gitm.ma', badges: ['founder', 'developer'] }} />
            )}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dynamic Modal Overlay */}
      <CrudModal />
      <ConfirmDialog />
    </div>
  );
                                                 }
