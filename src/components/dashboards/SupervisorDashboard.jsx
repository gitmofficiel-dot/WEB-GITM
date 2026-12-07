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
              color: 'from-[#0F2A4A] to-[#1D6FE0]'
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
            color: 'from-[#0F2A4A] to-[#1D6FE0]'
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
    'on-track': { label: lang === 'ar' ? 'على المسار' : 'On Track', color: 'bg-[#EAF2FB] text-[#0B1B30] dark:bg-[#12263F]/30 dark:text-[#1D6FE0]' },
    'at-risk': { label: lang === 'ar' ? 'في خطر' : 'At Risk', color: 'bg-[#EEF4FB] text-[#7E3A1E] dark:bg-[#12263F]/30 dark:text-[#9C7A1E]' },
    'delayed': { label: lang === 'ar' ? 'متأخر' : 'Delayed', color: 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#9C7A1E]' },
  };

  const notifColors = {
    success: 'border-[#C9D9EE] dark:border-[#23405F]/40 bg-[#FFFFFF]/50 dark:bg-[#12263F]/10',
    warning: 'border-[#EAD9A8] dark:border-[#23405F]/40 bg-[#FFFFFF]/50 dark:bg-[#12263F]/10',
    info: 'border-[#E2E8F0] dark:border-[#0F2A4A]/40 bg-[#FFFFFF]/50 dark:bg-[#0F2A4A]/10',
  };

  const notifIconColors = {
    success: 'text-[#0F2A4A]',
    warning: 'text-[#1D6FE0]',
    info: 'text-[#1D6FE0]',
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
        <div className="flex items-center justify-between bg-[#FFFFFF]/95 dark:bg-[#0B1B30]/95 backdrop-blur-md p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#23405F] shadow-sm">
          <div className="min-w-0">
            <h2 className="text-lg font-sans font-bold tracking-tight text-[#0F2A4A] dark:text-[#FFF8EC] truncate">
              {lang === 'ar' ? 'بوابة المشرف' : 'Supervisor Portal'}
            </h2>
            <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4] mt-0.5 truncate">{supervisorName}</p>
          </div>
          <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-tr from-[#0F2A4A] to-[#1D6FE0] flex items-center justify-center text-[#FFF8EC] font-bold shadow-md">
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
                    ? 'bg-[#B4552D] text-[#FFF8EC] border-[#1D6FE0] shadow-sm'
                    : 'bg-[#FFFFFF] dark:bg-[#0B1B30] text-[#23405F] dark:text-[#E2E8F0] border-[#E2E8F0] dark:border-[#23405F]'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate max-w-[130px]">{tab.label}</span>
                {tab.id === 'approvals' && approvalRequests.length > 0 && (
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-[#FFFFFF]/25 text-[#FFF8EC]' : 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/40 dark:text-[#A9BCD4]'}`}>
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
        <div className="glass-card rounded-3xl p-4 sticky top-24 border border-[#E2E8F0] dark:border-[#0F2A4A]/30 shadow-xl">
          <div className="mb-6 px-2">
            <h2 className="text-xl font-sans font-bold tracking-tight text-[#0F2A4A] dark:text-[#FFF8EC]">{lang === 'ar' ? 'بوابة المشرف' : 'Supervisor Portal'}</h2>
            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mt-1 truncate">{supervisorName}</p>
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
                      : 'text-[#5B6B82] dark:text-[#7C8DA6] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]'
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{tab.label}</span>
                  {tab.id === 'approvals' && approvalRequests.length > 0 && (
                    <span className="ms-auto bg-[#FFFFFF]/30 text-[#FFF8EC] text-xs font-bold px-2 py-0.5 rounded-full shrink-0">{approvalRequests.length}</span>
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
                  <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2">
                    <Users className="text-[#1D6FE0] shrink-0" />
                    <span>{lang === 'ar' ? 'نظرة عامة على الفريق' : 'Team Overview'}</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1.5 bg-[#EAF2FB] dark:bg-[#12263F]/30 text-[#0B1B30] dark:text-[#7FB3E8] rounded-full text-xs font-bold flex items-center gap-1.5">
                      <CircleDot size={11} /> {teamMembers.filter(m => m.status === 'online').length} {lang === 'ar' ? 'متصل' : 'Online'}
                    </span>
                    <span className="px-3 py-1.5 bg-[#EEF4FB] dark:bg-[#12263F] text-[#23405F] dark:text-[#E2E8F0] rounded-full text-xs font-bold">
                      {teamMembers.length} {lang === 'ar' ? 'أعضاء' : 'Members'}
                    </span>
                  </div>
                </div>

                {teamMembers.length === 0 ? (
                  <div className="glass-card rounded-2xl p-8 text-center border border-[#E2E8F0] dark:border-[#23405F] text-sm text-[#5B6B82] dark:text-[#A9BCD4]">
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
                        className="glass-card rounded-2xl p-4 sm:p-5 border border-[#E2E8F0]/70 dark:border-[#23405F] hover:shadow-md transition-shadow overflow-hidden"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="relative shrink-0">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${member.color} flex items-center justify-center text-[#FFF8EC] font-bold text-sm shadow-md`}>
                              {member.avatar}
                            </div>
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#FFFFFF] dark:border-[#0B1B30] ${
                              member.status === 'online' ? 'bg-[#0F2A4A]' : 'bg-[#7C8DA6]'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm sm:text-base text-[#0F2A4A] dark:text-[#FFF8EC] truncate">{lang === 'ar' ? member.nameAr : member.name}</h4>
                            <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4] capitalize truncate">{lang === 'ar' ? member.roleAr : member.role}</p>
                          </div>
                          <div className="text-end shrink-0">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-block ${
                              member.status === 'online'
                                ? 'bg-[#EAF2FB] text-[#0B1B30] dark:bg-[#12263F]/30 dark:text-[#1D6FE0]'
                                : 'bg-[#EEF4FB] text-[#5B6B82] dark:bg-[#12263F] dark:text-[#A9BCD4]'
                            }`}>
                              {member.status === 'online' ? (lang === 'ar' ? 'متصل' : 'Online') : (lang === 'ar' ? 'غير متصل' : 'Offline')}
                            </span>
                            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mt-1 flex items-center gap-1 justify-end">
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
                <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2">
                  <TrendingUp className="text-[#0F2A4A] shrink-0" />
                  <span>{lang === 'ar' ? 'تقارير تقدم المشاريع' : 'Project Progress Reports'}</span>
                </h3>

                {/* Overview Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                  {[
                    { label: lang === 'ar' ? 'المشاريع النشطة' : 'Active Projects', value: progressReports.length, icon: Folder, color: 'text-[#1D6FE0]', bg: 'bg-[#FFFFFF] dark:bg-[#0F2A4A]/20' },
                    { label: lang === 'ar' ? 'على المسار' : 'On Track', value: progressReports.filter(p => p.status === 'on-track').length, icon: CheckCircle, color: 'text-[#0F2A4A]', bg: 'bg-[#FFFFFF] dark:bg-[#12263F]/20' },
                    { label: lang === 'ar' ? 'في خطر' : 'At Risk', value: progressReports.filter(p => p.status === 'at-risk').length, icon: AlertTriangle, color: 'text-[#1D6FE0]', bg: 'bg-[#FFFFFF] dark:bg-[#12263F]/20' },
                    { label: lang === 'ar' ? 'متأخرة' : 'Delayed', value: progressReports.filter(p => p.status === 'delayed').length, icon: Clock, color: 'text-[#1D6FE0]', bg: 'bg-[#FFFFFF] dark:bg-[#0F2A4A]/20' },
                  ].map((stat, i) => (
                    <motion.div
                      key={i}
                      custom={i}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      className={`glass-card rounded-2xl p-4 text-center border border-[#E2E8F0]/70 dark:border-[#23405F] ${stat.bg}`}
                    >
                      <stat.icon className={`mx-auto mb-2 ${stat.color}`} size={22} />
                      <p className="text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{stat.value}</p>
                      <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4] font-semibold mt-1">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Project Cards */}
                {progressReports.length === 0 ? (
                  <div className="glass-card rounded-2xl p-8 text-center border border-[#E2E8F0] dark:border-[#23405F] text-sm text-[#5B6B82] dark:text-[#A9BCD4]">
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
                        className="glass-card rounded-2xl p-4 sm:p-6 border border-[#E2E8F0]/70 dark:border-[#23405F] relative overflow-hidden"
                      >
                        <div className={`absolute top-0 ${lang === 'ar' ? 'right-0' : 'left-0'} w-1.5 h-full bg-gradient-to-b ${project.color}`} />

                        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-4">
                          <div className="min-w-0">
                            <h4 className="font-bold text-base sm:text-lg text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{lang === 'ar' ? project.projectAr : project.project}</h4>
                            <p className="text-xs text-[#5B6B82] dark:text-[#A9BCD4] mt-1">{lang === 'ar' ? 'المسؤول: ' : 'Lead: '}{project.lead}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${statusConfig[project.status].color}`}>
                            {statusConfig[project.status].label}
                          </span>
                        </div>

                        <div className="mb-4">
                          <div className="flex justify-between text-xs font-bold text-[#5B6B82] dark:text-[#A9BCD4] mb-2">
                            <span>{lang === 'ar' ? 'التقدم' : 'Progress'}</span>
                            <span>{project.progress}%</span>
                          </div>
                          <div className="w-full bg-[#E2E8F0] dark:bg-[#23405F] rounded-full h-3 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${project.progress}%` }}
                              transition={{ delay: 0.2 + i * 0.08, duration: 0.6 }}
                              className={`h-full rounded-full bg-gradient-to-r ${project.color}`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-[#FFFFFF] dark:bg-[#12263F]/60 rounded-xl text-center">
                            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mb-1">{lang === 'ar' ? 'الموعد النهائي' : 'Deadline'}</p>
                            <p className="text-xs sm:text-sm font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center justify-center gap-1">
                              <Calendar size={12} /> {project.deadline}
                            </p>
                          </div>
                          <div className="p-3 bg-[#FFFFFF] dark:bg-[#12263F]/60 rounded-xl text-center">
                            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mb-1">{lang === 'ar' ? 'المهام' : 'Tasks'}</p>
                            <p className="text-xs sm:text-sm font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center justify-center gap-1">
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
                  <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2">
                    <ShieldCheck className="text-[#1D6FE0] shrink-0" />
                    <span>{lang === 'ar' ? 'طلبات الموافقة المعلقة' : 'Pending Approvals'}</span>
                  </h3>
                  <span className="px-3.5 py-1.5 bg-[#EEF4FB] dark:bg-[#0F2A4A]/30 text-[#8A3E20] dark:text-[#A9BCD4] rounded-full text-xs sm:text-sm font-bold">
                    {approvalRequests.length} {lang === 'ar' ? 'بانتظار' : 'Pending'}
                  </span>
                </div>

                {approvalRequests.length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-8 sm:p-12 text-center">
                    <CheckCircle className="mx-auto text-[#0F2A4A] mb-3" size={44} />
                    <h4 className="text-lg sm:text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2">{lang === 'ar' ? 'لا توجد طلبات معلقة!' : 'No Pending Requests!'}</h4>
                    <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4]">{lang === 'ar' ? 'تمت معالجة جميع الطلبات.' : 'All approval requests have been processed.'}</p>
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
                          className="glass-card rounded-2xl p-4 sm:p-6 border border-[#E2E8F0]/70 dark:border-[#23405F] overflow-hidden"
                        >
                          <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span className={`px-2.5 py-1 rounded-full text-xs uppercase font-bold ${
                                  req.type === 'member' ? 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#A9BCD4]'
                                    : req.type === 'project' ? 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#A9BCD4]'
                                      : 'bg-[#EAF2FB] text-[#0B1B30] dark:bg-[#12263F]/30 dark:text-[#7FB3E8]'
                                }`}>
                                  {lang === 'ar' ? req.typeAr : req.type}
                                </span>
                                <span className={`px-2.5 py-1 rounded-full text-xs uppercase font-bold ${
                                  req.priority === 'high' ? 'bg-[#EEF4FB] text-[#8A3E20] dark:bg-[#0F2A4A]/30 dark:text-[#A9BCD4]'
                                    : req.priority === 'medium' ? 'bg-[#EEF4FB] text-[#7E3A1E] dark:bg-[#12263F]/30 dark:text-[#E3C26A]'
                                      : 'bg-[#EEF4FB] text-[#23405F] dark:bg-[#23405F] dark:text-[#A9BCD4]'
                                }`}>{req.priority}</span>
                              </div>

                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 shrink-0 bg-[#EEF4FB] dark:bg-[#12263F] rounded-xl flex items-center justify-center mt-0.5">
                                  <ReqIcon size={20} className="text-[#1D6FE0]" />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-bold text-sm sm:text-base text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{lang === 'ar' ? req.titleAr : req.title}</h4>
                                  <p className="text-xs sm:text-sm text-[#5B6B82] dark:text-[#A9BCD4] mt-1 leading-relaxed">{lang === 'ar' ? req.descriptionAr : req.description}</p>
                                  <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mt-2 flex items-center gap-1"><Clock size={12} /> {req.submittedDate}</p>
                                </div>
                              </div>
                            </div>

                            <div className="flex md:flex-col gap-2.5 md:justify-center">
                              <button
                                type="button"
                                onClick={() => handleApprove(req.id)}
                                className="flex-1 md:flex-none min-h-[44px] bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg transition-all"
                              >
                                <CheckCircle size={16} /> {lang === 'ar' ? 'موافقة' : 'Approve'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReject(req.id)}
                                className="flex-1 md:flex-none min-h-[44px] bg-[#EEF4FB] dark:bg-[#12263F] text-[#1D6FE0] dark:text-[#9C7A1E] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 transition-colors"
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
                <h3 className="text-xl md:text-2xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] flex items-center gap-2">
                  <Bell className="text-[#1D6FE0] shrink-0" />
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
                            notif.type === 'success' ? 'bg-[#EAF2FB] dark:bg-[#12263F]/30'
                              : notif.type === 'warning' ? 'bg-[#EEF4FB] dark:bg-[#12263F]/30'
                                : 'bg-[#EEF4FB] dark:bg-[#0F2A4A]/30'
                          }`}>
                            <NotifIcon size={18} className={notifIconColors[notif.type]} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#0F2A4A] dark:text-[#FFF8EC] leading-relaxed break-words">
                              {lang === 'ar' ? notif.messageAr : notif.message}
                            </p>
                            <p className="text-xs text-[#5B6B82] dark:text-[#7C8DA6] mt-1 flex items-center gap-1">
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
