import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  Users, Bell, Settings, ShieldCheck, AlertTriangle,
  CheckCircle, XCircle, Clock, UserPlus, FileText, Briefcase,
  TrendingUp, Calendar, CircleDot,
  Folder, Award, MessageSquare, Zap, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserProfileSettings from './UserProfileSettings';
import { db } from '../../config/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { toast } from '../../utils/toast';

export default function SupervisorDashboard() {
  const { lang } = useLanguage();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('team');

  const supervisorName = currentUser?.name || (lang === 'ar' ? 'المشرف حمزة' : 'Supervisor Hamza');
  const supervisorEmail = currentUser?.email || 'hamza@gitm.ma';

  const [teamMembers, setTeamMembers] = useState([]);
  const [progressReports, setProgressReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const usersList = [];
        usersSnap.forEach(docSnap => {
          const data = docSnap.data();
          if (data.email !== supervisorEmail) {
            usersList.push({
              id: docSnap.id,
              name: data.name || data.firstName || 'Unknown',
              nameAr: data.name || data.firstName || 'مجهول',
              role: data.role || 'member',
              roleAr: data.role || 'عضو',
              status: Math.random() > 0.5 ? 'online' : 'offline',
              lastActive: new Date().toISOString().split('T')[0],
              avatar: (data.name || data.firstName || 'U').charAt(0).toUpperCase(),
              color: 'from-[#B4552D] to-[#B4552D]'
            });
          }
        });
        setTeamMembers(usersList);

        const projectsSnap = await getDocs(collection(db, 'projects'));
        const projectsList = [];
        projectsSnap.forEach(docSnap => {
          const data = docSnap.data();
          const tasks = data.tasks || [];
          const completedTasks = tasks.filter(t => t.status === 'completed').length;
          const totalTasks = tasks.length || 1;
          const progress = Math.round((completedTasks / totalTasks) * 100);
          let status = 'on-track';
          if (progress < 30) status = 'delayed';
          else if (progress < 60) status = 'at-risk';

          projectsList.push({
            id: docSnap.id,
            project: data.title_en || 'Untitled',
            projectAr: data.title_ar || data.title_en || 'مشروع بدون اسم',
            progress: data.progress || progress,
            deadline: data.deadline || '2026-12-31',
            status: status,
            lead: data.creatorName || 'Unknown',
            tasks: totalTasks,
            completedTasks: completedTasks,
            color: 'from-[#B4552D] to-[#B4552D]'
          });
        });
        setProgressReports(projectsList);
      } catch (error) {
        console.error("Error fetching supervisor data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [supervisorEmail]);

  const [approvalRequests, setApprovalRequests] = useState([
    { id: 1, type: 'member', typeAr: 'عضو جديد', title: 'New Member Request: Hamid El Ouardi', titleAr: 'طلب عضوية جديد: حميد الوردي', description: 'Computer Science student at ENSAM requesting to join as developer.', descriptionAr: 'طالب علوم حاسوب في ENSAM يطلب الانضمام كمطور.', submittedDate: '2026-06-26', priority: 'medium', icon: UserPlus },
    { id: 2, type: 'project', typeAr: 'اقتراح مشروع', title: 'Project Proposal: Autonomous Robot Arm v2', titleAr: 'اقتراح مشروع: ذراع الروبوت المستقل v2', description: 'Fatima proposes Phase 2 of the robot arm with 6-DOF motion.', descriptionAr: 'تقترح فاطمة المرحلة الثانية من ذراع الروبوت بحركة 6 محاور.', submittedDate: '2026-06-25', priority: 'high', icon: Folder },
    { id: 3, type: 'content', typeAr: 'طلب نشر', title: 'Content Publish: Partnership Press Release', titleAr: 'طلب نشر: بيان صحفي عن الشراكة', description: 'Media Team requests approval to publish the Microsoft partnership announcement.', descriptionAr: 'يطلب فريق الإعلام الموافقة على نشر إعلان الشراكة مع مايكروسوفت.', submittedDate: '2026-06-24', priority: 'high', icon: FileText },
    { id: 4, type: 'member', typeAr: 'عضو جديد', title: 'New Member Request: Layla Mansouri', titleAr: 'طلب عضوية جديد: ليلى المنصوري', description: 'UI/UX Designer from EMI, specializing in mobile app design.', descriptionAr: 'مصممة واجهة مستخدم من EMI، متخصصة في تصميم تطبيقات الهاتف.', submittedDate: '2026-06-23', priority: 'low', icon: UserPlus },
  ]);

  const [notifications] = useState([
    { id: 1, type: 'success', icon: UserPlus, message: 'Ahmed Ali joined as a new student member.', messageAr: 'أحمد علي انضم كعضو طالب جديد.', time: '2 hours ago', timeAr: 'قبل ساعتين', date: '2026-06-27' },
    { id: 2, type: 'success', icon: CheckCircle, message: 'GITM Website Redesign: All milestones completed ahead of schedule.', messageAr: 'إعادة تصميم الموقع: تم إكمال جميع المراحل قبل الموعد.', time: '5 hours ago', timeAr: 'قبل 5 ساعات', date: '2026-06-27' },
    { id: 3, type: 'warning', icon: AlertTriangle, message: 'Smart Drone Controller project is at risk of missing its deadline.', messageAr: 'مشروع وحدة تحكم الطائرة في خطر تجاوز الموعد النهائي.', time: '1 day ago', timeAr: 'قبل يوم', date: '2026-06-26' },
    { id: 4, type: 'info', icon: Award, message: 'Aymane Benali earned the "AI Expert" badge for completing Edge AI certification.', messageAr: 'أيمن بنعلي حصل على شارة "خبير ذكاء اصطناعي" بعد إكمال شهادة Edge AI.', time: '2 days ago', timeAr: 'قبل يومين', date: '2026-06-25' },
    { id: 5, type: 'info', icon: MessageSquare, message: 'New comment on IoT Cloud Platform v2 design review from Dr. Amine.', messageAr: 'تعليق جديد على مراجعة تصميم منصة IoT v2 من د. أمين.', time: '2 days ago', timeAr: 'قبل يومين', date: '2026-06-25' },
    { id: 6, type: 'success', icon: Briefcase, message: 'Microsoft Morocco partnership agreement has been finalized and signed.', messageAr: 'تم إنهاء وتوقيع اتفاقية الشراكة مع مايكروسوفت المغرب.', time: '3 days ago', timeAr: 'قبل 3 أيام', date: '2026-06-24' },
    { id: 7, type: 'warning', icon: Clock, message: 'Reminder: Monthly team review meeting scheduled for June 28th.', messageAr: 'تذكير: اجتماع مراجعة الفريق الشهري مجدول ليوم 28 يونيو.', time: '3 days ago', timeAr: 'قبل 3 أيام', date: '2026-06-24' },
    { id: 8, type: 'info', icon: Zap, message: 'System update: Dashboard performance improvements deployed.', messageAr: 'تحديث النظام: تم نشر تحسينات أداء لوحة التحكم.', time: '4 days ago', timeAr: 'قبل 4 أيام', date: '2026-06-23' },
  ]);

  const handleApprove = (id) => {
    setApprovalRequests(prev => prev.filter(r => r.id !== id));
    toast.success(lang === 'ar' ? 'تمت الموافقة بنجاح' : 'Approved successfully');
  };

  const handleReject = (id) => {
    setApprovalRequests(prev => prev.filter(r => r.id !== id));
    toast.error(lang === 'ar' ? 'تم الرفض' : 'Request rejected');
  };

  const statusConfig = {
    'on-track': { label: lang === 'ar' ? 'على المسار' : 'On Track', color: 'bg-[#EDE3C8] text-[#122E22] dark:bg-[#221B14]/30 dark:text-[#2E6B4F]' },
    'at-risk': { label: lang === 'ar' ? 'في خطر' : 'At Risk', color: 'bg-[#F3E6C8] text-[#7E3A1E] dark:bg-[#221B14]/30 dark:text-[#C99B2F]' },
    'delayed': { label: lang === 'ar' ? 'متأخر' : 'Delayed', color: 'bg-[#F3E6CF] text-[#8A3E20] dark:bg-[#1E4D3B]/30 dark:text-[#C99B2F]' },
  };

  const notifColors = {
    success: 'border-[#D8C9A3] dark:border-[#2B2118]/40 bg-[#F6EFE3]/50 dark:bg-[#221B14]/10',
    warning: 'border-[#EAD9A8] dark:border-[#2B2118]/40 bg-[#F6EFE3]/50 dark:bg-[#221B14]/10',
    info: 'border-[#E7DCC6] dark:border-[#1E4D3B]/40 bg-[#F6EFE3]/50 dark:bg-[#1E4D3B]/10',
  };

  const notifIconColors = {
    success: 'text-[#1E4D3B]',
    warning: 'text-[#B4552D]',
    info: 'text-[#B4552D]',
  };

  const tabs = [
    { id: 'team', icon: Users, label: lang === 'ar' ? 'نظرة عامة على الفريق' : 'Team Overview' },
    { id: 'reports', icon: TrendingUp, label: lang === 'ar' ? 'تقارير التقدم' : 'Progress Reports' },
    { id: 'approvals', icon: ShieldCheck, label: lang === 'ar' ? 'طلبات الموافقة' : 'Approvals' },
    { id: 'notifications', icon: Bell, label: lang === 'ar' ? 'الإشعارات' : 'Notifications' },
    { id: 'profile', icon: Settings, label: lang === 'ar' ? 'الملف الشخصي' : 'Profile & Settings' },
  ];

  const cardVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.35, ease: 'easeOut' } }),
  };

  return (
    <div className={`flex flex-col md:flex-row gap-5 md:gap-6 animate-fade-in-up pb-12 md:pb-10 md:min-h-screen relative w-full max-w-[100vw] overflow-x-hidden ${lang === 'ar' ? 'md:flex-row-reverse' : ''}`}>

      {/* Mobile Header + Scrollable Top Tabs */}
      <div className="md:hidden space-y-3 w-full min-w-0">
        <div className="flex items-center justify-between bg-[#FFFDF7]/95 dark:bg-[#17110C]/95 backdrop-blur-md p-4 rounded-2xl border border-[#E7DCC6] dark:border-[#2B2118] shadow-sm">
          <div className="min-w-0">
            <h2 className="text-lg font-sans font-bold tracking-tight text-[#1E4D3B] dark:text-[#FFF8EC] truncate">
              {lang === 'ar' ? 'بوابة المشرف' : 'Supervisor Portal'}
            </h2>
            <p className="text-xs text-[#4A3F33] dark:text-[#D9B98A] mt-0.5 truncate">{supervisorName}</p>
          </div>
          <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-tr from-[#B4552D] to-[#B4552D] flex items-center justify-center text-[#FFF8EC] font-bold shadow-md">
            {supervisorName?.charAt(0) || 'S'}
          </div>
        </div>

        <nav
          aria-label={lang === 'ar' ? 'تبويبات بوابة المشرف' : 'Supervisor portal tabs'}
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
                    ? 'bg-[#B4552D] text-[#FFF8EC] border-[#B4552D] shadow-sm'
                    : 'bg-[#FFFDF7] dark:bg-[#17110C] text-[#3A2F22] dark:text-[#E7DCC6] border-[#E7DCC6] dark:border-[#2B2118]'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate max-w-[130px]">{tab.label}</span>
                {tab.id === 'approvals' && approvalRequests.length > 0 && (
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-[#FFFDF7]/25 text-[#FFF8EC]' : 'bg-[#F3E6CF] text-[#8A3E20] dark:bg-[#1E4D3B]/40 dark:text-[#D9B98A]'}`}>
                    {approvalRequests.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:block w-full md:w-64 shrink-0 min-w-0">
        <div className="glass-card rounded-3xl p-4 sticky top-24 border border-[#E7DCC6] dark:border-[#1E4D3B]/30 shadow-xl">
          <div className="mb-6 px-2">
            <h2 className="text-xl font-sans font-bold tracking-tight text-[#1E4D3B] dark:text-[#FFF8EC]">{lang === 'ar' ? 'بوابة المشرف' : 'Supervisor Portal'}</h2>
            <p className="text-xs text-[#6B5D4F] dark:text-[#A08B6D] mt-1 truncate">{supervisorName}</p>
          </div>
          <nav className="space-y-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm ${
                    activeTab === tab.id
                      ? 'bg-[#B4552D] text-[#FFF8EC] shadow-sm'
                      : 'text-[#4A3F33] dark:text-[#A08B6D] hover:bg-[#EFE6D2] dark:hover:bg-[#2B2118]'
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{tab.label}</span>
                  {tab.id === 'approvals' && approvalRequests.length > 0 && (
                    <span className="ms-auto bg-[#FFFDF7]/30 text-[#FFF8EC] text-xs font-bold px-2 py-0.5 rounded-full shrink-0">{approvalRequests.length}</span>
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
          <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="space-y-5 md:space-y-6">

            {/* ═══════════════ TEAM OVERVIEW TAB ═══════════════ */}
            {activeTab === 'team' && (
              <div className="space-y-5 md:space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-xl md:text-2xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC] flex items-center gap-2">
                    <Users className="text-[#B4552D] shrink-0" />
                    <span>{lang === 'ar' ? 'نظرة عامة على الفريق' : 'Team Overview'}</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1.5 bg-[#EDE3C8] dark:bg-[#221B14]/30 text-[#122E22] dark:text-[#7A9B7E] rounded-full text-xs font-bold flex items-center gap-1.5">
                      <CircleDot size={11} /> {teamMembers.filter(m => m.status === 'online').length} {lang === 'ar' ? 'متصل' : 'Online'}
                    </span>
                    <span className="px-3 py-1.5 bg-[#EFE6D2] dark:bg-[#221B14] text-[#3A2F22] dark:text-[#E7DCC6] rounded-full text-xs font-bold">
                      {teamMembers.length} {lang === 'ar' ? 'أعضاء' : 'Members'}
                    </span>
                  </div>
                </div>

                {teamMembers.length === 0 ? (
                  <div className="glass-card rounded-2xl p-8 text-center border border-[#E7DCC6] dark:border-[#2B2118] text-sm text-[#4A3F33] dark:text-[#D9B98A]">
                    {lang === 'ar' ? 'لا يوجد أعضاء مسجلون في الفريق حالياً.' : 'No team members found right now.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {teamMembers.map((member, i) => (
                      <motion.div
                        key={member.id}
                        custom={i}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        className="glass-card rounded-2xl p-4 sm:p-5 border border-[#E7DCC6]/70 dark:border-[#2B2118] hover:shadow-md transition-shadow overflow-hidden"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="relative shrink-0">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${member.color} flex items-center justify-center text-[#FFF8EC] font-bold text-sm shadow-md`}>
                              {member.avatar}
                            </div>
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#FFFDF7] dark:border-[#17110C] ${
                              member.status === 'online' ? 'bg-[#1E4D3B]' : 'bg-[#A08B6D]'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm sm:text-base text-[#1E4D3B] dark:text-[#FFF8EC] truncate">{lang === 'ar' ? member.nameAr : member.name}</h4>
                            <p className="text-xs text-[#4A3F33] dark:text-[#D9B98A] capitalize truncate">{lang === 'ar' ? member.roleAr : member.role}</p>
                          </div>
                          <div className="text-end shrink-0">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-block ${
                              member.status === 'online'
                                ? 'bg-[#EDE3C8] text-[#122E22] dark:bg-[#221B14]/30 dark:text-[#2E6B4F]'
                                : 'bg-[#EFE6D2] text-[#4A3F33] dark:bg-[#221B14] dark:text-[#D9B98A]'
                            }`}>
                              {member.status === 'online' ? (lang === 'ar' ? 'متصل' : 'Online') : (lang === 'ar' ? 'غير متصل' : 'Offline')}
                            </span>
                            <p className="text-xs text-[#4A3F33] dark:text-[#A08B6D] mt-1 flex items-center gap-1 justify-end">
                              <Clock size={11} /> {member.lastActive}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ PROGRESS REPORTS TAB ═══════════════ */}
            {activeTab === 'reports' && (
              <div className="space-y-5 md:space-y-6">
                <h3 className="text-xl md:text-2xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC] flex items-center gap-2">
                  <TrendingUp className="text-[#1E4D3B] shrink-0" />
                  <span>{lang === 'ar' ? 'تقارير تقدم المشاريع' : 'Project Progress Reports'}</span>
                </h3>

                {/* Overview Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                  {[
                    { label: lang === 'ar' ? 'المشاريع النشطة' : 'Active Projects', value: progressReports.length, icon: Folder, color: 'text-[#B4552D]', bg: 'bg-[#F6EFE3] dark:bg-[#1E4D3B]/20' },
                    { label: lang === 'ar' ? 'على المسار' : 'On Track', value: progressReports.filter(p => p.status === 'on-track').length, icon: CheckCircle, color: 'text-[#1E4D3B]', bg: 'bg-[#F6EFE3] dark:bg-[#221B14]/20' },
                    { label: lang === 'ar' ? 'في خطر' : 'At Risk', value: progressReports.filter(p => p.status === 'at-risk').length, icon: AlertTriangle, color: 'text-[#B4552D]', bg: 'bg-[#F6EFE3] dark:bg-[#221B14]/20' },
                    { label: lang === 'ar' ? 'متأخرة' : 'Delayed', value: progressReports.filter(p => p.status === 'delayed').length, icon: Clock, color: 'text-[#B4552D]', bg: 'bg-[#F6EFE3] dark:bg-[#1E4D3B]/20' },
                  ].map((stat, i) => (
                    <motion.div
                      key={i}
                      custom={i}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      className={`glass-card rounded-2xl p-4 text-center border border-[#E7DCC6]/70 dark:border-[#2B2118] ${stat.bg}`}
                    >
                      <stat.icon className={`mx-auto mb-2 ${stat.color}`} size={22} />
                      <p className="text-2xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC]">{stat.value}</p>
                      <p className="text-xs text-[#4A3F33] dark:text-[#D9B98A] font-semibold mt-1">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Project Cards */}
                {progressReports.length === 0 ? (
                  <div className="glass-card rounded-2xl p-8 text-center border border-[#E7DCC6] dark:border-[#2B2118] text-sm text-[#4A3F33] dark:text-[#D9B98A]">
                    {lang === 'ar' ? 'لا توجد تقارير مشاريع متاحة حالياً.' : 'No project reports available right now.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                    {progressReports.map((project, i) => (
                      <motion.div
                        key={project.id}
                        custom={i}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        className="glass-card rounded-2xl p-4 sm:p-6 border border-[#E7DCC6]/70 dark:border-[#2B2118] relative overflow-hidden"
                      >
                        <div className={`absolute top-0 ${lang === 'ar' ? 'right-0' : 'left-0'} w-1.5 h-full bg-gradient-to-b ${project.color}`} />

                        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-4">
                          <div className="min-w-0">
                            <h4 className="font-bold text-base sm:text-lg text-[#1E4D3B] dark:text-[#FFF8EC] break-words">{lang === 'ar' ? project.projectAr : project.project}</h4>
                            <p className="text-xs text-[#4A3F33] dark:text-[#D9B98A] mt-1">{lang === 'ar' ? 'المسؤول: ' : 'Lead: '}{project.lead}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${statusConfig[project.status].color}`}>
                            {statusConfig[project.status].label}
                          </span>
                        </div>

                        <div className="mb-4">
                          <div className="flex justify-between text-xs font-bold text-[#4A3F33] dark:text-[#D9B98A] mb-2">
                            <span>{lang === 'ar' ? 'التقدم' : 'Progress'}</span>
                            <span>{project.progress}%</span>
                          </div>
                          <div className="w-full bg-[#E7DCC6] dark:bg-[#3A2F22] rounded-full h-3 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${project.progress}%` }}
                              transition={{ delay: 0.2 + i * 0.08, duration: 0.6 }}
                              className={`h-full rounded-full bg-gradient-to-r ${project.color}`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-[#F6EFE3] dark:bg-[#221B14]/60 rounded-xl text-center">
                            <p className="text-xs text-[#4A3F33] dark:text-[#A08B6D] mb-1">{lang === 'ar' ? 'الموعد النهائي' : 'Deadline'}</p>
                            <p className="text-xs sm:text-sm font-bold text-[#1E4D3B] dark:text-[#FFF8EC] flex items-center justify-center gap-1">
                              <Calendar size={12} /> {project.deadline}
                            </p>
                          </div>
                          <div className="p-3 bg-[#F6EFE3] dark:bg-[#221B14]/60 rounded-xl text-center">
                            <p className="text-xs text-[#4A3F33] dark:text-[#A08B6D] mb-1">{lang === 'ar' ? 'المهام' : 'Tasks'}</p>
                            <p className="text-xs sm:text-sm font-bold text-[#1E4D3B] dark:text-[#FFF8EC] flex items-center justify-center gap-1">
                              <Target size={12} /> {project.completedTasks}/{project.tasks}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ APPROVALS TAB ═══════════════ */}
            {activeTab === 'approvals' && (
              <div className="space-y-5 md:space-y-6">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <h3 className="text-xl md:text-2xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC] flex items-center gap-2">
                    <ShieldCheck className="text-[#B4552D] shrink-0" />
                    <span>{lang === 'ar' ? 'طلبات الموافقة المعلقة' : 'Pending Approvals'}</span>
                  </h3>
                  <span className="px-3.5 py-1.5 bg-[#F3E6CF] dark:bg-[#1E4D3B]/30 text-[#8A3E20] dark:text-[#D9B98A] rounded-full text-xs sm:text-sm font-bold">
                    {approvalRequests.length} {lang === 'ar' ? 'بانتظار' : 'Pending'}
                  </span>
                </div>

                {approvalRequests.length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-8 sm:p-12 text-center">
                    <CheckCircle className="mx-auto text-[#1E4D3B] mb-3" size={44} />
                    <h4 className="text-lg sm:text-xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-2">{lang === 'ar' ? 'لا توجد طلبات معلقة!' : 'No Pending Requests!'}</h4>
                    <p className="text-sm text-[#4A3F33] dark:text-[#D9B98A]">{lang === 'ar' ? 'تمت معالجة جميع الطلبات.' : 'All approval requests have been processed.'}</p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {approvalRequests.map((req, i) => {
                      const ReqIcon = req.icon;
                      return (
                        <motion.div
                          key={req.id}
                          custom={i}
                          variants={cardVariants}
                          initial="hidden"
                          animate="visible"
                          className="glass-card rounded-2xl p-4 sm:p-6 border border-[#E7DCC6]/70 dark:border-[#2B2118] overflow-hidden"
                        >
                          <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span className={`px-2.5 py-1 rounded-full text-xs uppercase font-bold ${
                                  req.type === 'member' ? 'bg-[#F3E6CF] text-[#8A3E20] dark:bg-[#1E4D3B]/30 dark:text-[#D9B98A]'
                                    : req.type === 'project' ? 'bg-[#F3E6CF] text-[#8A3E20] dark:bg-[#1E4D3B]/30 dark:text-[#D9B98A]'
                                      : 'bg-[#EDE3C8] text-[#122E22] dark:bg-[#221B14]/30 dark:text-[#7A9B7E]'
                                }`}>
                                  {lang === 'ar' ? req.typeAr : req.type}
                                </span>
                                <span className={`px-2.5 py-1 rounded-full text-xs uppercase font-bold ${
                                  req.priority === 'high' ? 'bg-[#F3E6CF] text-[#8A3E20] dark:bg-[#1E4D3B]/30 dark:text-[#D9B98A]'
                                    : req.priority === 'medium' ? 'bg-[#F3E6C8] text-[#7E3A1E] dark:bg-[#221B14]/30 dark:text-[#D9B45C]'
                                      : 'bg-[#EFE6D2] text-[#3A2F22] dark:bg-[#3A2F22] dark:text-[#D9B98A]'
                                }`}>{req.priority}</span>
                              </div>

                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 shrink-0 bg-[#EFE6D2] dark:bg-[#221B14] rounded-xl flex items-center justify-center mt-0.5">
                                  <ReqIcon size={20} className="text-[#B4552D]" />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-bold text-sm sm:text-base text-[#1E4D3B] dark:text-[#FFF8EC] break-words">{lang === 'ar' ? req.titleAr : req.title}</h4>
                                  <p className="text-xs sm:text-sm text-[#4A3F33] dark:text-[#D9B98A] mt-1 leading-relaxed">{lang === 'ar' ? req.descriptionAr : req.description}</p>
                                  <p className="text-xs text-[#4A3F33] dark:text-[#A08B6D] mt-2 flex items-center gap-1"><Clock size={12} /> {req.submittedDate}</p>
                                </div>
                              </div>
                            </div>

                            <div className="flex md:flex-col gap-2.5 md:justify-center">
                              <button
                                type="button"
                                onClick={() => handleApprove(req.id)}
                                className="flex-1 md:flex-none min-h-[44px] bg-gradient-to-r from-[#1E4D3B] to-[#B4552D] text-[#FFF8EC] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg transition-all"
                              >
                                <CheckCircle size={16} /> {lang === 'ar' ? 'موافقة' : 'Approve'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReject(req.id)}
                                className="flex-1 md:flex-none min-h-[44px] bg-[#EFE6D2] dark:bg-[#221B14] text-[#B4552D] dark:text-[#C99B2F] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#F6EFE3] dark:hover:bg-[#1E4D3B]/20 transition-colors"
                              >
                                <XCircle size={16} /> {lang === 'ar' ? 'رفض' : 'Reject'}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ NOTIFICATIONS TAB ═══════════════ */}
            {activeTab === 'notifications' && (
              <div className="space-y-5 md:space-y-6">
                <h3 className="text-xl md:text-2xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC] flex items-center gap-2">
                  <Bell className="text-[#B4552D] shrink-0" />
                  <span>{lang === 'ar' ? 'الإشعارات والتحديثات' : 'Notifications & Updates'}</span>
                </h3>

                <div className="space-y-3">
                  {notifications.map((notif, i) => {
                    const NotifIcon = notif.icon;
                    return (
                      <motion.div
                        key={notif.id}
                        custom={i}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        className={`p-4 border rounded-2xl ${notifColors[notif.type]} transition-all hover:shadow-sm`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            notif.type === 'success' ? 'bg-[#EDE3C8] dark:bg-[#221B14]/30'
                              : notif.type === 'warning' ? 'bg-[#F3E6C8] dark:bg-[#221B14]/30'
                                : 'bg-[#F3E6CF] dark:bg-[#1E4D3B]/30'
                          }`}>
                            <NotifIcon size={18} className={notifIconColors[notif.type]} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#1E4D3B] dark:text-[#FFF8EC] leading-relaxed break-words">
                              {lang === 'ar' ? notif.messageAr : notif.message}
                            </p>
                            <p className="text-xs text-[#4A3F33] dark:text-[#A08B6D] mt-1 flex items-center gap-1">
                              <Clock size={11} /> {lang === 'ar' ? notif.timeAr : notif.time}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ═══════════════ PROFILE TAB ═══════════════ */}
            {activeTab === 'profile' && (
              <UserProfileSettings currentUser={{
                name: supervisorName,
                role: 'supervisor',
                email: supervisorEmail,
                badges: currentUser?.badges || ['lab_manager', 'admin'],
                membershipId: currentUser?.membershipId || 'GITM-SUP-001'
              }} />
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
