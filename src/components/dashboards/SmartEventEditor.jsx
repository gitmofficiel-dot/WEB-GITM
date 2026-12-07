import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, MapPin, Video, Users, Clock, Plus, Trash2, Save, 
  X, ArrowLeft, Bot, CheckCircle, Activity, Image as ImageIcon, Map, AlertCircle, Sparkles
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { toast } from '../../utils/toast';

const EVENT_TYPES = ['Workshop', 'Hackathon', 'Training', 'Meetup', 'Conference'];

export default function SmartEventEditor({ initialData, onCancel, onSave, standalone }) {
  const { lang } = useLanguage();
  const { currentUser: user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [isLoading, setIsLoading] = useState(standalone && !!id);
  
  // Basic Info
  const [title, setTitle] = useState(initialData?.title || '');
  const [titleEn, setTitleEn] = useState(initialData?.titleEn || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [eventType, setEventType] = useState(initialData?.eventType || 'Workshop');
  
  // Timing
  const [startDate, setStartDate] = useState(initialData?.startDate || '');
  const [startTime, setStartTime] = useState(initialData?.startTime || '');
  const [endDate, setEndDate] = useState(initialData?.endDate || '');
  const [endTime, setEndTime] = useState(initialData?.endTime || '');

  // Location & Modes
  const [mode, setMode] = useState(initialData?.mode || 'Offline'); // Online, Offline, Hybrid
  const [locationStr, setLocationStr] = useState(initialData?.location || '');
  const [virtualLink, setVirtualLink] = useState(initialData?.virtualLink || '');

  // RSVP & Capacity
  const [maxCapacity, setMaxCapacity] = useState(initialData?.maxCapacity || 50);
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(initialData?.isRegistrationOpen ?? true);

  // Agenda Builder
  const [agenda, setAgenda] = useState(initialData?.agenda || []);
  const [newAgendaItem, setNewAgendaItem] = useState({ time: '', title: '', desc: '' });

  // Speakers (Mocking selection for now, could be dynamic)
  const normalizeSpeakers = (arr) => (arr || []).map(sp => typeof sp === 'string' ? { id: `sp-${Date.now()}-${Math.random()}`, name: sp, profileUrl: '' } : sp);
  const [speakers, setSpeakers] = useState(normalizeSpeakers(initialData?.speakers || []));  const [speakerInput, setSpeakerInput] = useState('');

  // Image & Rich Media
  const [coverImage, setCoverImage] = useState(initialData?.imageUrl || null);
  const [imageFile, setImageFile] = useState(null);
  const [fbVideo, setFbVideo] = useState(initialData?.fbVideo || '');
  const [ytVideo, setYtVideo] = useState(initialData?.ytVideo || '');
  const [attachments, setAttachments] = useState(initialData?.attachments || []);
  const fileInputRef = useRef(null);

  // States
  const [isSaving, setIsSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [marketingCopy, setMarketingCopy] = useState('');

  // --- Auto-Save Drafts & Standalone Load ---
  useEffect(() => {
    if (standalone && id) {
      const fetchEvent = async () => {
        try {
          const docRef = doc(db, 'events', id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setTitle(data.title || '');
            setTitleEn(data.titleEn || '');
            setDescription(data.description || '');
            setEventType(data.eventType || 'Workshop');
            setStartDate(data.startDate || '');
            setStartTime(data.startTime || '');
            setEndDate(data.endDate || '');
            setEndTime(data.endTime || '');
            setMode(data.mode || 'Offline');
            setLocationStr(data.location || '');
            setVirtualLink(data.virtualLink || '');
            setMaxCapacity(data.maxCapacity || 50);
            setIsRegistrationOpen(data.isRegistrationOpen ?? true);
            setAgenda(data.agenda || []);
            setSpeakers(normalizeSpeakers(data.speakers || []));
            setCoverImage(data.imageUrl || data.mainImage || null);
            setFbVideo(data.fbVideo || '');
            setYtVideo(data.ytVideo || '');
            setAttachments(data.attachments || []);
          }
        } catch (error) {
          console.error("Error fetching event:", error);
          toast.error(lang === 'ar' ? 'فشل جلب الفعالية' : 'Failed to fetch event');
        } finally {
          setIsLoading(false);
        }
      };
      fetchEvent();
    } else if (!initialData) {
      const savedDraft = localStorage.getItem('gitm_event_draft');
      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft);
          if (draft.title) setTitle(draft.title);
          if (draft.titleEn) setTitleEn(draft.titleEn);
          if (draft.description) setDescription(draft.description);
          if (draft.eventType) setEventType(draft.eventType);
          if (draft.startDate) setStartDate(draft.startDate);
          if (draft.mode) setMode(draft.mode);
        } catch (e) {
          console.error('Failed to parse draft', e);
        }
      }
      setIsLoading(false);
    }
  }, [standalone, id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (title || description) {
        localStorage.setItem('gitm_event_draft', JSON.stringify({ 
          title, titleEn, description, eventType, startDate, mode 
        }));
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [title, titleEn, description, eventType, startDate, mode]);

  const handleAddAgenda = () => {
    if (newAgendaItem.time && newAgendaItem.title) {
      setAgenda([...agenda, { ...newAgendaItem, id: Date.now() }]);
      setNewAgendaItem({ time: '', title: '', desc: '' });
    }
  };

  const handleRemoveAgenda = (id) => {
    setAgenda(agenda.filter(a => a.id !== id));
  };

  const handleAddSpeaker = () => {
    setSpeakers([...speakers, { id: `sp-${Date.now()}`, name: '', profileUrl: '' }]);
  };

  const handleUpdateSpeaker = (id, field, value) => {
    setSpeakers(speakers.map(sp => sp.id === id ? { ...sp, [field]: value } : sp));
  };

  const handleRemoveSpeaker = (id) => {
    setSpeakers(speakers.filter(sp => sp.id !== id));
  };

  const handleGenerateMarketing = () => {
    setAiLoading(true);
    setTimeout(() => {
      setMarketingCopy(lang === 'ar' 
        ? `🚀 هل أنتم مستعدون لتجربة استثنائية؟\nانضموا إلينا في "${title}" لتوسيع مدارككم وبناء شبكة علاقات قوية مع خبراء التقنية.\n\n📅 الموعد: ${startDate}\n📍 المكان: ${mode === 'Online' ? 'أونلاين عبر Zoom' : locationStr}\n\nمقاعد محدودة (${maxCapacity} فقط). سجلوا الآن ولا تفوتوا الفرصة! 🔥 #GITM #Tech #Innovation`
        : `🚀 Ready for an exceptional experience?\nJoin us at "${titleEn || title}" to expand your horizons and network with tech experts.\n\n📅 Date: ${startDate}\n📍 Location: ${mode === 'Online' ? 'Online via Zoom' : locationStr}\n\nLimited seats (${maxCapacity} only). Register now and don't miss out! 🔥 #GITM #Tech #Innovation`);
      setAiLoading(false);
    }, 2000);
  };

  const onImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
      setCoverImage(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map(file => ({
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
      type: file.type
    }));
    setAttachments([...attachments, ...newAttachments]);
  };

  const handleCancelClick = () => {
    if (standalone) {
      setShowDraftModal(true);
    } else {
      if (onCancel) onCancel();
    }
  };

  const handleConfirmDraft = async (saveAsDraft) => {
    if (saveAsDraft) {
      setIsSaving(true);
      try {
        const eventData = {
          title, titleEn, description, eventType, mode,
          location: locationStr, virtualLink,
          startDate, startTime, endDate, endTime,
          maxCapacity: Number(maxCapacity),
          isRegistrationOpen,
          agenda, speakers,
          fbVideo, ytVideo, attachments,
          imageUrl: coverImage,
          author: user?.displayName || 'Admin',
          status: 'draft',
          updatedAt: serverTimestamp(),
        };

        if (id) {
          await updateDoc(doc(db, 'events', id), eventData);
        } else {
          eventData.createdAt = serverTimestamp();
          await addDoc(collection(db, 'events'), eventData);
        }
        toast.success(lang === 'ar' ? 'تم الحفظ كمسودة بنجاح' : 'Draft saved successfully');
      } catch (error) {
        console.error(error);
        toast.error(lang === 'ar' ? 'فشل حفظ المسودة' : 'Failed to save draft');
      } finally {
        setIsSaving(false);
      }
    }
    
    if (standalone && !id) localStorage.removeItem('gitm_event_draft');
    window.close();
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    const eventData = {
      title, titleEn, description, eventType, mode,
      location: locationStr, virtualLink,
      startDate, startTime, endDate, endTime,
      maxCapacity: Number(maxCapacity),
      isRegistrationOpen,
      agenda, speakers,
      fbVideo, ytVideo, attachments,
      imageUrl: coverImage,
      status: 'Published'
    };
    
    localStorage.removeItem('gitm_event_draft');

    if (standalone) {
      try {
        const dataToSave = {
          ...eventData,
          author: user?.displayName || 'Admin',
          updatedAt: serverTimestamp(),
        };

        if (id) {
          await updateDoc(doc(db, 'events', id), dataToSave);
          toast.success(lang === 'ar' ? 'تم تحديث الفعالية بنجاح' : 'Event updated successfully');
        } else {
          dataToSave.createdAt = serverTimestamp();
          await addDoc(collection(db, 'events'), dataToSave);
          toast.success(lang === 'ar' ? 'تم نشر الفعالية بنجاح' : 'Event published successfully');
        }
        window.close();
      } catch (error) {
        console.error(error);
        toast.error(lang === 'ar' ? 'حدث خطأ أثناء النشر' : 'Error publishing event');
        setIsSaving(false);
      }
    } else {
      onSave(eventData, imageFile);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F6EFE3] dark:bg-[#17110C]"><Activity className="animate-spin text-[#B4552D]" size={32}/></div>;
  }

  return (
    <div className="w-full bg-[#F6EFE3] dark:bg-[#17110C] min-h-screen pb-12">
      
      {/* Draft Modal */}
      {showDraftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#17110C]/50 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#FFFDF7] dark:bg-[#221B14] rounded-2xl p-6 shadow-2xl max-w-sm w-full">
            <div className="w-12 h-12 bg-[#F3E6C8] dark:bg-[#221B14]/30 text-[#B4552D] rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={24} />
            </div>
            <h3 className="text-xl font-bold text-center text-[#2B2118] dark:text-[#FFF8EC] mb-2">
              {lang === 'ar' ? 'حفظ كمسودة؟' : 'Save as Draft?'}
            </h3>
            <p className="text-center text-[#6B5D4F] dark:text-[#A08B6D] mb-6 text-sm">
              {lang === 'ar' ? 'لديك تغييرات غير محفوظة. هل تريد حفظها كمسودة قبل المغادرة؟' : 'You have unsaved changes. Do you want to save as draft before leaving?'}
            </p>
            <div className="flex flex-col gap-2">
              <button onClick={() => handleConfirmDraft(true)} className="w-full py-2.5 bg-[#B4552D] hover:bg-[#8A3E20] text-[#FFF8EC] rounded-xl font-bold transition-colors">
                {lang === 'ar' ? 'حفظ كمسودة' : 'Save as Draft'}
              </button>
              <button onClick={() => handleConfirmDraft(false)} className="w-full py-2.5 bg-[#EFE6D2] dark:bg-[#3A2F22] hover:bg-[#E7DCC6] dark:hover:bg-[#4A3F33] text-[#3A2F22] dark:text-[#FFF8EC] rounded-xl font-bold transition-colors">
                {lang === 'ar' ? 'الخروج بدون حفظ' : 'Discard & Leave'}
              </button>
              <button onClick={() => setShowDraftModal(false)} className="w-full py-2.5 text-[#6B5D4F] hover:text-[#3A2F22] dark:hover:text-[#D9B98A] font-bold transition-colors">
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Topbar */}
      <div className="bg-[#FFFDF7] dark:bg-[#221B14] border-b border-[#E7DCC6] dark:border-[#3A2F22] sticky top-0 z-40 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          {(standalone || onCancel) && (
            <button onClick={handleCancelClick} className="p-2 bg-[#EFE6D2] hover:bg-[#E7DCC6] dark:bg-[#3A2F22] rounded-xl transition-colors">
               <ArrowLeft size={20} className="text-[#3A2F22] dark:text-[#D9B98A]"/>
            </button>
          )}
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 text-[#1E4D3B] dark:text-[#FFF8EC]">
              <Calendar className="text-[#B4552D]" size={24}/> 
              {lang === 'ar' ? 'مخطط الفعاليات الذكي' : 'Smart Event Planner'}
            </h2>
            <p className="text-xs text-[#6B5D4F]">{lang === 'ar' ? 'إدارة شاملة للحدث، المواقع، والأجندة' : 'Comprehensive management for events, locations, and agenda'}</p>
          </div>
        </div>
        
        <button 
          onClick={handleSubmit} disabled={isSaving || !title || !startDate}
          className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-[#B4552D] to-[#B4552D] text-[#FFF8EC] rounded-xl font-bold shadow-lg hover:shadow-[#B4552D]/30 hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100"
        >
          {isSaving ? <Activity size={18} className="animate-spin"/> : <Save size={18}/>} 
          {lang === 'ar' ? 'نشر الفعالية' : 'Publish Event'}
        </button>
      </div>

      <div className="max-w-6xl mx-auto mt-8 px-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Basic Details */}
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#FFFDF7] dark:bg-[#221B14]">
            <h3 className="text-lg font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-4 border-b border-[#F6EFE3] dark:border-[#3A2F22] pb-2">{lang === 'ar' ? 'المعلومات الأساسية' : 'Basic Information'}</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-[#6B5D4F] mb-1 block">{lang === 'ar' ? 'عنوان الحدث (بالعربية)' : 'Event Title (Arabic)'}</label>
                  <input type="text" value={title} onChange={e=>setTitle(e.target.value)} className="w-full p-3 rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] outline-none focus:border-[#B4552D]" dir="auto" />
                </div>
                <div>
                  <label className="text-sm font-bold text-[#6B5D4F] mb-1 block">{lang === 'ar' ? 'عنوان الحدث (بالإنجليزية)' : 'Event Title (English)'}</label>
                  <input type="text" value={titleEn} onChange={e=>setTitleEn(e.target.value)} className="w-full p-3 rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] outline-none focus:border-[#B4552D]" dir="ltr" />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-bold text-[#6B5D4F] mb-1 block">{lang === 'ar' ? 'نوع الحدث' : 'Event Type'}</label>
                <div className="flex flex-wrap gap-2">
                  {EVENT_TYPES.map(type => (
                    <button key={type} onClick={() => setEventType(type)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${eventType === type ? 'bg-[#B4552D] text-[#FFF8EC] shadow-md' : 'bg-[#EFE6D2] text-[#4A3F33] dark:bg-[#3A2F22] dark:text-[#D9B98A] hover:bg-[#E7DCC6]'}`}>
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-[#6B5D4F] mb-1 block">{lang === 'ar' ? 'الوصف الشامل' : 'Full Description'}</label>
                <div className="rounded-xl overflow-hidden border border-[#E7DCC6] dark:border-[#3A2F22]">
                  <ReactQuill theme="snow" value={description} onChange={setDescription} className="h-40 bg-[#F6EFE3] dark:bg-[#17110C] text-[#2B2118] dark:text-[#E7DCC6]" />
                </div>
              </div>
            </div>
          </div>

          {/* Agenda Builder */}
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#FFFDF7] dark:bg-[#221B14]">
            <h3 className="text-lg font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-4 border-b border-[#F6EFE3] dark:border-[#3A2F22] pb-2 flex items-center gap-2">
              <Clock size={20} className="text-[#B4552D]"/> {lang === 'ar' ? 'بناء جدول الأعمال (Agenda)' : 'Agenda Builder'}
            </h3>
            
            <div className="space-y-4">
              <AnimatePresence>
                {agenda.map((item, index) => (
                  <motion.div key={item.id} initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} exit={{opacity:0, height:0}} className="flex items-start gap-4 p-4 bg-[#F6EFE3] dark:bg-[#17110C] rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22] relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#B4552D]"></div>
                    <div className="font-bold text-[#B4552D] dark:text-[#C99B2F] bg-[#F3E6CF] dark:bg-[#1E4D3B]/30 px-3 py-1 rounded-lg shrink-0">{item.time}</div>
                    <div className="flex-1">
                      <h4 className="font-bold text-[#2B2118] dark:text-[#FFF8EC]">{item.title}</h4>
                      {item.desc && <p className="text-sm text-[#6B5D4F] mt-1">{item.desc}</p>}
                    </div>
                    <button onClick={() => handleRemoveAgenda(item.id)} className="text-[#4A3F33] dark:text-[#A08B6D] hover:text-[#B4552D] shrink-0"><Trash2 size={18}/></button>
                  </motion.div>
                ))}
              </AnimatePresence>

              <div className="p-4 border-2 border-dashed border-[#D9B98A] dark:border-[#4A3F33] rounded-xl bg-[#F6EFE3] dark:bg-[#17110C]/50">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                  <input type="time" value={newAgendaItem.time} onChange={e=>setNewAgendaItem({...newAgendaItem, time: e.target.value})} className="p-2 rounded-lg border border-[#D9B98A] dark:border-[#4A3F33] bg-[#FFFDF7] dark:bg-[#221B14] outline-none" />
                  <input type="text" placeholder={lang === 'ar' ? 'عنوان الجلسة' : 'Session Title'} value={newAgendaItem.title} onChange={e=>setNewAgendaItem({...newAgendaItem, title: e.target.value})} className="md:col-span-3 p-2 rounded-lg border border-[#D9B98A] dark:border-[#4A3F33] bg-[#FFFDF7] dark:bg-[#221B14] outline-none" dir="auto" />
                </div>
                <div className="flex gap-3">
                  <input type="text" placeholder={lang === 'ar' ? 'وصف مختصر (اختياري)' : 'Short Description (Optional)'} value={newAgendaItem.desc} onChange={e=>setNewAgendaItem({...newAgendaItem, desc: e.target.value})} className="flex-1 p-2 rounded-lg border border-[#D9B98A] dark:border-[#4A3F33] bg-[#FFFDF7] dark:bg-[#221B14] outline-none text-sm" dir="auto" />
                  <button onClick={handleAddAgenda} disabled={!newAgendaItem.time || !newAgendaItem.title} className="px-4 py-2 bg-[#E7DCC6] dark:bg-[#3A2F22] text-[#3A2F22] dark:text-[#FFF8EC] font-bold rounded-lg hover:bg-[#B4552D] hover:text-[#FFF8EC] transition-colors disabled:opacity-50 flex items-center gap-1">
                    <Plus size={16}/> {lang === 'ar' ? 'إضافة' : 'Add'}
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          
          {/* Timing & Mode */}
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#FFFDF7] dark:bg-[#221B14]">
            <h3 className="font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-4">{lang === 'ar' ? 'الزمان والمكان' : 'Time & Location'}</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#6B5D4F] mb-1 block">Start Date</label>
                  <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} className="w-full p-2 rounded-lg border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] text-sm outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#6B5D4F] mb-1 block">Start Time</label>
                  <input type="time" value={startTime} onChange={e=>setStartTime(e.target.value)} className="w-full p-2 rounded-lg border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] text-sm outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#6B5D4F] mb-1 block">End Date</label>
                  <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} className="w-full p-2 rounded-lg border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] text-sm outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#6B5D4F] mb-1 block">End Time</label>
                  <input type="time" value={endTime} onChange={e=>setEndTime(e.target.value)} className="w-full p-2 rounded-lg border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] text-sm outline-none" />
                </div>
              </div>

              <div className="pt-2 border-t border-[#F6EFE3] dark:border-[#3A2F22]">
                <div className="flex bg-[#EFE6D2] dark:bg-[#3A2F22] p-1 rounded-xl mb-3">
                  {['Offline', 'Online', 'Hybrid'].map(m => (
                    <button key={m} onClick={() => setMode(m)} className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${mode === m ? 'bg-[#FFFDF7] dark:bg-[#221B14] shadow text-[#2B2118] dark:text-[#FFF8EC]' : 'text-[#6B5D4F]'}`}>
                      {m === 'Online' ? 'عن بُعد' : m === 'Offline' ? 'حضوري' : 'مدمج'}
                    </button>
                  ))}
                </div>

                {(mode === 'Offline' || mode === 'Hybrid') && (
                  <div className="mb-3">
                    <label className="text-xs font-bold text-[#6B5D4F] mb-1 flex items-center gap-1"><MapPin size={12}/> {lang === 'ar' ? 'الموقع (ميداني)' : 'Location'}</label>
                    <input type="text" placeholder="Casablanca Lab, Technopark..." value={locationStr} onChange={e=>setLocationStr(e.target.value)} className="w-full p-2 rounded-lg border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] text-sm outline-none" />
                  </div>
                )}
                {(mode === 'Online' || mode === 'Hybrid') && (
                  <div>
                    <label className="text-xs font-bold text-[#6B5D4F] mb-1 flex items-center gap-1"><Video size={12}/> {lang === 'ar' ? 'رابط البث (يظهر للمسجلين فقط)' : 'Stream Link (Registered only)'}</label>
                    <input type="url" placeholder="https://zoom.us/j/..." value={virtualLink} onChange={e=>setVirtualLink(e.target.value)} className="w-full p-2 rounded-lg border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] text-sm outline-none text-[#B4552D]" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RSVP & Tickets */}
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#FFFDF7] dark:bg-[#221B14]">
            <h3 className="font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><Users size={18} className="text-[#B4552D]"/> {lang === 'ar' ? 'نظام التسجيل (RSVP)' : 'Registration & Tickets'}</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-[#F6EFE3] dark:bg-[#17110C] rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22]">
                <span className="text-sm font-bold text-[#3A2F22] dark:text-[#D9B98A]">{lang === 'ar' ? 'السعة القصوى للحضور' : 'Max Capacity'}</span>
                <input type="number" min="1" value={maxCapacity} onChange={e=>setMaxCapacity(e.target.value)} className="w-20 p-1 text-center rounded bg-[#FFFDF7] dark:bg-[#221B14] border border-[#E7DCC6] dark:border-[#3A2F22] font-bold outline-none text-[#B4552D] dark:text-[#C99B2F]" />
              </div>
              <label className="flex items-center gap-3 cursor-pointer p-3 bg-[#F6EFE3] dark:bg-[#17110C] rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22]">
                <div className="relative">
                  <input type="checkbox" className="sr-only" checked={isRegistrationOpen} onChange={() => setIsRegistrationOpen(!isRegistrationOpen)} />
                  <div className={`block w-10 h-6 rounded-full transition-colors ${isRegistrationOpen ? 'bg-[#1E4D3B]' : 'bg-[#D9B98A] dark:bg-[#4A3F33]'}`}></div>
                  <div className={`absolute left-1 top-1 bg-[#FFFDF7] w-4 h-4 rounded-full transition-transform ${isRegistrationOpen ? 'translate-x-4' : ''}`}></div>
                </div>
                <div className="text-sm font-bold text-[#3A2F22] dark:text-[#D9B98A]">
                  {isRegistrationOpen ? (lang === 'ar' ? 'التسجيل مفتوح' : 'Registration Open') : (lang === 'ar' ? 'التسجيل مغلق' : 'Registration Closed')}
                </div>
              </label>
            </div>
          </div>

          {/* Speakers */}
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#FFFDF7] dark:bg-[#221B14]">
            <h3 className="font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-4">{lang === 'ar' ? 'المتحدثون والمدربون' : 'Speakers & Trainers'}</h3>
            <div className="space-y-3">
              {speakers.map(sp => (
                <div key={sp.id} className="flex gap-3 items-center bg-[#F6EFE3] dark:bg-[#17110C] p-3 rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22]">
                  <div className="flex-1 flex flex-col md:flex-row gap-2">
                    <input type="text" placeholder="Name" value={sp.name} onChange={e=>handleUpdateSpeaker(sp.id, 'name', e.target.value)} className="flex-1 p-2 rounded-lg bg-[#FFFDF7] dark:bg-[#221B14] border border-[#E7DCC6] dark:border-[#3A2F22] outline-none text-sm"/>
                    <input type="text" placeholder="Profile URL (e.g. LinkedIn)" value={sp.profileUrl || ''} onChange={e=>handleUpdateSpeaker(sp.id, 'profileUrl', e.target.value)} className="flex-1 p-2 rounded-lg bg-[#FFFDF7] dark:bg-[#221B14] border border-[#E7DCC6] dark:border-[#3A2F22] outline-none text-sm" dir="ltr"/>
                  </div>
                  <button onClick={() => handleRemoveSpeaker(sp.id)} className="text-[#B4552D] hover:bg-[#F6EFE3] p-2 rounded-lg"><Trash2 size={18}/></button>
                </div>
              ))}
              <button onClick={handleAddSpeaker} className="w-full py-2 border-2 border-dashed border-[#D9B98A] dark:border-[#3A2F22] rounded-xl text-[#6B5D4F] font-bold hover:bg-[#F6EFE3] dark:hover:bg-[#FFFDF7] dark:bg-[#17110C] transition-colors flex justify-center items-center gap-2">
                <Plus size={18}/> {lang === 'ar' ? 'إضافة متحدث' : 'Add Speaker'}
              </button>
            </div>
          </div>

          {/* AI Marketing */}
          <div className="bg-gradient-to-br from-[#B4552D]/10 to-[#B4552D]/10 rounded-2xl p-6 border border-[#B4552D]/20 relative overflow-hidden">
            <Bot size={80} className="absolute -right-4 -bottom-4 text-[#B4552D]/10" />
            <h3 className="font-bold text-[#8A3E20] dark:text-[#C99B2F] mb-3 flex items-center gap-2 relative z-10"><Bot size={18}/> {lang === 'ar' ? 'التسويق الآلي' : 'AI Marketing Copy'}</h3>
            <p className="text-xs text-[#B4552D]/80 dark:text-[#C99B2F]/80 mb-4 relative z-10">{lang === 'ar' ? 'توليد نصوص جذابة مخصصة لمنصات التواصل الاجتماعي بنقرة واحدة.' : 'Generate engaging social media copy with one click.'}</p>
            
            {marketingCopy ? (
              <div className="bg-[#FFFDF7]/60 dark:bg-[#17110C]/60 p-3 rounded-xl text-sm text-[#2B2118] dark:text-[#E7DCC6] relative z-10 whitespace-pre-wrap border border-[#E7DCC6] dark:border-[#1E4D3B]">
                {marketingCopy}
              </div>
            ) : (
              <button onClick={handleGenerateMarketing} disabled={aiLoading || !title} className="w-full py-2.5 bg-[#FFFDF7] dark:bg-[#221B14] text-[#B4552D] dark:text-[#C99B2F] font-bold rounded-xl shadow-sm hover:shadow transition-all relative z-10 flex items-center justify-center gap-2 text-sm border border-[#E7DCC6] dark:border-[#1E4D3B] disabled:opacity-50">
                {aiLoading ? <Activity size={16} className="animate-spin"/> : <Sparkles size={16}/>}
                {lang === 'ar' ? 'توليد نص إعلاني' : 'Generate Promo Text'}
              </button>
            )}
          </div>

          {/* Cover Image */}
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#FFFDF7] dark:bg-[#221B14]">
            <h3 className="font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><ImageIcon size={18}/> {lang === 'ar' ? 'صورة الغلاف' : 'Cover Image'}</h3>
            {coverImage ? (
              <div className="relative rounded-xl overflow-hidden mb-3 group">
                <img src={coverImage} alt="Cover" className="w-full h-40 object-cover" />
                <div className="absolute inset-0 bg-[#17110C]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button onClick={() => {setCoverImage(null); setImageFile(null);}} className="p-2 bg-[#B4552D] text-[#FFF8EC] rounded-full hover:bg-[#B4552D] transition-colors"><Trash2 size={18}/></button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#D9B98A] dark:border-[#4A3F33] rounded-xl cursor-pointer hover:bg-[#F6EFE3] dark:hover:bg-[#FFFDF7]/ dark:bg-[#17110C]/ transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <ImageIcon size={24} className="text-[#4A3F33] dark:text-[#A08B6D] mb-2"/>
                  <p className="text-xs text-[#6B5D4F] font-bold">{lang === 'ar' ? 'انقر لرفع صورة' : 'Click to upload image'}</p>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={onImageChange} />
              </label>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6 shadow-sm border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#FFFDF7] dark:bg-[#221B14]">
             <h3 className="text-lg font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-4">{lang === 'ar' ? 'المرفقات والوسائط المتعددة' : 'Rich Media & Attachments'}</h3>
             
             <div className="space-y-4">
                <div>
                   <label className="text-xs font-bold text-[#6B5D4F] mb-1 block">{lang === 'ar' ? 'تضمين فيديو فيسبوك (رابط)' : 'Facebook Video URL'}</label>
                   <input type="text" value={fbVideo} onChange={e=>setFbVideo(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] outline-none focus:border-[#B4552D] text-sm" placeholder="https://facebook.com/..." dir="ltr" />
                </div>

                <div>
                   <label className="text-xs font-bold text-[#6B5D4F] mb-1 block">{lang === 'ar' ? 'تضمين فيديو يوتيوب (رابط)' : 'YouTube Video URL'}</label>
                   <input type="text" value={ytVideo} onChange={e=>setYtVideo(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22] bg-[#F6EFE3] dark:bg-[#17110C] outline-none focus:border-[#B4552D] text-sm" placeholder="https://youtube.com/watch?v=..." dir="ltr" />
                </div>
                
                <div className="pt-2 border-t border-[#F6EFE3] dark:border-[#3A2F22] space-y-3">
                   {attachments.map((file, i) => (
                     <div key={i} className="flex items-center justify-between p-2.5 bg-[#F6EFE3] dark:bg-[#17110C] rounded-xl border border-[#E7DCC6] dark:border-[#3A2F22]">
                       <div className="flex items-center gap-2 overflow-hidden">
                         <span className="text-xs font-bold text-[#3A2F22] dark:text-[#D9B98A] truncate">{file.name}</span>
                       </div>
                       <button onClick={() => setAttachments(attachments.filter((_, idx) => idx !== i))} className="text-[#4A3F33] dark:text-[#A08B6D] hover:text-[#B4552D] shrink-0 p-1">
                         <X size={14}/>
                       </button>
                     </div>
                   ))}
                   
                   <input type="file" multiple ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                   <button 
                     onClick={() => fileInputRef.current.click()}
                     className="w-full py-2.5 border-2 border-dashed border-[#D9B98A] dark:border-[#4A3F33] rounded-xl hover:border-[#B4552D] hover:bg-[#F6EFE3] dark:hover:bg-[#1E4D3B]/20 transition-colors text-[#6B5D4F] font-bold text-sm flex items-center justify-center gap-2"
                   >
                     <Plus size={16}/> {lang === 'ar' ? 'رفع ملفات / صور متعددة' : 'Upload Files / Multiple Images'}
                   </button>
                </div>
             </div>
          </div>

        </div>
      </div>
      
      {/* Required for react-quill rendering */}
      <style jsx global>{`
        .ql-container {
          font-family: 'Cairo', sans-serif !important;
          font-size: 1rem;
          border: none !important;
        }
        .ql-toolbar {
          border: none !important;
          border-bottom: 1px solid rgba(148, 163, 184, 0.2) !important;
          background: rgba(248, 250, 252, 0.5) !important;
        }
        .dark .ql-toolbar {
          background: rgba(15, 23, 42, 0.5) !important;
          border-bottom-color: rgba(30, 41, 59, 1) !important;
        }
        .dark .ql-picker { color: #E7DCC6; }
        .dark .ql-stroke { stroke: #E7DCC6; }
        .dark .ql-fill { fill: #E7DCC6; }
      `}</style>
    </div>
  );
}
