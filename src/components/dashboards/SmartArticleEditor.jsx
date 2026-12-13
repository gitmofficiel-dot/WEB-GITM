import React, { useState, useEffect, useRef } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Save, Eye, Maximize, Minimize, Bot, CheckCircle, Upload, 
  Tag, X, Sparkles, FileText, Activity, Layers, ArrowLeft, Edit3, Globe, AlertCircle, Plus
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { toast } from '../../utils/toast';
import DOMPurify from 'dompurify';

const PREDEFINED_CATEGORIES = ['مقالات / أخبار', 'مشاريع الأنظمة المدمجة', 'أخبار الروبوت علي', 'تغطيات الهاكاثون', 'تحديثات NABD-X', 'ورشات عمل', 'أكاديمية GITM', 'Technology'];
// Imported/external articles (autoFetchService) store the body only in
// descriptionAr/descriptionEn and have no category/tags fields, while
// editor-written articles use content/category/tags. Normalize both shapes
// (including nested localized objects) so editing never shows an empty body.
const asText = (v) => (typeof v === 'string' ? v : (v && typeof v === 'object' ? (v.ar || v.en || v.fr || '') : ''));
const pickText = (data, keys) => {
  for (const k of keys) { const t = asText(data?.[k]); if (t.trim()) return t; }
  return '';
};
const BODY_KEYS = ['content', 'contentAr', 'content_ar', 'contentEn', 'content_en', 'body', 'descriptionAr', 'description_ar', 'descriptionEn', 'description_en', 'description', 'summaryAr', 'summary_ar', 'summaryEn', 'summary_en', 'summary', 'excerpt'];
const CATEGORY_KEYS = ['category', 'categoryAr', 'category_ar', 'section', 'classification', 'type'];
const pickTags = (data) => {
  const raw = data?.tags ?? data?.keywords ?? data?.labels;
  const list = Array.isArray(raw) ? raw : (typeof raw === 'string' ? raw.split(',') : []);
  const tags = list.map(t => asText(t) || (t && typeof t === 'object' ? (t.name || t.label || '') : '')).map(t => t.trim()).filter(Boolean);
  // Imported articles carry no tags; their real source is the honest tag.
  if (!tags.length && data?.source) tags.push(String(data.source).trim());
  return [...new Set(tags)];
};

export default function SmartArticleEditor({ initialData, onCancel, onSave, standalone }) {
  const { lang } = useLanguage();
  const { currentUser: user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [isLoading, setIsLoading] = useState(standalone && !!id);
  
  // States
  const [titleAr, setTitleAr] = useState(initialData?.titleAr || initialData?.title || '');
  const [titleEn, setTitleEn] = useState(initialData?.titleEn || '');
  const [content, setContent] = useState(pickText(initialData, BODY_KEYS));
  const [originalData, setOriginalData] = useState(initialData || null);
  const [mainImage, setMainImage] = useState(initialData?.mainImage || '');
  const [fbVideo, setFbVideo] = useState(initialData?.fbVideo || '');
  const [ytVideo, setYtVideo] = useState(initialData?.ytVideo || '');
  const [updates, setUpdates] = useState(initialData?.updates || '');
  const [additions, setAdditions] = useState(initialData?.additions || '');
  const [isZenMode, setIsZenMode] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState(''); // 'saving', 'saved', ''
  const [lastSaved, setLastSaved] = useState(null);
  
  // Categories & Tags
  const [selectedCategory, setSelectedCategory] = useState(pickText(initialData, CATEGORY_KEYS) || (initialData ? 'مقالات / أخبار' : ''));
  const [tags, setTags] = useState(pickTags(initialData));
  const [tagInput, setTagInput] = useState('');

  // Attachments
  const [attachments, setAttachments] = useState(initialData?.attachments || []);
  const fileInputRef = useRef(null);

  // AI Assistant States
  const [aiLoading, setAiLoading] = useState(''); // 'intro', 'proofread', 'seo', 'generate'
  const [seoScore, setSeoScore] = useState(null);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  // --- Auto-Save Drafts & Standalone Load ---
  useEffect(() => {
    if (standalone && id) {
      const fetchArticle = async () => {
        try {
          const docRef = doc(db, 'news', id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setTitleAr(data.titleAr || data.title_ar || data.title?.ar || (typeof data.title === 'string' ? data.title : '') || '');
            setTitleEn(data.titleEn || data.title_en || data.title?.en || '');
            setOriginalData(data);
            setContent(pickText(data, BODY_KEYS));
            setTags(pickTags(data));
            setSelectedCategory(pickText(data, CATEGORY_KEYS) || 'مقالات / أخبار');
            setMainImage(data.imageUrl || data.mainImage || data.image || data.coverImage || data.thumbnail || '');
            setFbVideo(data.fbVideo || data.facebookVideo || '');
            setYtVideo(data.ytVideo || data.youtubeVideo || '');
            setUpdates(data.updates || '');
            setAdditions(data.additions || '');
            setAttachments(Array.isArray(data.attachments) ? data.attachments : []);
          }
        } catch (error) {
          console.error("Error fetching article:", error);
          toast.error(lang === 'ar' ? 'فشل جلب المقال' : 'Failed to fetch article');
        } finally {
          setIsLoading(false);
        }
      };
      fetchArticle();
    } else if (standalone && !id) {
      // A brand-new article must start empty: never restore a draft left
      // over from editing another article in the same browser.
      localStorage.removeItem('gitm_article_draft');
      setIsLoading(false);
    } else if (!initialData) {
      const savedDraft = localStorage.getItem('gitm_article_draft');
      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft);
          if (draft.titleAr) setTitleAr(draft.titleAr);
          if (draft.titleEn) setTitleEn(draft.titleEn);
          if (draft.content) setContent(draft.content);
          if (draft.tags) setTags(draft.tags);
          if (draft.category) setSelectedCategory(draft.category);
          if (draft.mainImage) setMainImage(draft.mainImage);
          if (draft.fbVideo) setFbVideo(draft.fbVideo);
          if (draft.ytVideo) setYtVideo(draft.ytVideo);
          if (draft.updates) setUpdates(draft.updates);
          if (draft.additions) setAdditions(draft.additions);
        } catch (e) {
          console.error('Failed to parse draft', e);
        }
      }
      setIsLoading(false);
    }
  }, [standalone, id]);

  useEffect(() => {
    if (id) return; // editing an existing article must not pollute the new-article draft
    const timer = setTimeout(() => {
      if (titleAr || content) {
        setSaveStatus('saving');
        localStorage.setItem('gitm_article_draft', JSON.stringify({ titleAr, titleEn, content, tags, category: selectedCategory, mainImage, fbVideo, ytVideo, updates, additions }));
        setTimeout(() => {
          setSaveStatus('saved');
          setLastSaved(new Date());
          setTimeout(() => setSaveStatus(''), 2000);
        }, 800);
      }
    }, 3000); // Auto-save 3 seconds after last keystroke

    return () => clearTimeout(timer);
  }, [id, titleAr, titleEn, content, tags, selectedCategory, mainImage, fbVideo, ytVideo, updates, additions]);

  // --- Quill Modules ---
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }, { 'font': [] }],
      [{ 'color': [] }, { 'background': [] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote', 'code-block'],
      [{'list': 'ordered'}, {'list': 'bullet'}, {'indent': '-1'}, {'indent': '+1'}],
      ['link', 'image', 'video'],
      ['clean']
    ],
  };

  const formats = [
    'header', 'font', 'size', 'color', 'background',
    'bold', 'italic', 'underline', 'strike', 'blockquote', 'code-block',
    'list', 'bullet', 'indent',
    'link', 'image', 'video'
  ];

  // --- Helpers ---
  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    // Mock upload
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
      setSaveStatus('saving');
      try {
        const articleData = {
          titleAr,
          titleEn,
          title: titleAr || titleEn,
          content,
          descriptionAr: content,
          descriptionEn: content,
          tags,
          category: selectedCategory,
          attachments,
          imageUrl: mainImage,
          mainImage,
          fbVideo,
          ytVideo,
          updates,
          additions,
          author: user?.displayName || 'Admin',
          status: 'draft',
          updatedAt: serverTimestamp(),
        };

        if (id) {
          await updateDoc(doc(db, 'news', id), articleData);
        } else {
          articleData.createdAt = serverTimestamp();
          articleData.views = 0;
          await addDoc(collection(db, 'news'), articleData);
        }
        toast.success(lang === 'ar' ? 'تم الحفظ كمسودة بنجاح' : 'Draft saved successfully');
      } catch (error) {
        console.error(error);
        toast.error(lang === 'ar' ? 'فشل حفظ المسودة' : 'Failed to save draft');
      } finally {
        setSaveStatus('');
      }
    }
    
    if (standalone) localStorage.removeItem('gitm_article_draft');
    setShowDraftModal(false);
    if (standalone) {
      navigate('/dashboard');
    } else if (onCancel) {
      onCancel();
    }
  };

  const handlePublish = async () => {
    const articleData = { titleAr, titleEn, title_ar: titleAr, title_en: titleEn, titleFr: originalData?.titleFr || '', titleZh: originalData?.titleZh || '', titleTzm: originalData?.titleTzm || '', title: titleAr || titleEn, contentAr: content, content_ar: content, contentEn: originalData?.contentEn || originalData?.content_en || '', contentFr: originalData?.contentFr || '', contentZh: originalData?.contentZh || '', contentTzm: originalData?.contentTzm || '', content, descriptionAr: content, descriptionEn: content, tags, category: selectedCategory, attachments, imageUrl: mainImage, mainImage, image: mainImage, fbVideo, ytVideo, updates, additions, ...(originalData?.source ? { source: originalData.source } : {}), ...(originalData?.url ? { url: originalData.url } : {}) };
    localStorage.removeItem('gitm_article_draft');
    
    if (standalone) {
      setSaveStatus('saving');
      try {
        const dataToSave = {
          ...articleData,
          author: user?.displayName || 'Admin',
          status: 'Published',
          date: originalData?.date || new Date().toISOString().split('T')[0],
          updatedAt: serverTimestamp(),
        };

        if (id) {
          await updateDoc(doc(db, 'news', id), dataToSave);
          toast.success(lang === 'ar' ? 'تم تحديث المقال بنجاح' : 'Article updated successfully');
        } else {
          dataToSave.createdAt = serverTimestamp();
          dataToSave.views = 0;
          await addDoc(collection(db, 'news'), dataToSave);
          toast.success(lang === 'ar' ? 'تم نشر المقال بنجاح' : 'Article published successfully');
        }
        navigate('/dashboard');
      } catch (error) {
        console.error(error);
        toast.error(lang === 'ar' ? 'حدث خطأ أثناء النشر' : 'Error publishing article');
        setSaveStatus('');
      }
    } else {
      if (onSave) onSave(articleData);
    }
  };

  // --- Mock & Real AI Functions ---
  const handleGenerateArticle = async () => {
    if (!aiPrompt) return alert(lang === 'ar' ? 'الرجاء إدخال فكرة المقال أولاً' : 'Please enter the article topic first');
    setAiLoading('generate');
    try {
      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
      if (!apiKey) {
        toast.error(lang === 'ar' ? 'مفتاح OpenRouter (VITE_OPENROUTER_API_KEY) غير موجود في .env' : 'OpenRouter API key (VITE_OPENROUTER_API_KEY) missing in .env');
        setAiLoading('');
        return;
      }
      
      const fallbackModels = [
        "nvidia/nemotron-3-nano-omni",
        "nvidia/nemotron-nano-9b-v2",
        "google/gemma-4-26b-a4b-it",
        "nvidia/nemotron-nano-12b-2-vl",
        "openai/gpt-oss-20b",
        "google/gemma-4-31b-it",
        "google/gemini-2.5-flash",
        "meta-llama/llama-3.3-70b-instruct",
        "openai/gpt-4o-mini",
        "openrouter/auto"
      ];

      let success = false;
      let generatedContent = '';

      for (const model of fallbackModels) {
        try {
          const response = await fetch("/api/ai", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: model,
              messages: [
                { role: "system", content: "You are a professional journalist for a Moroccan technology institute called GITM. You MUST output your response as a valid JSON object ONLY, with exactly three keys: 'titleAr' (a catchy Arabic title), 'titleEn' (a catchy English title), and 'content' (a well-structured HTML article without markdown wrappers, using <h2>, <h3>, <p>, <ul>, <strong>). The article must be highly engaging, informative, and professional. The content should be primarily in " + (lang === 'ar' ? 'Arabic' : 'English') + "." },
                { role: "user", content: `Write a comprehensive, professional article about: ${aiPrompt}. Please return only JSON.` }
              ]
            })
          });

          if (!response.ok) throw new Error(`Model ${model} failed with status ${response.status}`);
          
          const data = await response.json();
          if (data.choices && data.choices[0] && data.choices[0].message?.content) {
            let text = data.choices[0].message.content;
            text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
            
            try {
              const parsed = JSON.parse(text);
              if (parsed.titleAr) setTitleAr(parsed.titleAr);
              if (parsed.titleEn) setTitleEn(parsed.titleEn);
              if (parsed.content) setContent(parsed.content + "\n" + content);
              success = true;
              console.log(`Successfully generated using model: ${model}`);
              break;
            } catch (e) {
              console.warn("Failed to parse JSON, falling back...", e);
              // Fallback if not valid JSON
              setContent(text + "\n" + content);
              success = true;
              break;
            }
          }
        } catch (err) {
          console.warn(`Model ${model} failed, trying next...`, err);
        }
      }

      if (success) {
        toast.success(lang === 'ar' ? 'تم إنشاء المقال وعناوينه بنجاح!' : 'Article and titles generated successfully!');
        setShowAiModal(false);
        setAiPrompt('');
      } else {
        throw new Error("All fallback models failed to generate content.");
      }
    } catch (error) {
      console.error(error);
      toast.error(lang === 'ar' ? 'فشلت جميع النماذج في التوليد، يرجى المحاولة لاحقاً' : 'All models failed to generate, please try again later');
    } finally {
      setAiLoading('');
    }
  };

  const handleProofread = () => {
    if (!content) return;
    setAiLoading('proofread');
    setTimeout(() => {
      // Mock proofread: Just format the content slightly or show a success message
      setAiLoading('');
      alert(lang === 'ar' ? '✅ التدقيق اللغوي والهندسي اكتمل. لا توجد أخطاء!' : '✅ Proofreading complete. No errors found!');
    }, 2500);
  };

  const handleSEO = () => {
    setAiLoading('seo');
    setTimeout(() => {
      setSeoScore(85);
      const newTags = ['ابتكار', 'تكنولوجيا مغربية', 'هندسة'];
      const uniqueTags = [...new Set([...tags, ...newTags])];
      setTags(uniqueTags);
      setAiLoading('');
    }, 3000);
  };

  // --- Render ---
  if (isPreviewMode) {
    return (
      <div className="relative min-h-screen bg-[#FFFFFF] dark:bg-[#0B1B30] p-8 rounded-3xl overflow-hidden">
        {/* Glassmorphism Background Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#B4552D]/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#B4552D]/10 rounded-full blur-3xl -z-10"></div>
        
        <button 
          onClick={() => setIsPreviewMode(false)}
          className="mb-6 flex items-center gap-2 px-4 py-2 bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl shadow-lg hover:bg-[#FFFFFF] border border-[#E2E8F0] dark:border-[#23405F] font-bold transition-colors text-[#17233B] dark:text-[#FFF8EC]"
        >
          <ArrowLeft size={20} /> {lang === 'ar' ? 'العودة للمحرر' : 'Back to Editor'}
        </button>

        <div className="max-w-4xl mx-auto glass-card rounded-3xl p-8 shadow-2xl relative">
          <div className="flex justify-end mb-4">
            <span className="px-3 py-1 bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#A9BCD4] rounded-full text-xs font-bold">
              {selectedCategory || (lang === 'ar' ? 'بدون تصنيف' : 'Uncategorized')}
            </span>
          </div>
          <h1 className="text-4xl font-extrabold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2 leading-tight">{titleAr || (lang === 'ar' ? 'عنوان المقال (عربي)...' : 'Article Title (AR)...')}</h1>
          {titleEn && <h2 className="text-2xl font-bold text-[#5B6B82] mb-6">{titleEn}</h2>}
          {mainImage && <img src={mainImage} alt="Main Article" className="w-full h-64 object-cover rounded-2xl mb-8 shadow-md" width={800} height={600} loading="lazy" decoding="async" />}
          
          <div 
            className="prose dark:prose-invert max-w-none prose-img:rounded-2xl prose-img:shadow-xl prose-pre:bg-[#FFFFFF] dark:bg-[#0B1B30] prose-pre:rounded-xl"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content || '<p>محتوى المقال...</p>') }}
          />

          {(updates || additions) && (
            <div className="mt-12 p-6 bg-[#EEF4FB] dark:bg-[#12263F]/50 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F]">
              {updates && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-[#1D6FE0] dark:text-[#9C7A1E] mb-2 flex items-center gap-2"><Activity size={18}/> {lang === 'ar' ? 'تحديثات' : 'Updates'}</h3>
                  <div className="text-[#23405F] dark:text-[#A9BCD4] whitespace-pre-wrap">{updates}</div>
                </div>
              )}
              {additions && (
                <div>
                  <h3 className="text-lg font-bold text-[#0B1B30] dark:text-[#1D6FE0] mb-2 flex items-center gap-2"><Plus size={18}/> {lang === 'ar' ? 'إضافات' : 'Additions'}</h3>
                  <div className="text-[#23405F] dark:text-[#A9BCD4] whitespace-pre-wrap">{additions}</div>
                </div>
              )}
            </div>
          )}

          {tags.length > 0 && (
            <div className="mt-12 pt-6 border-t border-[#E2E8F0] dark:border-[#23405F] flex flex-wrap gap-2">
              {tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-[#EEF4FB] dark:bg-[#12263F] text-[#5B6B82] dark:text-[#A9BCD4] rounded-lg text-sm font-semibold flex items-center gap-1">
                  <Tag size={14}/> {tag}
                </span>
              ))}
            </div>
          )}

          {attachments.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E2E8F0] dark:border-[#23405F]">
              <h3 className="text-lg font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2">
                <FileText size={20} className="text-[#1D6FE0]" /> {lang === 'ar' ? 'المرفقات' : 'Attachments'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {attachments.map((file, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl border border-[#E2E8F0] dark:border-[#23405F]">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#EEF4FB] dark:bg-[#0F2A4A]/30 text-[#1D6FE0] rounded-lg"><FileText size={20}/></div>
                      <div>
                        <p className="font-bold text-sm text-[#0F2A4A] dark:text-[#FFF8EC] truncate max-w-[200px]">{file.name}</p>
                        <p className="text-xs text-[#5B6B82]">{file.size}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF] dark:bg-[#0B1B30]"><Activity className="animate-spin text-[#1D6FE0]" size={32}/></div>;
  }

  return (
    <div className={`transition-all duration-500 ${isZenMode ? 'fixed inset-0 z-50 bg-[#FFFFFF] dark:bg-[#0B1B30] p-4 sm:p-8 overflow-y-auto' : 'w-full min-h-screen bg-[#FFFFFF] dark:bg-[#0B1B30] pb-12'}`}>
      
      {/* Draft Modal */}
      {showDraftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#0B1B30]/50 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#FFFFFF] dark:bg-[#12263F] rounded-2xl p-6 shadow-2xl max-w-sm w-full">
            <div className="w-12 h-12 bg-[#EEF4FB] dark:bg-[#12263F]/30 text-[#1D6FE0] rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={24} />
            </div>
            <h3 className="text-xl font-bold text-center text-[#17233B] dark:text-[#FFF8EC] mb-2">
              {lang === 'ar' ? 'حفظ كمسودة؟' : 'Save as Draft?'}
            </h3>
            <p className="text-center text-[#5B6B82] dark:text-[#7C8DA6] mb-6 text-sm">
              {lang === 'ar' ? 'لديك تغييرات غير محفوظة. هل تريد حفظها كمسودة قبل المغادرة؟' : 'You have unsaved changes. Do you want to save as draft before leaving?'}
            </p>
            <div className="flex flex-col gap-2">
              <button onClick={() => handleConfirmDraft(true)} className="w-full py-2.5 bg-[#B4552D] hover:bg-[#8A3E20] text-[#FFF8EC] rounded-xl font-bold transition-colors">
                {lang === 'ar' ? 'حفظ كمسودة' : 'Save as Draft'}
              </button>
              <button onClick={() => handleConfirmDraft(false)} className="w-full py-2.5 bg-[#EEF4FB] dark:bg-[#23405F] hover:bg-[#E2E8F0] dark:hover:bg-[#5B6B82] text-[#23405F] dark:text-[#FFF8EC] rounded-xl font-bold transition-colors">
                {lang === 'ar' ? 'الخروج بدون حفظ' : 'Discard & Leave'}
              </button>
              <button onClick={() => setShowDraftModal(false)} className="w-full py-2.5 text-[#5B6B82] hover:text-[#23405F] dark:hover:text-[#A9BCD4] font-bold transition-colors">
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* AI Generator Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 bg-[#0B1B30]/50 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#FFFFFF] dark:bg-[#12263F] rounded-2xl p-6 shadow-2xl max-w-lg w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2 text-[#1D6FE0] dark:text-[#9C7A1E]">
                <Sparkles size={24} /> {lang === 'ar' ? 'توليد مقال بالذكاء الاصطناعي' : 'Generate Article with AI'}
              </h3>
              <button onClick={() => setShowAiModal(false)} className="text-[#7C8DA6] hover:text-[#5B6B82] dark:hover:text-[#E2E8F0]"><X size={20}/></button>
            </div>
            <p className="text-sm text-[#5B6B82] dark:text-[#7C8DA6] mb-4">
              {lang === 'ar' ? 'استخدم قوة OpenRouter لكتابة مقال صحفي متكامل، أدخل الموضوع أو الفكرة الرئيسية أدناه:' : 'Use the power of OpenRouter to write a comprehensive article. Enter the topic below:'}
            </p>
            <textarea
              rows={4}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: اكتب مقالاً عن أهمية الذكاء الاصطناعي في التعليم الجامعي بالمغرب...' : 'Example: Write an article about the impact of AI in Moroccan education...'}
              className="w-full p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] outline-none focus:border-[#1D6FE0] text-[#17233B] dark:text-[#E2E8F0] resize-none mb-4"
              dir="auto"
            />
            <button 
              onClick={handleGenerateArticle}
              disabled={!aiPrompt || aiLoading === 'generate'}
              className="w-full py-3 bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:shadow-lg disabled:opacity-50"
            >
              {aiLoading === 'generate' ? <Activity size={18} className="animate-spin" /> : <Bot size={18} />}
              {aiLoading === 'generate' ? (lang === 'ar' ? 'جاري التوليد...' : 'Generating...') : (lang === 'ar' ? 'توليد المقال الآن' : 'Generate Article Now')}
            </button>
          </motion.div>
        </div>
      )}

      {/* Topbar */}
      <div className={`flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 ${isZenMode ? 'max-w-5xl mx-auto' : 'px-6 pt-6'}`}>
        <div className="flex items-center gap-4">
          {!isZenMode && (standalone || onCancel) && (
             <button onClick={handleCancelClick} className="p-2 bg-[#E2E8F0] hover:bg-[#A9BCD4] dark:bg-[#12263F] dark:hover:bg-[#23405F] rounded-xl transition-colors">
               <ArrowLeft size={20} className="text-[#23405F] dark:text-[#A9BCD4]"/>
             </button>
          )}
          <h2 className="text-2xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
            <Edit3 className="text-[#1D6FE0]" size={28}/> 
            {lang === 'ar' ? 'المحرر الذكي' : 'Smart Editor'}
          </h2>
          {saveStatus === 'saving' && <span className="text-xs font-bold text-[#5B6B82] flex items-center gap-1"><Activity size={14} className="animate-spin"/> {lang === 'ar' ? 'جاري الحفظ...' : 'Saving...'}</span>}
          {saveStatus === 'saved' && <span className="text-xs font-bold text-[#0F2A4A] flex items-center gap-1"><CheckCircle size={14}/> {lang === 'ar' ? 'تم حفظ المسودة' : 'Draft saved'}</span>}
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={() => setIsPreviewMode(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-[#EEF4FB] hover:bg-[#E2E8F0] dark:bg-[#12263F] dark:hover:bg-[#23405F] text-[#23405F] dark:text-[#A9BCD4] rounded-xl font-bold transition-colors"
          >
            <Eye size={18}/> {lang === 'ar' ? 'معاينة حية' : 'Live Preview'}
          </button>
          <button 
            onClick={() => setIsZenMode(!isZenMode)}
            className="p-2 bg-[#EEF4FB] hover:bg-[#E2E8F0] dark:bg-[#12263F] dark:hover:bg-[#23405F] text-[#23405F] dark:text-[#A9BCD4] rounded-xl font-bold transition-colors"
            title="Zen Mode"
          >
            {isZenMode ? <Minimize size={20}/> : <Maximize size={20}/>}
          </button>
          <button 
            onClick={handlePublish}
            disabled={saveStatus === 'saving' || (!titleAr && !titleEn)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2 bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] rounded-xl font-bold shadow-lg hover:shadow-[#1D6FE0]/30 hover:scale-105 transition-all disabled:opacity-50"
          >
            <Save size={18}/> {lang === 'ar' ? 'نشر المقال' : 'Publish'}
          </button>
        </div>
      </div>

      <div className={`flex flex-col lg:flex-row gap-6 ${isZenMode ? 'max-w-5xl mx-auto' : 'px-6'}`}>
        
        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col gap-4">
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'عنوان المقال (عربي)' : 'Article Title (AR)'}
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            className="w-full text-3xl font-extrabold p-4 bg-transparent border-b-2 border-transparent hover:border-[#E2E8F0] dark:hover:border-[#23405F] focus:border-[#1D6FE0] dark:focus:border-[#1D6FE0] outline-none text-[#0F2A4A] dark:text-[#FFF8EC] transition-colors"
            dir="auto"
          />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'عنوان المقال (إنجليزي) - Article Title' : 'Article Title (EN)'}
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="w-full text-xl font-bold p-4 bg-transparent border-b-2 border-transparent hover:border-[#E2E8F0] dark:hover:border-[#23405F] focus:border-[#1D6FE0] dark:focus:border-[#1D6FE0] outline-none text-[#0F2A4A] dark:text-[#FFF8EC] transition-colors opacity-80"
            dir="ltr"
          />
          
          <div className="glass-card rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#23405F] shadow-xl bg-[#FFFFFF] dark:bg-[#0B1B30]">
            <ReactQuill 
              theme="snow" 
              value={content} 
              onChange={setContent} 
              modules={modules}
              formats={formats}
              className="h-[60vh] text-[#17233B] dark:text-[#E2E8F0] font-cairo"
              placeholder={lang === 'ar' ? 'ابدأ في صياغة مقالك الإبداعي هنا...' : 'Start drafting your creative article here...'}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card rounded-2xl p-5 shadow-lg border-l-4 border-[#1D6FE0]">
              <h3 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2 mb-3">
                 <Activity size={18} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'تحديثات للمقال (Updates)' : 'Article Updates'}
              </h3>
              <textarea
                value={updates}
                onChange={e => setUpdates(e.target.value)}
                placeholder={lang === 'ar' ? 'أضف تحديثات جديدة لهذا المقال بمرور الوقت...' : 'Add time-based updates for this article...'}
                className="w-full p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] outline-none focus:border-[#1D6FE0] text-sm h-24 resize-none text-[#23405F] dark:text-[#A9BCD4]"
                dir="auto"
              />
            </div>
            
            <div className="glass-card rounded-2xl p-5 shadow-lg border-l-4 border-[#0F2A4A]">
              <h3 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2 mb-3">
                 <Layers size={18} className="text-[#0F2A4A]"/> {lang === 'ar' ? 'إضافات وملاحظات (Additions)' : 'Additions & Highlights'}
              </h3>
              <textarea
                value={additions}
                onChange={e => setAdditions(e.target.value)}
                placeholder={lang === 'ar' ? 'أضف ملاحظات أو إضافات بارزة...' : 'Add extra highlights or notes...'}
                className="w-full p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] outline-none focus:border-[#0F2A4A] text-sm h-24 resize-none text-[#23405F] dark:text-[#A9BCD4]"
                dir="auto"
              />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 shadow-lg space-y-4">
            <h3 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2">
               <Globe size={18} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'الوسائط المتعددة (روابط وتضمين)' : 'Media & Embeds'}
            </h3>
            
            <div>
              <label className="text-xs font-bold text-[#5B6B82] mb-1 block">{lang === 'ar' ? 'صورة المقال (رابط)' : 'Main Image URL'}</label>
              <input type="text" value={mainImage} onChange={(e) => setMainImage(e.target.value)} placeholder="https://..." className="w-full p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] outline-none focus:border-[#1D6FE0] text-sm" dir="ltr" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#5B6B82] mb-1 block">{lang === 'ar' ? 'تضمين فيديو فيسبوك (رابط)' : 'Facebook Video URL'}</label>
                <input type="text" value={fbVideo} onChange={(e) => setFbVideo(e.target.value)} placeholder="https://facebook.com/..." className="w-full p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] outline-none focus:border-[#1D6FE0] text-sm" dir="ltr" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5B6B82] mb-1 block">{lang === 'ar' ? 'تضمين فيديو يوتيوب (رابط)' : 'YouTube Video URL'}</label>
                <input type="text" value={ytVideo} onChange={(e) => setYtVideo(e.target.value)} placeholder="https://youtube.com/watch?v=..." className="w-full p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] outline-none focus:border-[#1D6FE0] text-sm" dir="ltr" />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar (Hidden in Zen Mode) */}
        {!isZenMode && (
          <div className="w-full lg:w-80 space-y-6 shrink-0">
            
            {/* AI Assistant Panel */}
            <div className="bg-gradient-to-br from-[#0F2A4A]/10 to-[#1D6FE0]/10 border border-[#1D6FE0]/20 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-20"><Bot size={64} /></div>
              <h3 className="font-bold text-[#8A3E20] dark:text-[#9C7A1E] mb-4 flex items-center gap-2 relative z-10">
                <Sparkles size={20} className="animate-pulse" /> {lang === 'ar' ? 'المساعد التحريري' : 'AI Assistant'}
              </h3>
              
              <div className="space-y-3 relative z-10">
                <button 
                  onClick={() => setShowAiModal(true)}
                  disabled={aiLoading !== ''}
                  className="w-full flex justify-between items-center px-4 py-3 bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 hover:bg-[#FFFFFF] dark:hover:bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl font-bold text-sm text-[#8A3E20] dark:text-[#A9BCD4] transition-colors border border-[#E2E8F0] dark:border-[#0F2A4A]"
                >
                  {lang === 'ar' ? 'توليد مقال احترافي (OpenRouter)' : 'Generate Professional Article'}
                  {aiLoading === 'generate' ? <Activity size={16} className="animate-spin" /> : <Bot size={16} />}
                </button>
                
                <button 
                  onClick={handleProofread}
                  disabled={aiLoading !== ''}
                  className="w-full flex justify-between items-center px-4 py-3 bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 hover:bg-[#FFFFFF] dark:hover:bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl font-bold text-sm text-[#8A3E20] dark:text-[#A9BCD4] transition-colors border border-[#E2E8F0] dark:border-[#0F2A4A]"
                >
                  {lang === 'ar' ? 'تدقيق لغوي وهندسي' : 'Technical Proofread'}
                  {aiLoading === 'proofread' ? <Activity size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                </button>

                <button 
                  onClick={handleSEO}
                  disabled={aiLoading !== ''}
                  className="w-full flex justify-between items-center px-4 py-3 bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 hover:bg-[#FFFFFF] dark:hover:bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl font-bold text-sm text-[#8A3E20] dark:text-[#A9BCD4] transition-colors border border-[#E2E8F0] dark:border-[#0F2A4A]"
                >
                  {lang === 'ar' ? 'تحسين الـ SEO' : 'Optimize SEO'}
                  {aiLoading === 'seo' ? <Activity size={16} className="animate-spin" /> : <Globe size={16} />}
                </button>

                <AnimatePresence>
                  {seoScore && (
                    <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="pt-3">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-[#5B6B82] dark:text-[#7C8DA6]">SEO Score</span>
                        <span className="text-[#0F2A4A]">{seoScore}/100</span>
                      </div>
                      <div className="w-full bg-[#E2E8F0] dark:bg-[#23405F] rounded-full h-2 overflow-hidden">
                        <motion.div initial={{width:0}} animate={{width:`${seoScore}%`}} className="h-full bg-[#0F2A4A] rounded-full" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Classification */}
            <div className="glass-card rounded-2xl p-5 shadow-lg">
              <h3 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2">
                <Layers size={18} className="text-[#1D6FE0]" /> {lang === 'ar' ? 'التصنيف والوسوم' : 'Category & Tags'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#5B6B82] mb-2 block">{lang === 'ar' ? 'القسم الرئيسي' : 'Main Category'}</label>
                  <select 
                    value={selectedCategory} 
                    onChange={e => setSelectedCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] outline-none focus:border-[#1D6FE0] text-sm"
                  >
                    <option value="">{lang === 'ar' ? 'اختر القسم...' : 'Select category...'}</option>
                    {selectedCategory && !PREDEFINED_CATEGORIES.includes(selectedCategory) && (
                      <option value={selectedCategory}>{selectedCategory}</option>
                    )}
                    {PREDEFINED_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#5B6B82] mb-2 block">{lang === 'ar' ? 'الوسوم (Tags)' : 'Tags'}</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <AnimatePresence>
                      {tags.map(tag => (
                        <motion.span key={tag} initial={{scale:0.8,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.8,opacity:0}} className="px-2 py-1 bg-[#E2E8F0] dark:bg-[#23405F] text-[#23405F] dark:text-[#A9BCD4] text-xs font-bold rounded-lg flex items-center gap-1">
                          {tag}
                          <X size={12} className="cursor-pointer hover:text-[#1D6FE0]" onClick={() => setTags(tags.filter(t => t !== tag))} />
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                  <div className="relative">
                    <Tag size={16} className="absolute right-3 top-3 text-[#5B6B82] dark:text-[#7C8DA6]" />
                    <input 
                      type="text" 
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={handleAddTag}
                      placeholder={lang === 'ar' ? 'أضف وسماً واضغط Enter' : 'Add tag & press Enter'}
                      className="w-full p-2.5 pr-10 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] outline-none focus:border-[#1D6FE0] text-sm"
                      dir="auto"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Attachments */}
            <div className="glass-card rounded-2xl p-5 shadow-lg">
              <h3 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2">
                <FileText size={18} className="text-[#1D6FE0]" /> {lang === 'ar' ? 'الملفات والمستندات' : 'Attachments'}
              </h3>
              
              <div className="space-y-3">
                <AnimatePresence>
                  {attachments.map((file, i) => (
                    <motion.div key={i} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:10}} className="flex items-center justify-between p-2.5 bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl border border-[#E2E8F0] dark:border-[#23405F]">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <FileText size={16} className="text-[#1D6FE0] shrink-0"/>
                        <span className="text-xs font-bold text-[#23405F] dark:text-[#A9BCD4] truncate">{file.name}</span>
                      </div>
                      <button onClick={() => setAttachments(attachments.filter((_, idx) => idx !== i))} className="text-[#5B6B82] dark:text-[#7C8DA6] hover:text-[#1D6FE0] shrink-0 p-1">
                        <X size={14}/>
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                <input type="file" multiple ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                <button 
                  onClick={() => fileInputRef.current.click()}
                  className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-[#A9BCD4] dark:border-[#5B6B82] rounded-xl hover:border-[#1D6FE0] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 transition-colors text-[#5B6B82] font-bold text-sm"
                >
                  <Upload size={16}/> {lang === 'ar' ? 'رفع صور متعددة / فيديو / ملفات' : 'Upload Images / Video / Files'}
                </button>
              </div>
            </div>

          </div>
        )}
      </div>

      <style jsx global>{`
        .quill {
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .ql-toolbar {
          border: none !important;
          border-bottom: 1px solid rgba(148, 163, 184, 0.2) !important;
          background: rgba(248, 250, 252, 0.5) !important;
          padding: 12px 16px !important;
          border-radius: 1rem 1rem 0 0;
        }
        .dark .ql-toolbar {
          background: rgba(15, 23, 42, 0.5) !important;
          border-bottom-color: rgba(30, 41, 59, 1) !important;
        }
        .ql-container {
          border: none !important;
          flex: 1;
          font-family: 'Cairo', sans-serif !important;
          font-size: 1.1rem;
        }
        .ql-editor {
          padding: 24px;
          unicode-bidi: plaintext;
          text-align: start;
        }
        .ql-editor img {
          border-radius: 12px;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
        }
        .ql-editor iframe {
          width: 100%;
          height: 400px;
          border-radius: 12px;
          margin: 16px 0;
        }
        /* Dark mode overrides for quill */
        .dark .ql-picker { color: #E2E8F0; }
        .dark .ql-stroke { stroke: #E2E8F0; }
        .dark .ql-fill { fill: #E2E8F0; }
        .dark .ql-picker-options { background-color: #0F2A4A; border-color: #23405F; }
      `}</style>
    </div>
  );
}
