import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar as CalendarIcon, MapPin, Clock, Users, ArrowRight, PlayCircle, Megaphone, X, Mail, ChevronLeft, CheckCircle2, Trophy, Globe, ExternalLink, FileText, Video, CheckCircle, Upload, AlertTriangle, Lightbulb, Ticket, Calendar, Award, Target } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { toast } from '../utils/toast';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import LocationMap from './ui/LocationMap';
import { sendEmailNotification } from '../utils/emailjs';
import { QRCodeSVG } from 'qrcode.react';

const txt = (lang, en, ar, fr, zh) => lang === 'ar' ? ar : lang === 'fr' ? fr : lang === 'zh' ? zh : en;


export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, events, competitions, eventsLoaded } = useLanguage();
  const { currentUser } = useAuth();

  // Registration Form States
  const [step, setStep] = useState(1);
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [teamMembers, setTeamMembers] = useState('');
  const [projectExplanation, setProjectExplanation] = useState('');
  const [personalBenefit, setPersonalBenefit] = useState('');
  const [nationalBenefit, setNationalBenefit] = useState('');
  const [projectFile, setProjectFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isMember = !!currentUser;
  const ticketId = `GITM-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`;

  const allEventsAndComps = [...events, ...competitions];
  const ev = allEventsAndComps.find(e => e.id.toString() === id);

  if (!eventsLoaded) return (
    <div className="min-h-screen pt-24 px-4 max-w-4xl mx-auto" aria-busy="true">
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-2/3 bg-[#E2E8F0] dark:bg-[#23405F] rounded" />
        <div className="h-64 w-full bg-[#E2E8F0] dark:bg-[#23405F] rounded-2xl" />
        <div className="h-4 w-full bg-[#E2E8F0] dark:bg-[#23405F] rounded" />
        <div className="h-4 w-5/6 bg-[#E2E8F0] dark:bg-[#23405F] rounded" />
      </div>
      <p className="mt-4 text-center text-[#5B6B82]">{txt(lang, 'Loading event…', 'جارٍ تحميل الحدث…', 'Chargement de l’événement…', '正在加载活动…')}</p>
    </div>
  );
  if (!ev) {
    return (
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="min-h-[60vh] flex flex-col items-center justify-center p-6 pb-24 text-center overflow-x-hidden"
      >
        <h2 className="text-2xl font-bold text-[#1D6FE0] dark:text-[#9C7A1E] mb-4">
          {txt(lang, 'Event not found', 'الفعالية غير موجودة', 'Événement non trouvé', '事件未找到')}
        </h2>
        <button
          type="button"
          onClick={() => navigate('/events')}
          className="btn-primary min-h-[44px] px-6 py-2.5 rounded-full flex items-center gap-2 font-bold"
        >
          <ChevronLeft className={lang === 'ar' ? 'rotate-180' : ''} aria-hidden="true" />
          <span>{txt(lang, 'Back to Events', 'العودة للفعاليات', 'Retour aux événements', '返回事件')}</span>
        </button>
      </div>
    );
  }

  // Cover image: prefer the real cover saved by SmartEventEditor
  // (imageUrl), then the legacy image field. No Unsplash fallback
  // for real GITM events - the hero shows a clean gradient instead.
  const viewDetailsEvent = {
    ...ev,
    image: ev.imageUrl || ev.image || null,
    type: ev.type || (ev.scope ? 'competition' : 'event')
  };

  const isHackathon = viewDetailsEvent.type === 'hackathon';
  const eventTitle = lang === 'ar' ? (viewDetailsEvent.title_ar || viewDetailsEvent.title) : (viewDetailsEvent.title_en || viewDetailsEvent.title);

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (isHackathon && step < 4) {
      nextStep();
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(5); // Success step
      toast.success(txt(lang, 'Registration Confirmed', 'تم تأكيد التسجيل بنجاح', 'Inscription confirmée', '注册确认'));
    }, 1500);
  };

  const handleAddToCalendar = () => {
    const text = encodeURIComponent(viewDetailsEvent.title || viewDetailsEvent.titleEn || viewDetailsEvent.title_en || viewDetailsEvent.title_ar);
    const details = encodeURIComponent(viewDetailsEvent.description?.replace(/<[^>]+>/g, '') || '');
    const location = encodeURIComponent(viewDetailsEvent.mode === 'Online' ? viewDetailsEvent.virtualLink : viewDetailsEvent.location);
    const dates = `${(viewDetailsEvent.startDate || '').replace(/-/g, '')}T${(viewDetailsEvent.startTime || '').replace(/:/g, '')}00Z/${viewDetailsEvent.endDate ? viewDetailsEvent.endDate.replace(/-/g, '') : (viewDetailsEvent.startDate || '').replace(/-/g, '')}T${viewDetailsEvent.endTime ? viewDetailsEvent.endTime.replace(/:/g, '') : (viewDetailsEvent.startTime || '').replace(/:/g, '')}00Z`;
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}&location=${location}`;
    window.open(url, '_blank');
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen py-6 pb-24 md:pb-12 px-4 sm:px-6 lg:px-8 grid-bg relative overflow-x-hidden text-[#0F2A4A] dark:text-[#E2E8F0] transition-colors duration-300"
    >

      <div className="max-w-5xl mx-auto relative z-10 animate-fade-in-up">

        <button
          type="button"
          onClick={() => navigate('/events')}
          aria-label={txt(lang, 'Back to Events', 'العودة للفعاليات', 'Retour', '返回')}
          className="mb-4 sm:mb-6 min-h-[44px] px-2 -ms-2 inline-flex items-center gap-2 text-[#23405F] dark:text-[#A9BCD4] hover:text-[#7E3A1E] dark:hover:text-[#9C7A1E] font-semibold transition-colors w-fit"
        >
          <ChevronLeft size={20} className={lang === 'ar' ? 'rotate-180' : ''} aria-hidden="true" />
          <span>{txt(lang, 'Back to Events', 'العودة للفعاليات', 'Retour', '返回')}</span>
        </button>

        <div className="bg-[#FFFFFF] dark:bg-[#0B1B30] w-full rounded-3xl shadow-2xl border border-[#C99B2F] dark:border-[#23405F] overflow-hidden">
          <div className="relative h-56 sm:h-96 w-full overflow-hidden">
            {viewDetailsEvent.image ? (
    <img src={viewDetailsEvent.image} alt={eventTitle || 'Event Cover'} className="w-full h-full object-cover" width={800} height={600} loading="lazy" decoding="async" />
  ) : (
    <div className="w-full h-full bg-gradient-to-br from-[#7E3A1E] via-[#8F3E1E] to-[#0F2A4A]" aria-hidden="true" />
  )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#EEF4FB] via-[#EEF4FB]/60 dark:from-[#0B1B30] dark:via-[#0B1B30]/60 to-transparent" aria-hidden="true" />
            <div className="absolute bottom-4 sm:bottom-6 inset-x-4 sm:inset-x-6">
              <span className="inline-block px-3 py-1 bg-[#8F3E1E] text-[#FFF8EC] rounded-full text-xs font-bold uppercase shadow-lg">
                {viewDetailsEvent.type || (viewDetailsEvent.scope ? txt(lang, 'Competition', 'مسابقة', 'Compétition', '竞赛') : 'Event')}
              </span>
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-sans font-bold tracking-tight text-[#0B1B30] dark:text-[#FFF8EC] mt-2.5 sm:mt-3 break-words">
                {eventTitle}
              </h1>
            </div>
          </div>

          <div className="p-4 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="md:col-span-2 space-y-6 min-w-0">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold mb-3 flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                    <Megaphone className="text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0" aria-hidden="true" />
                    <span>{txt(lang, 'About The Event', 'حول الفعالية', 'À propos', '关于')}</span>
                  </h2>
                  <p className="text-[#23405F] dark:text-[#A9BCD4] leading-relaxed text-base sm:text-lg mb-6 break-words">
                    {lang === 'ar' ? viewDetailsEvent.description_ar : viewDetailsEvent.description_en}
                  </p>

                  {isHackathon && (
                    <div className="bg-[#FFFFFF] dark:bg-[#12263F]/50 p-4 sm:p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] space-y-5 sm:space-y-6">
                      <h3 className="font-bold text-base sm:text-lg text-[#0F2A4A] dark:text-[#FFF8EC] border-b border-[#E2E8F0] dark:border-[#23405F] pb-2">
                        {lang === 'ar' ? 'معلومات الهاكاثون الشاملة' : 'Comprehensive Hackathon Details'}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                        <div>
                          <p className="text-sm text-[#23405F] dark:text-[#E2E8F0] font-bold mb-2 flex items-center gap-2">
                            <Award size={16} className="text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'الجوائز الكبرى' : 'Grand Prizes'}</span>
                          </p>
                          <ul className="list-disc list-inside text-[#23405F] dark:text-[#A9BCD4] space-y-1 text-sm font-medium">
                            <li>{lang === 'ar' ? 'المركز الأول: 10,000 دولار' : '1st Place: $10,000'}</li>
                            <li>{lang === 'ar' ? 'المركز الثاني: 5,000 دولار' : '2nd Place: $5,000'}</li>
                            <li>{lang === 'ar' ? 'المركز الثالث: 2,500 دولار' : '3rd Place: $2,500'}</li>
                          </ul>
                        </div>
                        <div>
                          <p className="text-sm text-[#23405F] dark:text-[#E2E8F0] font-bold mb-2 flex items-center gap-2">
                            <Target size={16} className="text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'مسارات الهاكاثون' : 'Hackathon Tracks'}</span>
                          </p>
                          <ul className="list-disc list-inside text-[#23405F] dark:text-[#A9BCD4] space-y-1 text-sm font-medium">
                            <li>{lang === 'ar' ? 'الذكاء الاصطناعي' : 'Artificial Intelligence'}</li>
                            <li>{lang === 'ar' ? 'المدن الذكية والاستدامة' : 'Smart Cities & Sustainability'}</li>
                            <li>{lang === 'ar' ? 'التقنيات المالية والتعليمية' : 'FinTech & EdTech'}</li>
                          </ul>
                        </div>
                        <div>
                          <p className="text-sm text-[#23405F] dark:text-[#E2E8F0] font-bold mb-2 flex items-center gap-2">
                            <FileText size={16} className="text-[#1D6FE0] dark:text-[#9C7A1E] shrink-0" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'شروط التقديم' : 'Submission Rules'}</span>
                          </p>
                          <p className="text-sm text-[#23405F] dark:text-[#A9BCD4] leading-relaxed font-medium">
                            {lang === 'ar' ? 'يجب أن يكون المشروع نموذجاً أولياً قابلاً للعمل (MVP). يجب رفع العرض التقديمي (Pitch Deck)، فيديو قصير يشرح الفكرة، وبيانات فريق العمل المكون من 2 إلى 5 أعضاء.' : 'Must be a working MVP. You must submit a Pitch Deck, a short demo video, and the details of your 2-5 member team.'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-[#23405F] dark:text-[#E2E8F0] font-bold mb-2 flex items-center gap-2">
                            <Globe size={16} className="text-[#0B1B30] dark:text-[#1D6FE0] shrink-0" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'الفائدة المجتمعية (ماذا ستستفيد الأمة؟)' : 'Societal Impact'}</span>
                          </p>
                          <p className="text-sm text-[#23405F] dark:text-[#A9BCD4] leading-relaxed font-medium">
                            {lang === 'ar' ? 'سيتم تقييم المشاريع بشكل أساسي على مدى قدرتها على حل مشكلات حقيقية وتقديم قيمة مضافة وفوائد مستدامة للمجتمع وللأمة.' : 'Projects will be judged heavily on their ability to solve real-world problems and provide sustainable value and benefits to society.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {viewDetailsEvent.status === 'completed' && (
                  <div className="bg-[#EEF4FB] dark:bg-[#12263F] p-4 sm:p-6 rounded-2xl border border-[#D9E6F5] dark:border-[#23405F]">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                      <PlayCircle className="text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0" aria-hidden="true" />
                      <span>{txt(lang, 'Event Recap', 'ملخص الفعالية', 'Résumé', '回顾')}</span>
                    </h2>
                    <div className="aspect-video bg-[#0B1B30]/20 rounded-xl flex items-center justify-center relative overflow-hidden group cursor-pointer border border-[#FFFFFF]/10 shadow-lg">
                      {viewDetailsEvent.image ? <img src={viewDetailsEvent.image} alt={txt(lang, 'Event recap preview', 'معاينة ملخص الفعالية', 'Aperçu du résumé', '活动回顾预览')} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-opacity" width={800} height={600} loading="lazy" decoding="async" /> : null}
                      <PlayCircle size={56} className="text-[#FFF8EC] z-10 group-hover:scale-110 transition-transform drop-shadow-sm" aria-hidden="true" />
                    </div>
                  </div>
                )}

                {/* Media & Resources Section */}
                <div className="bg-[#FFFFFF]/50 dark:bg-[#12263F]/30 p-4 sm:p-6 rounded-2xl border border-[#EEF4FB] dark:border-[#23405F]/50 mt-6">
                  <h2 className="text-lg sm:text-xl font-bold mb-5 sm:mb-6 flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                    <Video className="text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0" aria-hidden="true" />
                    <span>{txt(lang, 'Media & Resources', 'الوسائط والموارد', 'Médias et ressources', '媒体与资源')}</span>
                  </h2>

                  {/* Image Gallery */}
                  <div className="mb-7 sm:mb-8">
                    <h3 className="font-bold text-base sm:text-lg text-[#0F2A4A] dark:text-[#E2E8F0] mb-3 sm:mb-4">
                      {txt(lang, 'Image Gallery', 'معرض الصور', "Galerie d'images", '图片库')}
                    </h3>
{ev?.image ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="aspect-square rounded-xl overflow-hidden shadow-sm border border-[#C99B2F]/40">
                    <img src={ev.image} className="w-full h-full object-cover" alt={ev.title} width={800} height={600} loading="lazy" decoding="async" />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#C99B2F]/60 bg-[#FFFFFF] p-8 text-center text-sm font-semibold text-[#17233B]">{txt(lang, 'No images for this event yet', 'لا توجد صور لهذه الفعالية بعد', 'Aucune image pour cet événement pour le moment', '暂无图片')}</div>
              )}
                  </div>

                  {/* Documents List */}
                  <div>
                    <h3 className="font-bold text-base sm:text-lg text-[#0F2A4A] dark:text-[#E2E8F0] mb-3 sm:mb-4">
                      {txt(lang, 'Presentation Files', 'ملفات التقديم', 'Fichiers de présentation', '演示文件')}
                    </h3>
                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl border border-[#E2E8F0] dark:border-[#23405F] hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2.5 bg-[#EEF4FB] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] dark:text-[#9C7A1E] rounded-lg shrink-0" aria-hidden="true">
                            <FileText size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#0F2A4A] dark:text-[#E2E8F0] break-words">
                              {txt(lang, 'Project Presentation Template', 'قالب تقديم المشروع', 'Modèle de présentation', '项目演示模板')}.pptx
                            </p>
                            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6]">5.2 MB</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={txt(lang, 'Download Project Presentation Template', 'تحميل قالب تقديم المشروع', 'Télécharger le modèle', '下载项目演示模板')}
                          className="min-h-[44px] w-full sm:w-auto px-4 rounded-xl bg-[#FFFFFF] dark:bg-[#12263F]/20 text-[#7E3A1E] dark:text-[#C99B2F] text-sm font-bold hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]/40 transition-colors shrink-0"
                        >
                          {txt(lang, 'Download', 'تحميل', 'Télécharger', '下载')}
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#FFFFFF] dark:bg-[#12263F] rounded-xl border border-[#E2E8F0] dark:border-[#23405F] hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2.5 bg-[#EEF4FB] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] dark:text-[#9C7A1E] rounded-lg shrink-0" aria-hidden="true">
                            <FileText size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#0F2A4A] dark:text-[#E2E8F0] break-words">
                              {txt(lang, 'Guidelines & Rules', 'القواعد والإرشادات', 'Règlement', '指南与规则')}.pdf
                            </p>
                            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6]">1.1 MB</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={txt(lang, 'Download Guidelines & Rules', 'تحميل القواعد والإرشادات', 'Télécharger le règlement', '下载指南与规则')}
                          className="min-h-[44px] w-full sm:w-auto px-4 rounded-xl bg-[#FFFFFF] dark:bg-[#12263F]/20 text-[#7E3A1E] dark:text-[#C99B2F] text-sm font-bold hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]/40 transition-colors shrink-0"
                        >
                          {txt(lang, 'Download', 'تحميل', 'Télécharger', '下载')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6 min-w-0">
                <div className="bg-[#FFFFFF] dark:bg-[#12263F]/50 p-5 sm:p-6 rounded-2xl border border-[#D9E6F5] dark:border-[#23405F] space-y-4">
                  <div className="flex items-start gap-3">
                    <CalendarIcon className="text-[#0F2A4A] dark:text-[#9C7A1E] mt-1 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#7C8DA6] font-semibold">{txt(lang, 'Start Date', 'تاريخ البدء', 'Début', '开始')}</p>
                      <p className="font-bold text-sm sm:text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">
                        {new Date(viewDetailsEvent.date).toLocaleDateString()} {viewDetailsEvent.date.includes('T') && `- ${new Date(viewDetailsEvent.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                      </p>
                    </div>
                  </div>
                  {viewDetailsEvent.endDate && (
                    <div className="flex items-start gap-3">
                      <Clock className="text-[#0F2A4A] dark:text-[#9C7A1E] mt-1 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#7C8DA6] font-semibold">{txt(lang, 'End Date', 'تاريخ الانتهاء', 'Fin', '结束')}</p>
                        <p className="font-bold text-sm sm:text-base text-[#0F2A4A] dark:text-[#FFF8EC]">{new Date(viewDetailsEvent.endDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <MapPin className="text-[#1D6FE0] dark:text-[#9C7A1E] mt-1 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#7C8DA6] font-semibold">{txt(lang, 'Location', 'الموقع', 'Lieu', '位置')}</p>
                        <p className="font-bold text-sm sm:text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{viewDetailsEvent.location}</p>
                      </div>
                    </div>
                    <div className="h-48 mt-2 w-full rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#23405F]">
                      <LocationMap locationName={viewDetailsEvent.location} />
                    </div>
                  </div>
                  {viewDetailsEvent.contactDate && (
                    <div className="flex items-start gap-3 border-t border-[#D9E6F5] dark:border-[#23405F] pt-4 mt-2">
                      <Mail className="text-[#1D6FE0] dark:text-[#9C7A1E] mt-1 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#7C8DA6] font-semibold">{txt(lang, 'Results Announcement', 'تاريخ إعلان النتائج', 'Annonce', '公告')}</p>
                        <p className="font-bold text-sm sm:text-base text-[#8A3E20] dark:text-[#9C7A1E]">{new Date(viewDetailsEvent.contactDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Registration Section */}
          {(viewDetailsEvent.status === 'upcoming' || viewDetailsEvent.status === 'open') && (
            <div className="mx-4 sm:mx-8 mb-6 sm:mb-8 mt-4 md:mt-8 bg-[#FFFFFF] dark:bg-[#12263F] rounded-2xl p-5 sm:p-8 border border-[#D9E6F5] dark:border-[#23405F] shadow-lg" id="registration-section">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6 border-b border-[#E2E8F0] dark:border-[#23405F] pb-4">
                <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
                  <Ticket className="text-[#0F2A4A] dark:text-[#9C7A1E] shrink-0" aria-hidden="true" />
                  <span>{txt(lang, 'Event Registration', 'التسجيل في الفعالية', 'Inscription', '注册活动')}</span>
                </h2>
                {isHackathon && step < 5 && (
                  <span className="self-start sm:self-auto bg-[#EEF4FB] text-[#17233B] dark:bg-[#12263F] dark:text-[#D9E6F5] py-1 px-3 rounded-full text-xs sm:text-sm font-bold shadow-sm">
                    {lang === 'ar' ? `الخطوة ${step} من 4` : `Step ${step} of 4`}
                  </span>
                )}
              </div>

              {step < 5 ? (
                <form onSubmit={handleRegisterSubmit} className="space-y-6">
                  {/* Hackathon Wizard Indicator */}
                  {isHackathon && (
                    <div className="flex justify-between items-center mb-8 relative isolate" aria-label={lang === 'ar' ? `الخطوة ${step} من 4` : `Step ${step} of 4`}>
                      <div className="absolute inset-x-0 top-1/2 h-1 bg-[#E2E8F0] dark:bg-[#23405F] -z-10 -translate-y-1/2"></div>
                      <div
                        className="absolute start-0 top-1/2 h-1 bg-[#B4552D] -z-10 -translate-y-1/2 transition-all duration-500"
                        style={{ width: `${((step - 1) / 3) * 100}%` }}
                      ></div>

                      {[1, 2, 3, 4].map(num => (
                        <div
                          key={num}
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-4 transition-all duration-300 ${step >= num ? 'bg-[#8F3E1E] border-[#D9E6F5] text-[#FFF8EC] shadow-lg shadow-[#1D6FE0]/40' : 'bg-[#EEF4FB] border-[#E2E8F0] text-[#5B6B82] dark:bg-[#12263F] dark:border-[#23405F] dark:text-[#7C8DA6]'}`}
                        >
                          {step > num ? <CheckCircle size={16} aria-hidden="true" /> : num}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ALWAYS SHOW PERSONAL INFO (Step 1 for Hackathon, only step for others) */}
                  {(!isHackathon || step === 1) && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5 sm:space-y-6">
                      {isMember ? (
                        <div className="bg-[#FFFFFF] dark:bg-[#12263F]/20 text-[#081426] dark:text-[#7FB3E8] p-4 rounded-xl flex items-start gap-3 border border-[#C9D9EE] dark:border-[#081426]/50">
                          <CheckCircle className="shrink-0 mt-0.5" size={20} aria-hidden="true" />
                          <p className="text-sm font-bold">
                            {lang === 'ar' ? 'مرحباً بك! سيتم تسجيل حضورك بحسابك الرسمي.' : 'Welcome back! Your attendance will be linked to your account.'}
                          </p>
                        </div>
                      ) : (
                        <div className="bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#0F2A4A] dark:text-[#A9BCD4] p-4 rounded-xl flex items-start gap-3 border border-[#E2E8F0] dark:border-[#0F2A4A]/50">
                          <AlertTriangle className="shrink-0 mt-0.5" size={20} aria-hidden="true" />
                          <p className="text-sm font-bold">
                            {lang === 'ar' ? 'أنت تسجل كضيف. يمكنك التسجيل في المنصة لاحقاً.' : 'You are registering as a guest.'}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                        <div>
                          <label htmlFor="event-reg-name" className="text-sm font-bold text-[#23405F] dark:text-[#A9BCD4] mb-2 block">
                            {lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                          </label>
                          <input
                            id="event-reg-name"
                            type="text"
                            required
                            autoComplete="name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            disabled={isMember}
                            className="w-full min-h-[48px] p-3.5 sm:p-4 text-base rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] outline-none focus:border-[#1D6FE0] focus:ring-2 focus:ring-[#1D6FE0]/20 disabled:opacity-60"
                          />
                        </div>
                        <div>
                          <label htmlFor="event-reg-email" className="text-sm font-bold text-[#23405F] dark:text-[#A9BCD4] mb-2 block">
                            {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                          </label>
                          <input
                            id="event-reg-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            disabled={isMember}
                            className="w-full min-h-[48px] p-3.5 sm:p-4 text-base rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] outline-none focus:border-[#1D6FE0] focus:ring-2 focus:ring-[#1D6FE0]/20 disabled:opacity-60"
                          />
                        </div>
                      </div>

                      {isHackathon && (
                        <div>
                          <label htmlFor="event-reg-team" className="text-sm font-bold text-[#23405F] dark:text-[#A9BCD4] mb-2 flex items-center gap-2">
                            <Users size={18} className="shrink-0" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'أعضاء الفريق والاختصاصات التقنية' : 'Team Members & Technical Roles'}</span>
                          </label>
                          <textarea
                            id="event-reg-team"
                            value={teamMembers}
                            onChange={e => setTeamMembers(e.target.value)}
                            required
                            placeholder={lang === 'ar' ? 'مثال: أحمد (مهندس برمجيات)، سارة (مصممة واجهات UI/UX)' : 'e.g. Ahmed (Software Engineer), Sara (UI/UX Designer)'}
                            className="w-full p-3.5 sm:p-4 text-base rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] outline-none focus:border-[#1D6FE0] focus:ring-2 focus:ring-[#1D6FE0]/20 min-h-[100px]"
                          />
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* HACKATHON STEP 2: PITCH & IMPACT */}
                  {(isHackathon && step === 2) && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5 sm:space-y-6">
                      <div>
                        <label htmlFor="event-reg-pitch" className="text-sm font-bold text-[#23405F] dark:text-[#A9BCD4] mb-2 flex items-center gap-2">
                          <FileText size={18} className="shrink-0" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'الملخص التنفيذي وفكرة المشروع' : 'Executive Summary & Project Pitch'}</span>
                        </label>
                        <textarea
                          id="event-reg-pitch"
                          value={projectExplanation}
                          onChange={e => setProjectExplanation(e.target.value)}
                          required
                          className="w-full p-3.5 sm:p-4 text-base rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] outline-none focus:border-[#1D6FE0] focus:ring-2 focus:ring-[#1D6FE0]/20 min-h-[120px]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                        <div>
                          <label htmlFor="event-reg-personal-benefit" className="text-sm font-bold text-[#23405F] dark:text-[#A9BCD4] mb-2 flex items-center gap-2">
                            <Lightbulb size={18} className="shrink-0" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'الأهداف المرجوة والأثر الشخصي' : 'Expected Impact & Learning Goals'}</span>
                          </label>
                          <textarea
                            id="event-reg-personal-benefit"
                            value={personalBenefit}
                            onChange={e => setPersonalBenefit(e.target.value)}
                            required
                            className="w-full p-3.5 sm:p-4 text-base rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] outline-none focus:border-[#1D6FE0] focus:ring-2 focus:ring-[#1D6FE0]/20 min-h-[100px]"
                          />
                        </div>
                        <div>
                          <label htmlFor="event-reg-national-benefit" className="text-sm font-bold text-[#23405F] dark:text-[#A9BCD4] mb-2 flex items-center gap-2">
                            <Globe size={18} className="shrink-0" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'الأثر المجتمعي وقابلية التوسع (Scalability)' : 'Social Impact & Scalability'}</span>
                          </label>
                          <textarea
                            id="event-reg-national-benefit"
                            value={nationalBenefit}
                            onChange={e => setNationalBenefit(e.target.value)}
                            required
                            className="w-full p-3.5 sm:p-4 text-base rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#0F2A4A] dark:text-[#FFF8EC] outline-none focus:border-[#1D6FE0] focus:ring-2 focus:ring-[#1D6FE0]/20 min-h-[100px]"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* HACKATHON STEP 3: FILE UPLOADS */}
                  {(isHackathon && step === 3) && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                      <div>
                        <span className="text-sm font-bold text-[#23405F] dark:text-[#A9BCD4] mb-2 flex items-center gap-2">
                          <Upload size={18} className="shrink-0" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'العرض التقديمي (Pitch Deck) أو المخطط التقني أو صور المخطط' : 'Pitch Deck, Technical Architecture, or Wireframes'}</span>
                        </span>
                        <div className="w-full p-6 sm:p-8 rounded-xl border-2 border-dashed border-[#A9BCD4] dark:border-[#5B6B82] hover:border-[#1D6FE0] dark:hover:border-[#1D6FE0] transition-colors bg-[#FFFFFF] dark:bg-[#0B1B30] flex flex-col items-center justify-center cursor-pointer group">
                          <input
                            type="file"
                            onChange={e => setProjectFile(e.target.files[0])}
                            className="hidden"
                            id="project-upload"
                            required
                            accept=".pdf,.pptx,.zip,.rar,.jpg,.jpeg,.png"
                          />
                          <label htmlFor="project-upload" className="cursor-pointer flex flex-col items-center text-center min-h-[44px] justify-center">
                            <Upload className="w-11 h-11 sm:w-12 sm:h-12 text-[#5B6B82] dark:text-[#7C8DA6] mb-3 group-hover:text-[#0F2A4A] transition-colors" aria-hidden="true" />
                            <span className="text-base sm:text-lg text-[#23405F] dark:text-[#A9BCD4] font-bold mb-2 break-all">
                              {projectFile ? projectFile.name : (lang === 'ar' ? 'انقر لرفع الملفات (PDF, PPTX, صور، ZIP)' : 'Click to upload files (PDF, PPTX, Images, ZIP)')}
                            </span>
                            {!projectFile && (
                              <span className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#7C8DA6] px-2">
                                {lang === 'ar' ? 'يمكنك رفع الصور مباشرة (JPG, PNG) أو المستندات.' : 'You can upload images (JPG, PNG) directly or documents.'}
                              </span>
                            )}
                          </label>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* HACKATHON STEP 4: REVIEW */}
                  {(isHackathon && step === 4) && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <div className="bg-[#FFFFFF] dark:bg-[#0B1B30] p-5 sm:p-6 rounded-xl border border-[#E2E8F0] dark:border-[#23405F]">
                        <h3 className="font-bold text-base sm:text-lg mb-4 text-[#0F2A4A] dark:text-[#FFF8EC] border-b border-[#E2E8F0] dark:border-[#23405F] pb-2">
                          {lang === 'ar' ? 'مراجعة بيانات التسجيل' : 'Review Registration Data'}
                        </h3>
                        <ul className="space-y-3 text-sm text-[#23405F] dark:text-[#A9BCD4] break-words">
                          <li><strong className="text-[#0B1B30] dark:text-[#FFF8EC]">{lang === 'ar' ? 'الاسم:' : 'Name:'}</strong> {name}</li>
                          <li><strong className="text-[#0B1B30] dark:text-[#FFF8EC]">{lang === 'ar' ? 'البريد:' : 'Email:'}</strong> {email}</li>
                          <li><strong className="text-[#0B1B30] dark:text-[#FFF8EC]">{lang === 'ar' ? 'أعضاء الفريق:' : 'Team Members:'}</strong> {teamMembers}</li>
                          <li><strong className="text-[#0B1B30] dark:text-[#FFF8EC]">{lang === 'ar' ? 'الفكرة:' : 'Pitch:'}</strong> {projectExplanation?.substring(0, 50)}...</li>
                          <li><strong className="text-[#0B1B30] dark:text-[#FFF8EC]">{lang === 'ar' ? 'الملف المرفق:' : 'Attached File:'}</strong> {projectFile ? projectFile.name : '-'}</li>
                        </ul>
                      </div>
                    </motion.div>
                  )}

                  {/* Form Controls */}
                  <div className={`flex flex-col-reverse sm:flex-row gap-3 ${isHackathon && step > 1 ? 'sm:justify-between' : 'sm:justify-end'} pt-4 mt-6 border-t border-[#E2E8F0] dark:border-[#23405F]`}>
                    {isHackathon && step > 1 && (
                      <button
                        type="button"
                        onClick={prevStep}
                        disabled={isSubmitting}
                        className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#EEF4FB] text-[#23405F] dark:bg-[#23405F] dark:text-[#E2E8F0] font-bold rounded-xl hover:bg-[#E2E8F0] dark:hover:bg-[#5B6B82] transition-colors"
                      >
                        {lang === 'ar' ? 'السابق' : 'Previous'}
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto min-h-[48px] px-8 sm:px-10 bg-gradient-to-r from-[#8F3E1E] to-[#8F3E1E] text-[#FFF8EC] py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-[#1D6FE0]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <span className="animate-pulse">{lang === 'ar' ? 'جاري المعالجة...' : 'Processing...'}</span>
                      ) : (
                        <>
                          <span>{(!isHackathon || step === 4) ? (lang === 'ar' ? 'تأكيد التسجيل النهائي' : 'Confirm Registration') : (lang === 'ar' ? 'التالي' : 'Next Step')}</span>
                          {(!isHackathon || step === 4)
                            ? <CheckCircle size={18} aria-hidden="true" />
                            : <ArrowRight size={18} className={lang === 'ar' ? 'rotate-180' : ''} aria-hidden="true" />}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div role="status" aria-live="polite" className="text-center space-y-6 py-8 sm:py-12">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#EAF2FB] dark:bg-[#12263F]/30 text-[#0B1B30] dark:text-[#1D6FE0] rounded-full flex items-center justify-center mx-auto mb-4" aria-hidden="true">
                    <CheckCircle size={44} />
                  </div>
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#17233B] dark:text-[#FFF8EC] mb-3">
                      {lang === 'ar' ? 'تم تأكيد تسجيلك بنجاح!' : 'Registration Confirmed!'}
                    </h3>
                    <p className="text-[#5B6B82] dark:text-[#A9BCD4] text-base sm:text-lg">
                      {lang === 'ar' ? 'تم إرسال نسخة من التذكرة وتفاصيل الفعالية إلى بريدك الإلكتروني.' : 'A copy of the ticket has been sent to your email.'}
                    </p>
                  </div>

                  <div className="bg-gradient-to-b from-[#FFFFFF] to-[#EEF4FB] dark:from-[#0F2A4A] dark:to-[#0B1B30] p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] relative overflow-hidden max-w-sm mx-auto shadow-inner">
                    <div className="absolute -start-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#FFFFFF] dark:bg-[#12263F] rounded-full" aria-hidden="true"></div>
                    <div className="absolute -end-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#FFFFFF] dark:bg-[#12263F] rounded-full" aria-hidden="true"></div>

                    <div className="flex justify-center mb-5 sm:mb-6">
                      <QRCodeSVG value={ticketId} size={180} level="H" includeMargin={true} className="rounded-xl border border-[#E2E8F0] shadow-sm max-w-full h-auto" />
                    </div>

                    <p dir="ltr" className="font-mono font-bold text-xl sm:text-2xl text-[#17233B] dark:text-[#E2E8F0] tracking-widest break-all">{ticketId}</p>
                    <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#7C8DA6] mt-2 uppercase font-bold">Ticket ID</p>
                  </div>

                  <div className="flex justify-center pt-4 sm:pt-6">
                    <button
                      type="button"
                      onClick={handleAddToCalendar}
                      className="w-full sm:w-auto min-h-[48px] px-8 py-3 bg-[#FFFFFF] text-[#8A3E20] dark:bg-[#0F2A4A]/20 dark:text-[#A9BCD4] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]/40 transition-colors text-base"
                    >
                      <Calendar size={20} aria-hidden="true" />
                      <span>{lang === 'ar' ? 'أضف للتقويم' : 'Add to Calendar'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
