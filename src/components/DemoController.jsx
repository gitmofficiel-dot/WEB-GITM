import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { ToggleRight, ToggleLeft, Key, UserCheck, Minimize2, Settings } from 'lucide-react';

const DemoController = () => {
  const { lang, t, activeDashboardRole, setActiveDashboardRole, loginUser } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const roles = [
    { id: 'president', label: t('auth.roles.president'), email: 'president@gitm.ma' },
    { id: 'teacher', label: t('auth.roles.teacher'), email: 'teacher@gitm.ma' },
    { id: 'member', label: t('auth.roles.member'), email: 'engineer@gitm.ma' },
    { id: 'student', label: t('auth.roles.student'), email: 'student@gitm.ma' },
    { id: 'partner', label: t('auth.roles.partner'), email: 'sponsor@cnrst.ma' },
    { id: 'university', label: t('auth.roles.university'), email: 'partner.uni@um6p.ma' },
    { id: 'content_manager', label: t('auth.roles.contentManager'), email: 'content@gitm.ma' },
    { id: 'supervisor', label: t('auth.roles.supervisor'), email: 'supervisor@gitm.ma' },
  ];

  const handleRoleSwitch = (roleId, email, name) => {
    loginUser(email, roleId, name);
    navigate('/dashboard');
  };

  if (isCollapsed) {
    return (
      <button
        onClick={() => setIsCollapsed(false)}
        className="fixed bottom-6 right-6 z-50 p-3 rounded-full bg-gradient-to-r from-[#0B1B30] to-[#1D6FE0] dark:from-[#1D6FE0] dark:to-[#C99B2F] text-[#FFF8EC] dark:text-[#17233B] shadow-2xl hover:scale-105 transition-all flex items-center justify-center border border-[#FFFFFF]/10"
        title={t('dashboards.demoControl')}
      >
        <Settings size={20} className="animate-spin" style={{ animationDuration: '4s' }} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-72 rounded-2xl glass border border-[#C99B2F] dark:border-[#FFFFFF]/10 p-5 shadow-2xl animate-fade-in text-right rtl:text-right ltr:text-left">
      <div className="flex items-center justify-between border-b border-[#C99B2F] dark:border-[#FFFFFF]/5 pb-2 mb-3">
        <button 
          onClick={() => setIsCollapsed(true)} 
          className="text-[#5B6B82] dark:text-[#7C8DA6] hover:text-[#5B6B82] dark:hover:text-[#FFF8EC] transition-colors"
        >
          <Minimize2 size={14} />
        </button>
        <span className="text-[10px] font-bold text-[#0F2A4A] dark:text-[#FFF8EC] uppercase tracking-wider font-sans font-bold tracking-tight flex items-center space-x-1 rtl:space-x-reverse">
          <span>{t('dashboards.demoControl')}</span>
        </span>
      </div>

      <p className="text-[9px] text-[#5B6B82] dark:text-cyber-muted leading-tight mb-4">
        {t('dashboards.demoDesc')}
      </p>

      <div className="space-y-1.5">
        {roles.map((role) => {
          const isActive = location.pathname.includes('/dashboard') && activeDashboardRole === role.id;
          return (
            <button
              key={role.id}
              onClick={() => handleRoleSwitch(role.id, role.email, role.label.split(' / ')[0])}
              className={`w-full px-3 py-2 rounded-xl text-xs font-semibold text-right rtl:text-right ltr:text-left transition-all flex items-center justify-between border ${
                isActive
                  ? 'bg-[#0B1B30]/10 border-[#0B1B30] text-[#0B1B30] dark:bg-[#0F2A4A]/10 dark:border-[#0F2A4A] dark:text-[#1D6FE0] shadow-sm'
                  : 'bg-[#FFFFFF] dark:bg-[#FFFFFF]/5 border-transparent text-[#0F2A4A] dark:text-cyber-muted hover:bg-[#EEF4FB] dark:hover:bg-[#FFFFFF]/10 hover:text-[#0B1B30] dark:hover:text-[#FFF8EC]'
              }`}
            >
              <span className="font-mono text-[8px] uppercase tracking-wider text-[#5B6B82] dark:text-[#7C8DA6] dark:text-cyber-muted">
                {role.id}
              </span>
              <span className="truncate">{role.label.split(' / ')[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DemoController;
