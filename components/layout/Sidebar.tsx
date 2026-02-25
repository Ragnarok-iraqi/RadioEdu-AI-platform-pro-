
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Image, BrainCircuit, FileText, Factory, User, Map, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const { t, lang } = useLanguage();
  const { user, profile } = useAuth();

  const fullName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student';
  const initials = fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
  const currentLevel = profile?.level || 1;

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: t('nav_dashboard'), path: '/' },
    { id: 'guide', icon: Map, label: t('nav_guide'), path: '/guide', badge: '3D' },
    { id: 'pacs', icon: Image, label: t('nav_pacs'), path: '/viewer' },
    { id: 'ai', icon: BrainCircuit, label: t('nav_ai'), path: '/ai', badge: 'NEW' },
    { id: 'exam', icon: FileText, label: t('nav_exam'), path: '/cases' },
    { id: 'vendor', icon: Factory, label: t('nav_vendor'), path: '/vendor' },
    { id: 'portfolio', icon: User, label: t('nav_portfolio'), path: '/portfolio' }
  ];

  const borderClass = lang === 'ar' ? 'border-l' : 'border-r';
  const activeBorderClass = lang === 'ar' ? 'border-r-4' : 'border-l-4';
  const hoverTranslateClass = lang === 'ar' ? 'hover:translate-x-[-4px]' : 'hover:translate-x-[4px]';

  return (
    <aside 
      className={`
        relative h-full transition-all duration-300 ease-in-out z-50 flex flex-col bg-[#0D1117] ${borderClass} border-[#30363D]
        ${collapsed ? 'w-[80px]' : 'w-[240px]'}
      `}
    >
      {/* Toggle Button */}
      <button 
        onClick={onToggle}
        className={`
          absolute top-8 z-[60] w-6 h-6 bg-[#00D9FF] text-[#0A1628] rounded-full flex items-center justify-center 
          shadow-[0_0_15px_rgba(0,217,255,0.4)] hover:scale-110 transition-all duration-300
          ${lang === 'ar' ? '-left-3' : '-right-3'}
        `}
      >
        {collapsed ? (
          lang === 'ar' ? <ChevronLeft size={16} /> : <ChevronRight size={16} />
        ) : (
          lang === 'ar' ? <ChevronRight size={16} /> : <ChevronLeft size={16} />
        )}
      </button>

      {/* Logo Section */}
      <div className={`h-[64px] flex items-center border-b border-[#30363D] transition-all duration-300 ${collapsed ? 'px-4 justify-center' : 'px-6'}`}>
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-8 h-8 bg-[#00D9FF] rounded flex-shrink-0 flex items-center justify-center text-[#0A1628] font-bold">RE</div>
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight whitespace-nowrap animate-in fade-in duration-500">
              RadioEdu <span className="text-[#00D9FF]">AI</span>
            </span>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className={`flex-1 py-6 space-y-2 overflow-y-auto no-scrollbar ${collapsed ? 'px-2' : 'px-4'}`}>
        {menuItems.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            title={collapsed ? item.label : ''}
            className={({ isActive }) => `
              flex items-center gap-3 py-3 rounded-lg transition-all duration-200 group relative
              ${collapsed ? 'justify-center px-0' : 'px-4'}
              ${isActive 
                ? `bg-gradient-to-r from-[#48BB7822] to-transparent ${activeBorderClass} border-[#48BB78] text-[#48BB78]` 
                : `text-[#8B949E] hover:bg-white/5 ${!collapsed ? hoverTranslateClass : ''}`}
            `}
          >
            <item.icon size={20} className="flex-shrink-0" />
            {!collapsed && (
              <span className="font-medium text-sm whitespace-nowrap overflow-hidden animate-in slide-in-from-left-1 duration-300">
                {item.label}
              </span>
            )}
            {!collapsed && item.badge && (
              <span className={`${lang === 'ar' ? 'mr-auto' : 'ml-auto'} text-[10px] bg-[#00D9FF] text-[#0A1628] px-1.5 py-0.5 rounded font-bold`}>
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile Section */}
      <div className={`p-4 border-t border-[#30363D] mt-auto transition-all duration-300`}>
        <div className={`flex items-center gap-3 bg-[#161B22] rounded-xl overflow-hidden transition-all ${collapsed ? 'p-2 justify-center' : 'p-3'}`}>
          <div className="w-10 h-10 rounded-full bg-[#BC4B9B] flex-shrink-0 flex items-center justify-center font-bold text-white shadow-lg">
            {initials}
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 animate-in fade-in duration-500">
              <span className="text-sm font-bold truncate">{fullName}</span>
              <span className="text-xs text-[#8B949E] truncate">{t('level')} {currentLevel} Novice</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
