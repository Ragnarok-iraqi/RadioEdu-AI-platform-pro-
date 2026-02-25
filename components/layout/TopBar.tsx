
import React, { useState } from 'react';
import { Globe, Bell, ChevronDown, Plus, LogOut } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

interface TopBarProps {
  onToggleMentor: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onToggleMentor }) => {
  const { toggleLang, t, lang } = useLanguage();
  const { user, profile, signOut } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const fullName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student';
  const initials = fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
  const currentXp = profile?.xp_points || 0;

  return (
    <header className="h-[64px] bg-[#1A2642] border-b border-[#30363D] flex items-center justify-between px-6 z-40">
      <div className="flex items-center gap-6 h-full">
        <div className="flex items-center gap-2 h-full">
          <button className={`px-4 py-2 border-b-2 border-[#00D9FF] text-[#00D9FF] font-medium h-full flex items-center`}>{t('stack')}</button>
          <button className="px-4 py-2 text-[#8B949E] hover:text-white font-medium h-full flex items-center">{t('mri_viewer')}</button>
          <button 
            onClick={() => navigate('/academy')}
            className={`px-4 py-2 font-medium h-full flex items-center ${location.pathname === '/academy' ? 'border-b-2 border-[#00D9FF] text-[#00D9FF]' : 'text-[#8B949E] hover:text-white'}`}
          >
            {t('patient_tables')}
          </button>
        </div>
        <button className="w-8 h-8 rounded bg-[#30363D] flex items-center justify-center text-white hover:bg-[#454d55] transition-colors">
          <Plus size={18} />
        </button>
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={toggleLang}
          className="flex items-center gap-2 text-sm text-[#8B949E] cursor-pointer hover:text-white transition-colors"
        >
          <Globe size={18} />
          <span>{t('english_arabic')}</span>
        </button>
        
        <button className="relative text-[#8B949E] hover:text-white">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#DA3633] rounded-full border border-[#1A2642]"></span>
        </button>

        <button 
          onClick={onToggleMentor}
          className="bg-gradient-to-r from-[#00D9FF] to-[#00A3FF] text-[#0A1628] px-4 py-1.5 rounded-full text-sm font-bold hover:opacity-90 transition-opacity"
        >
          {t('ask_ai')}
        </button>

        <div className="relative">
          <div 
            className={`flex items-center gap-3 ${lang === 'ar' ? 'pr-4 border-r' : 'pl-4 border-l'} border-[#30363D] cursor-pointer group`}
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <div className={`flex flex-col ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <span className="text-xs font-bold">{fullName}</span>
              <span className="text-[10px] text-[#8B949E]">{currentXp} XP</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#BC4B9B] flex items-center justify-center text-xs font-bold text-white group-hover:ring-2 ring-[#00D9FF] transition-all">
              {initials}
            </div>
            <ChevronDown size={14} className="text-[#8B949E]" />
          </div>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-[#161B22] border border-[#30363D] rounded-lg shadow-xl py-1 z-50">
              <button
                onClick={() => {
                  setShowDropdown(false);
                  signOut();
                }}
                className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-[#1A2642] flex items-center gap-2 transition-colors"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
