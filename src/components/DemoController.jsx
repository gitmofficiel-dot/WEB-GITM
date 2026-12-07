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
        className="fixed bottom-6 right-6 z-50 p-3 rounded-full bg-gradient-to-r from-[#173B2C] to-[#B4552D] dark:from-[#2E6B4F] dark:to-[#C99B2F] text-[#FFF8EC] dark:text-[#2B2118] shadow-2xl hover:scale-105 transition-all flex items-center justify-center border border-[#FFFDF7]/10"
        title={t('dashboards.demoControl')}
      >
        <Settings size={20} className="animate-spin" style={{ animationDuration: '4s' }} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-72 rounded-2xl glass border border-[#C9A86A] dark:border-[#FFFDF7]/10 p-5 shadow-2xl animate-fade-in text-right rtl:text-right ltr:text-left">
      <div className="flex items-center justify-between border-b border-[#C9A86A] dark:border-[#FFFDF7]/5 pb-2 mb-3">
        <button 
          onClick={() => setIsCollapsed(true)} 
          className="text-[#4A3F33] dark:text-[#A08B6D] hover:text-[#4A3F33] dark:hover:text-[#FFF8EC] transition-colors"
        >
          <Minimize2 size={14} />
        </button>
        <span className="text-[10px] font-bold text-[#1E4D3B] dark:text-[#FFF8EC] uppercase tracking-wider font-sans font-bold tracking-tight flex items-center space-x-1 rtl:space-x-reverse">
          <span>{t('dashboards.demoControl')}</span>
        </span>
      </div>

      <p className="text-[9px] text-[#6B5D4F] dark:text-cyber-muted leading-tight mb-4">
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
                  ? 'bg-[#173B2C]/10 border-[#173B2C] text-[#173B2C] dark:bg-[#1E4D3B]/10 dark:border-[#1E4D3B] dark:text-[#2E6B4F] shadow-sm'
                  : 'bg-[#F6EFE3] dark:bg-[#F6EFE3]/5 border-transparent text-[#1E4D3B] dark:text-cyber-muted hover:bg-[#EFE3CB] dark:hover:bg-[#F6EFE3]/10 hover:text-[#17110C] dark:hover:text-[#FFF8EC]'
              }`}
            >
              <span className="font-mono text-[8px] uppercase tracking-wider text-[#4A3F33] dark:text-[#A08B6D] dark:text-cyber-muted">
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
