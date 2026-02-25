
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, Trophy, Clock, Star, ArrowUpRight, LayoutGrid, ChevronRight, Users, Medal } from 'lucide-react';
import { MOCK_CASES } from '../constants';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getSupabase } from '../services/supabase';
import { AIClinicalMonitor } from '../components/dashboard/AIClinicalMonitor';
import { EliteBadge } from '../components/ui/EliteBadge';

interface LeaderboardEntry {
  id: string;
  full_name: string;
  xp_points: number;
  level: number;
  rank: number;
  badge_type?: string;
}

// XP History data is now fetched from AuthContext
export const Dashboard: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user, profile, examCount, stats } = useAuth();
  const [topUsers, setTopUsers] = useState<LeaderboardEntry[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);

  const fullName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student';
  const currentLevel = profile?.level || 1;
  const currentXp = profile?.xp_points || 0;
  const xpFormatted = currentXp.toLocaleString();

  const xpHistory = stats.xpHistory.length > 0 ? stats.xpHistory : [];

  useEffect(() => {
    const fetchTopUsers = async () => {
      const supabase = getSupabase();
      if (!supabase) return;
      try {
        const { data, error } = await supabase
          .from('global_leaderboard')
          .select('*')
          .limit(5);
        if (error) throw error;
        setTopUsers(data || []);
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
      } finally {
        setLoadingLeaderboard(false);
      }
    };
    fetchTopUsers();
  }, []);
  
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('welcome_back')} {fullName}</h1>
          <p className="text-[#8B949E]">{t('dashboard_desc')}</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-[#161B22] border border-[#30363D] p-3 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#D29922]/20 flex items-center justify-center text-[#D29922]">
              <Trophy size={20} />
            </div>
            <div>
              <p className="text-[10px] text-[#8B949E] uppercase font-bold tracking-wider">Level Progress</p>
              <div className="flex items-center gap-2">
                <span className="font-bold">Lvl {currentLevel}</span>
                <div className="w-24 h-1.5 bg-[#30363D] rounded-full overflow-hidden">
                  <div className="h-full bg-[#D29922]" style={{ width: `${(currentXp % 1000) / 10}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { id: 'cases', label: t('stat_cases'), value: examCount.toString(), icon: Target, color: '#00D9FF' },
          { id: 'xp', label: t('stat_xp'), value: xpFormatted, icon: Star, color: '#D29922' },
          { id: 'accuracy', label: t('stat_accuracy'), value: `${stats.accuracy}%`, icon: Star, color: '#48BB78' },
          { id: 'hours', label: t('stat_hours'), value: stats.trainingHours.toString(), icon: Clock, color: '#BC4B9B' },
        ].map((stat) => (
          <div key={stat.id} className="bg-[#161B22] border border-[#30363D] p-6 rounded-2xl relative overflow-hidden group">
            <stat.icon className={`absolute -bottom-2 ${document.documentElement.dir === 'rtl' ? '-left-2' : '-right-2'} w-16 h-16 opacity-5 group-hover:opacity-10 transition-opacity`} />
            <p className="text-xs font-bold text-[#8B949E] mb-2 uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-2xl font-bold">{stat.value}</h3>
            <div className="mt-2 text-[10px] flex items-center text-[#48BB78] font-bold">
              <ArrowUpRight size={12} className={document.documentElement.dir === 'rtl' ? 'ml-1' : 'mr-1'} /> +0% this week
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <AIClinicalMonitor />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#161B22] border border-[#30363D] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold">{t('xp_analysis')}</h3>
            <select className="bg-black/20 border border-[#30363D] rounded-lg text-xs px-3 py-1 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full min-h-0 min-w-0">
            {xpHistory.length > 0 ? (
              <ResponsiveContainer width="99%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={xpHistory}>
                  <defs>
                    <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00D9FF" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00D9FF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30363D" vertical={false} />
                  <XAxis dataKey="name" stroke="#8B949E" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="#8B949E" fontSize={10} axisLine={false} tickLine={false} orientation={document.documentElement.dir === 'rtl' ? 'right' : 'left'} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161B22', border: '1px solid #30363D', borderRadius: '8px', fontSize: '10px' }} 
                    itemStyle={{ color: '#00D9FF' }}
                  />
                  <Area type="monotone" dataKey="xp_points" stroke="#00D9FF" strokeWidth={3} fillOpacity={1} fill="url(#colorXp)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-[#8B949E] space-y-2">
                <LayoutGrid size={48} className="opacity-20" />
                <p className="text-sm">No XP history available yet.</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold flex items-center gap-2">
              <Medal size={18} className="text-[#D29922]" />
              Top Performers
            </h3>
            <button 
              onClick={() => navigate('/portfolio?tab=leaderboard')}
              className="text-[10px] text-[#00D9FF] font-bold hover:underline"
            >
              View Full Ranking
            </button>
          </div>
          
          <div className="space-y-3 flex-1">
            {loadingLeaderboard ? (
              [1, 2, 3, 4, 5].map(i => (
                <div key={`skeleton-${i}`} className="h-12 bg-white/5 rounded-xl animate-pulse" />
              ))
            ) : (
              topUsers.map((u, i) => (
                <div 
                  key={u.id || `user-${i}`} 
                  className={`flex items-center gap-3 p-2 rounded-xl border transition-all ${u.id === user?.id ? 'bg-[#00D9FF]/10 border-[#00D9FF]/30' : 'border-transparent hover:bg-white/5'}`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${i === 0 ? 'bg-[#D29922] text-black' : i === 1 ? 'bg-gray-300 text-black' : i === 2 ? 'bg-[#CD7F32] text-black' : 'bg-[#30363D] text-gray-400'}`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold truncate">{u.full_name}</span>
                      {u.badge_type === 'elite' && <EliteBadge />}
                    </div>
                    <p className="text-[9px] text-[#8B949E]">Lvl {u.level}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-[#D29922]">{u.xp_points.toLocaleString()}</p>
                    <p className="text-[8px] text-[#8B949E] uppercase">XP</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <button 
            onClick={() => navigate('/guide')}
            className="mt-6 w-full py-3 bg-[#00D9FF] text-[#0A1628] rounded-xl font-bold hover:opacity-90 transition-opacity"
          >
            {t('resume_training')}
          </button>
        </div>
      </div>
    </div>
  );
};
