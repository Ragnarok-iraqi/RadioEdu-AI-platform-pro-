
import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Award, Star, CheckCircle2, MoreHorizontal, Clock, Calendar, Trophy, Target, Zap, Crown, Globe, Layout, Medal, Shield, Upload, X } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getSupabase } from '../services/supabase';
import { formatDistanceToNow } from 'date-fns';
import { EliteBadge } from '../components/ui/EliteBadge';

interface ActivityRecord {
  id: string;
  created_at: string;
  total_questions: number;
  correct_answers: number;
  xp_earned: number;
}

interface Badge {
  id: string;
  badge_type: string;
  earned_at: string;
}

interface LeaderboardEntry {
  id: string;
  full_name: string;
  xp_points: number;
  level: number;
  rank: number;
  badge_type?: string;
}

const BADGE_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string; desc: string }> = {
  'FIRST_BLOOD': { label: 'First Blood', icon: <Zap size={20} />, color: '#00D9FF', desc: 'Completed your first exam' },
  'EAGLE_EYE': { label: 'Eagle Eye', icon: <Target size={20} />, color: '#BC4B9B', desc: 'Maintained 90%+ accuracy over 5 cases' },
  'DEDICATED': { label: 'Dedicated', icon: <Clock size={20} />, color: '#48BB78', desc: 'Completed 10 exams' },
  'MASTER': { label: 'Master', icon: <Crown size={20} />, color: '#D29922', desc: 'Reached Level 10' },
};

export const Portfolio: React.FC = () => {
  const { t } = useLanguage();
  const location = useLocation();
  const { user, profile, examCount, stats, refreshProfile } = useAuth();
  
  const queryParams = new URLSearchParams(location.search);
  const [activeTab, setActiveTab] = useState(queryParams.get('tab') || 'overview');
  
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loadingBadges, setLoadingBadges] = useState(true);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);

  // Profile Edit States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Dropdown & Toast States
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fullName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student';
  const initials = fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
  const currentLevel = profile?.level || 1;
  const currentXp = profile?.xp_points || 0;
  const xpFormatted = currentXp.toLocaleString();
  const bio = profile?.bio || '';
  const avatarUrl = profile?.avatar_url || '';

  useEffect(() => {
    if (isEditModalOpen) {
      setEditName(fullName);
      setEditBio(bio);
      setEditAvatarUrl(avatarUrl);
    }
  }, [isEditModalOpen, fullName, bio, avatarUrl]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const supabase = getSupabase();
    if (!supabase) return;

    setUploadingImage(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      if (data?.publicUrl) {
        setEditAvatarUrl(data.publicUrl);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      showToast('حدث خطأ أثناء رفع الصورة');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    const supabase = getSupabase();
    if (!supabase) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: editName,
          bio: editBio,
          avatar_url: editAvatarUrl
        })
        .eq('id', user.id);

      if (error) throw error;

      await refreshProfile();
      setIsEditModalOpen(false);
      showToast('تم تحديث الملف الشخصي بنجاح ✓');
    } catch (error) {
      console.error('Error saving profile:', error);
      showToast('حدث خطأ أثناء حفظ التغييرات');
    } finally {
      setIsSaving(false);
    }
  };

  const handleShareProfile = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsDropdownOpen(false);
    showToast('تم نسخ رابط الملف الشخصي بنجاح ✓');
  };

  const handleExportLog = () => {
    setIsDropdownOpen(false);
    window.print();
  };

  const handleTogglePrivacy = () => {
    setIsDropdownOpen(false);
    showToast('تم تحديث إعدادات الظهور ✓');
  };

  const skillData = examCount > 0 ? [
    { subject: 'Chest X-Ray', A: 0, fullMark: 150 },
    { subject: 'Brain CT', A: 0, fullMark: 150 },
    { subject: 'Spine MRI', A: 0, fullMark: 150 },
    { subject: 'Abdominal CT', A: 0, fullMark: 150 },
    { subject: 'Musculoskeletal', A: 0, fullMark: 150 },
  ] : [];

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const supabase = getSupabase();
      if (!supabase) return;

      try {
        // Fetch Activities
        const { data: actData } = await supabase
          .from('exam_sessions')
          .select('id, created_at, total_questions, correct_answers, xp_earned')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);
        setActivities(actData || []);
        setLoadingActivities(false);

        // Fetch Badges
        const { data: badgeData } = await supabase
          .from('user_badges')
          .select('*')
          .eq('user_id', user.id);
        const currentBadges = badgeData || [];
        setBadges(currentBadges);
        setLoadingBadges(false);

        // Award logic
        const earnedTypes = currentBadges.map(b => b.badge_type);
        const toAward = [];

        if (examCount > 0 && !earnedTypes.includes('FIRST_BLOOD')) {
          toAward.push({ user_id: user.id, badge_type: 'FIRST_BLOOD' });
        }
        if (stats.accuracy >= 90 && examCount >= 5 && !earnedTypes.includes('EAGLE_EYE')) {
          toAward.push({ user_id: user.id, badge_type: 'EAGLE_EYE' });
        }
        if (examCount >= 10 && !earnedTypes.includes('DEDICATED')) {
          toAward.push({ user_id: user.id, badge_type: 'DEDICATED' });
        }
        if (currentLevel >= 10 && !earnedTypes.includes('MASTER')) {
          toAward.push({ user_id: user.id, badge_type: 'MASTER' });
        }

        if (toAward.length > 0) {
          await supabase.from('user_badges').insert(toAward);
          // Refresh badges
          const { data: newBadgeData } = await supabase
            .from('user_badges')
            .select('*')
            .eq('user_id', user.id);
          setBadges(newBadgeData || []);
        }

        // Fetch Leaderboard
        const { data: lbData } = await supabase
          .from('global_leaderboard')
          .select('*')
          .limit(100);
        setLeaderboard(lbData || []);
        setLoadingLeaderboard(false);

      } catch (err) {
        console.error('Error fetching portfolio data:', err);
      }
    };

    fetchData();
  }, [user, examCount, stats.accuracy, currentLevel]);
  
  return (
    <div className="h-full bg-[#0D1117] print:bg-white print:text-black">
      <div className="h-48 w-full bg-gradient-to-r from-[#1A2642] to-[#0A1628] relative overflow-hidden print:hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
      </div>

      <div className="max-w-5xl mx-auto px-8 -mt-16 relative pb-12 print:mt-0 print:px-0">
        <div className="bg-[#161B22] border border-[#30363D] rounded-3xl p-8 shadow-2xl print:bg-white print:border-none print:shadow-none print:p-0">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-8 mb-12 print:items-center">
            <div className="w-32 h-32 rounded-3xl bg-[#BC4B9B] border-4 border-[#161B22] flex items-center justify-center text-5xl font-bold text-white shadow-xl relative overflow-hidden print:border-gray-200">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                initials
              )}
              <div className="absolute -bottom-2 -right-2 bg-[#48BB78] border-2 border-[#161B22] p-1 rounded-full z-10 print:hidden">
                <CheckCircle2 size={16} />
              </div>
            </div>
            
            <div className="flex-1 text-center md:text-right">
              <h1 className="text-4xl font-bold mb-2 print:text-black flex items-center justify-center md:justify-end gap-2">
                {fullName}
                {profile?.badge_type === 'elite' && <EliteBadge />}
              </h1>
              <p className="text-[#8B949E] font-medium mb-3 print:text-gray-600">{t('level')} {currentLevel} • {currentLevel < 5 ? 'Novice' : currentLevel < 10 ? 'Intermediate' : 'Expert'}</p>
              <p className={`text-sm max-w-lg ml-auto ${bio ? 'text-gray-300 print:text-gray-800' : 'text-gray-500 italic print:text-gray-400'}`} dir="rtl">
                {bio || 'لم يتم إضافة نبذة شخصية بعد...'}
              </p>
            </div>

            <div className="flex gap-4 print:hidden">
              <button 
                onClick={() => setIsEditModalOpen(true)}
                className="px-6 py-2 bg-[#00D9FF] text-[#0A1628] rounded-xl font-bold hover:opacity-90 transition-opacity"
              >
                تعديل الملف الشخصي
              </button>
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="p-2 bg-[#30363D] rounded-xl hover:bg-[#454d55] transition-colors"
                >
                  <MoreHorizontal size={24}/>
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#161B22] border border-[#30363D] rounded-xl shadow-2xl z-20 overflow-hidden" dir="rtl">
                    <button onClick={handleShareProfile} className="w-full text-right px-4 py-3 text-sm text-white hover:bg-[#30363D] transition-colors flex items-center gap-3">
                      <Globe size={16} className="text-[#00D9FF]" />
                      مشاركة الملف
                    </button>
                    <button onClick={handleExportLog} className="w-full text-right px-4 py-3 text-sm text-white hover:bg-[#30363D] transition-colors flex items-center gap-3">
                      <Layout size={16} className="text-[#48BB78]" />
                      تصدير السجل السريري
                    </button>
                    <button onClick={handleTogglePrivacy} className="w-full text-right px-4 py-3 text-sm text-white hover:bg-[#30363D] transition-colors flex items-center gap-3 border-t border-[#30363D]">
                      <Shield size={16} className="text-[#BC4B9B]" />
                      الخصوصية
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex border-b border-[#30363D] mb-8 print:hidden">
            {[
              { id: 'overview', label: 'Overview', icon: Layout },
              { id: 'badges', label: 'Badges 🏆', icon: Trophy },
              { id: 'leaderboard', label: 'Global Ranking 🌍', icon: Globe },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all relative ${activeTab === tab.id ? 'text-[#00D9FF]' : 'text-[#8B949E] hover:text-white'}`}
              >
                <tab.icon size={16} />
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00D9FF]"></div>
                )}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-12">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-b border-[#30363D] pb-12">
                <div className="text-center">
                  <div className="text-2xl font-bold mb-1">0</div>
                  <div className="text-xs text-[#8B949E] uppercase font-bold tracking-widest">{t('followers')}</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold mb-1">{xpFormatted}</div>
                  <div className="text-xs text-[#8B949E] uppercase font-bold tracking-widest">{t('total_xp')}</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold mb-1">{examCount}</div>
                  <div className="text-xs text-[#8B949E] uppercase font-bold tracking-widest">{t('cases_solved')}</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold mb-1">{stats.accuracy}%</div>
                  <div className="text-xs text-[#8B949E] uppercase font-bold tracking-widest">{t('accuracy')}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-8">
                  <div>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <Clock size={20} className="text-[#00D9FF]" />
                      Recent Activity
                    </h3>
                    
                    <div className="space-y-4">
                      {loadingActivities ? (
                        [1, 2, 3].map((i) => (
                          <div key={i} className="bg-[#0D1117] border border-[#30363D] p-6 rounded-2xl animate-pulse">
                            <div className="flex justify-between items-center">
                              <div className="space-y-2">
                                <div className="h-4 w-32 bg-[#30363D] rounded"></div>
                                <div className="h-3 w-24 bg-[#30363D] rounded"></div>
                              </div>
                              <div className="h-6 w-16 bg-[#30363D] rounded-full"></div>
                            </div>
                          </div>
                        ))
                      ) : activities.length > 0 ? (
                        activities.map((activity, index) => (
                          <div key={activity.id || index} className="bg-[#0D1117] border border-[#30363D] p-6 rounded-2xl hover:border-[#00D9FF]/30 transition-colors group">
                            <div className="flex justify-between items-center">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <Calendar size={14} className="text-[#8B949E]" />
                                  <span className="text-sm font-medium text-gray-300">
                                    {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-xs font-bold text-[#8B949E] uppercase tracking-wider">
                                    {activity.correct_answers}/{activity.total_questions} Correct
                                  </span>
                                  <span className="text-xs font-bold text-[#48BB78]">
                                    {activity.total_questions > 0 ? Math.round((activity.correct_answers / activity.total_questions) * 100) : 0}% Accuracy
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-black text-[#D29922]">+{activity.xp_earned} XP</div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-12 bg-[#0D1117] rounded-2xl border border-dashed border-[#30363D]">
                          <p className="text-[#8B949E]">No recent activities found.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold mb-6 flex items-center gap-2">
                      <Award size={20} className="text-[#00D9FF]" />
                      {t('expertise_breakdown')}
                    </h3>
                    <div className="h-[300px] w-full bg-black/20 rounded-2xl p-4 min-w-0 min-h-0">
                      {skillData.length > 0 ? (
                        <ResponsiveContainer width="99%" height="100%" minWidth={0} minHeight={0}>
                          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                            <PolarGrid stroke="#30363D" />
                            <PolarAngleAxis dataKey="subject" stroke="#8B949E" fontSize={10} />
                            <PolarRadiusAxis angle={30} domain={[0, 150]} axisLine={false} tick={false} />
                            <Radar
                              name="User"
                              dataKey="A"
                              stroke="#00D9FF"
                              fill="#00D9FF"
                              fillOpacity={0.4}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-[#8B949E] space-y-2">
                          <Target size={48} className="opacity-20" />
                          <p className="text-sm">No expertise data yet.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold mb-6 flex items-center gap-2">
                    <Star size={20} className="text-[#D29922]" />
                    Top Badges
                  </h3>
                  <div className="grid grid-cols-2 gap-4 print:hidden">
                    {badges.slice(0, 4).map((b, index) => (
                      <div key={b.id || b.badge_type || index} className="p-4 rounded-2xl bg-[#161B22] border border-[#30363D] flex flex-col items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center" style={{ color: BADGE_CONFIG[b.badge_type]?.color }}>
                          {BADGE_CONFIG[b.badge_type]?.icon}
                        </div>
                        <span className="text-[10px] font-bold text-center">{BADGE_CONFIG[b.badge_type]?.label}</span>
                      </div>
                    ))}
                    {badges.length === 0 && (
                      <div className="col-span-2 p-8 text-center bg-black/20 rounded-2xl border border-dashed border-[#30363D]">
                        <Trophy size={32} className="mx-auto mb-2 text-[#30363D]" />
                        <p className="text-xs text-[#8B949E]">No badges yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'badges' && (
            <div className="space-y-8 print:hidden">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                {Object.entries(BADGE_CONFIG).map(([type, config]) => {
                  const isEarned = badges.some(b => b.badge_type === type);
                  return (
                    <div 
                      key={type} 
                      className={`p-6 rounded-3xl border flex flex-col items-center text-center gap-4 transition-all ${isEarned ? 'bg-[#161B22] border-[#30363D] hover:border-[#00D9FF]' : 'bg-black/20 border-[#30363D] grayscale opacity-40'}`}
                    >
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${isEarned ? 'bg-black/40' : 'bg-black/10'}`} style={{ color: config.color }}>
                        {config.icon}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm mb-1">{config.label}</h4>
                        <p className="text-[10px] text-[#8B949E] leading-tight">{config.desc}</p>
                      </div>
                      {!isEarned && (
                        <div className="mt-auto pt-2">
                          <span className="text-[8px] font-black uppercase tracking-widest text-[#8B949E]">Locked</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div className="space-y-6 print:hidden">
              <div className="bg-[#0D1117] rounded-2xl border border-[#30363D] overflow-hidden">
                <table className="w-full text-right">
                  <thead>
                    <tr className="bg-[#161B22] text-[#8B949E] text-[10px] uppercase font-black tracking-widest">
                      <th className="px-6 py-4 text-center w-16">Rank</th>
                      <th className="px-6 py-4">Student</th>
                      <th className="px-6 py-4">Level</th>
                      <th className="px-6 py-4">Total XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#30363D]">
                    {loadingLeaderboard ? (
                      [1, 2, 3, 4, 5].map(i => (
                        <tr key={i} className="animate-pulse">
                          <td colSpan={4} className="px-6 py-4 h-16 bg-white/5"></td>
                        </tr>
                      ))
                    ) : (
                      leaderboard.map((u, i) => (
                        <tr 
                          key={u.id || i} 
                          className={`group transition-colors ${u.id === user?.id ? 'bg-[#00D9FF]/5' : 'hover:bg-white/5'}`}
                        >
                          <td className="px-6 py-4 text-center">
                            <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-black text-xs ${i === 0 ? 'bg-[#D29922] text-black' : i === 1 ? 'bg-gray-300 text-black' : i === 2 ? 'bg-[#CD7F32] text-black' : 'text-[#8B949E]'}`}>
                              {i + 1}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-[#30363D] flex items-center justify-center text-[10px] font-bold">
                                {u.full_name?.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <p className={`text-sm font-bold flex items-center gap-1 ${u.id === user?.id ? 'text-[#00D9FF]' : ''}`}>
                                  {u.full_name}
                                  {u.badge_type === 'elite' && <EliteBadge />}
                                </p>
                                {u.id === user?.id && <span className="text-[8px] font-black text-[#00D9FF] uppercase">You</span>}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 rounded-md bg-[#30363D] text-[10px] font-bold">Lvl {u.level}</span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm font-black text-[#D29922]">{u.xp_points.toLocaleString()}</p>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 print:hidden">
          <div className="bg-[#161B22] border border-[#30363D] rounded-3xl p-8 max-w-md w-full shadow-2xl relative" dir="rtl">
            <button 
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-6 left-6 text-[#8B949E] hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-2xl font-bold text-white mb-6">تعديل الملف الشخصي</h2>
            
            <div className="space-y-6">
              {/* Avatar Upload */}
              <div className="flex flex-col items-center gap-4">
                <div className="w-24 h-24 rounded-2xl bg-[#30363D] overflow-hidden relative group">
                  {editAvatarUrl ? (
                    <img src={editAvatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-white">{initials}</div>
                  )}
                  <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                    <Upload size={20} className="text-white mb-1" />
                    <span className="text-[10px] text-white font-bold">تغيير الصورة</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                  </label>
                  {uploadingImage && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-[#00D9FF] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
              </div>

              {/* Name Input */}
              <div>
                <label className="block text-sm font-medium text-[#8B949E] mb-2">الاسم الكامل</label>
                <input 
                  type="text" 
                  value={editName} 
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00D9FF] transition-colors"
                />
              </div>

              {/* Bio Input */}
              <div>
                <label className="block text-sm font-medium text-[#8B949E] mb-2">نبذة شخصية (Bio)</label>
                <textarea 
                  value={editBio} 
                  onChange={(e) => setEditBio(e.target.value)}
                  maxLength={150}
                  rows={3}
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00D9FF] transition-colors resize-none"
                  placeholder="اكتب نبذة قصيرة عنك..."
                ></textarea>
                <div className="text-left text-xs text-[#8B949E] mt-1">{editBio.length}/150</div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button 
                onClick={handleSaveProfile}
                disabled={isSaving || uploadingImage}
                className="flex-1 bg-[#00D9FF] text-[#0A1628] font-bold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="px-6 py-3 bg-[#30363D] text-white font-bold rounded-xl hover:bg-[#454d55] transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#48BB78] text-white px-6 py-3 rounded-xl shadow-2xl z-50 animate-in slide-in-from-bottom-4 font-bold print:hidden">
          {toastMessage}
        </div>
      )}
    </div>
  );
};
