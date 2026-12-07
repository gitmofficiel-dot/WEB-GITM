import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, Trash2, ExternalLink } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
      setIsOpen(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    
    if (diff < 60) return t('justNow', 'Just now');
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-[#A08B6D] hover:text-[#FFF8EC] transition-colors focus:outline-none"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-[#B4552D] text-[#FFF8EC] text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#17110C]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className={`absolute ${language === 'ar' ? 'left-0' : 'right-0'} mt-2 w-80 sm:w-96 glass-card border border-[#FFFDF7]/10 shadow-2xl z-50 rounded-xl overflow-hidden`}>
          <div className="p-4 border-b border-[#FFFDF7]/10 flex justify-between items-center bg-[#FFFDF7]/5">
            <h3 className="font-bold text-[#FFF8EC]">{t('notifications', 'Notifications')}</h3>
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-xs text-[#C99B2F] hover:text-[#C9A86A] flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                {t('markAllAsRead', 'Mark all as read')}
              </button>
            )}
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-[#6B5D4F]">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p>{t('noNotifications', 'No notifications yet')}</p>
              </div>
            ) : (
              <div className="flex flex-col">
                {notifications.map(notification => (
                  <div 
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`p-4 border-b border-[#FFFDF7]/5 hover:bg-[#FFFDF7]/5 transition-colors cursor-pointer flex gap-3 ${
                      !notification.read ? 'bg-[#2B2118]/20' : ''
                    }`}
                  >
                    <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${!notification.read ? 'bg-[#B4552D] shadow-sm' : 'bg-transparent'}`} />
                    <div className="flex-1">
                      <h4 className={`text-sm font-semibold ${!notification.read ? 'text-[#FFF8EC]' : 'text-[#D9B98A]'}`}>
                        {notification.title}
                      </h4>
                      <p className="text-xs text-[#A08B6D] mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-[10px] text-[#6B5D4F]">
                          {formatTime(notification.createdAt)}
                        </span>
                        {notification.link && (
                          <ExternalLink className="w-3 h-3 text-[#B4552D]" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
