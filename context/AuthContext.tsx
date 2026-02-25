import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { getSupabase } from '../services/supabase';

interface Profile {
  id: string;
  full_name: string | null;
  role: string | null;
  xp_points: number;
  level: number;
  bio?: string | null;
  avatar_url?: string | null;
  badge_type?: string | null;
}

interface UserStats {
  accuracy: number;
  trainingHours: number;
  xpHistory: { name: string; xp_points: number }[];
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  examCount: number;
  stats: UserStats;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  examCount: 0,
  stats: {
    accuracy: 0,
    trainingHours: 0,
    xpHistory: [],
  },
  loading: true,
  signOut: async () => {},
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [examCount, setExamCount] = useState(0);
  const [stats, setStats] = useState<UserStats>({
    accuracy: 0,
    trainingHours: 0,
    xpHistory: [],
  });
  const [loading, setLoading] = useState(true);
  const supabase = getSupabase();

  const fetchProfile = async (userId: string) => {
    if (!supabase) return;
    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, role, xp_points, level, bio, avatar_url, badge_type')
        .eq('id', userId)
        .single();
      
      if (profileError) {
        console.error('Error fetching profile:', profileError);
      } else {
        setProfile(profileData);
      }

      // Fetch exam sessions for stats
      const { data: sessions, error: sessionsError } = await supabase
        .from('exam_sessions')
        .select('created_at, total_questions, correct_answers, xp_earned')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });

      if (sessionsError) {
        console.error('Error fetching sessions:', sessionsError);
      } else if (sessions) {
        setExamCount(sessions.length);
        
        // Calculate Accuracy
        const totalQ = sessions.reduce((acc, s) => acc + (s.total_questions || 0), 0);
        const totalC = sessions.reduce((acc, s) => acc + (s.correct_answers || 0), 0);
        const accuracy = totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;

        // Calculate Training Hours (5 mins per exam)
        const trainingHours = parseFloat(((sessions.length * 5) / 60).toFixed(1));

        // Map XP History
        let runningXp = 0;
        const xpHistory = sessions.map(s => {
          runningXp += (s.xp_earned || 0);
          return {
            name: new Date(s.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            xp_points: runningXp
          };
        });

        setStats({
          accuracy,
          trainingHours,
          xpHistory
        });
      }
    } catch (err) {
      console.error('Unexpected error fetching profile data:', err);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setExamCount(0);
        setStats({
          accuracy: 0,
          trainingHours: 0,
          xpHistory: [],
        });
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, examCount, stats, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
