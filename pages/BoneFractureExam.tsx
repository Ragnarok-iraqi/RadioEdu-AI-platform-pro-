
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabase } from '../services/supabase';
import { 
  Activity, Timer, CheckCircle2, XCircle, ArrowRight, 
  RotateCcw, Home, Trophy, Brain, AlertCircle, Search,
  ChevronRight, Sparkles, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';

// Types
interface Question {
  id: string;
  image_url: string;
  true_label: 'Normal' | 'Abnormal';
  explanation: string;
}

interface UserAnswer {
  questionId: string;
  userChoice: 'Normal' | 'Abnormal';
  isCorrect: boolean;
  timeTaken: number;
}

const MotionDiv = motion.div as any;

export const BoneFractureExam: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState(1);
  
  // States
  const [gameState, setGameState] = useState<'entry' | 'loading' | 'active' | 'review'>('entry');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [timeLeft, setTimeLeft] = useState(10);
  const [startTime, setStartTime] = useState(0);
  
  // Mock Data for fallback
  const MOCK_QUESTIONS: Question[] = [
    {
      id: '1',
      image_url: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200',
      true_label: 'Abnormal',
      explanation: 'Transverse fracture of the distal radius with dorsal displacement (Colles fracture).'
    },
    {
      id: '2',
      image_url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=1200',
      true_label: 'Normal',
      explanation: 'Normal alignment and bone density of the humerus. No cortical disruption noted.'
    },
    {
      id: '3',
      image_url: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?q=80&w=1200',
      true_label: 'Abnormal',
      explanation: 'Oblique fracture of the mid-shaft femur with significant shortening.'
    }
  ];

  // Fetch Questions with Preloading Optimization
  const fetchQuestions = async () => {
    setGameState('loading');
    try {
      // 1. جلب النصوص والروابط فقط (أسرع بـ 10 مرات من جلب كل شيء بـ *)
      const supabase = getSupabase();
      let data = null;
      let error = null;

      if (supabase) {
        const res = await supabase
          .from('question_bank')
          .select('id, image_url, true_label, explanation')
          .limit(10);
        data = res.data;
        error = res.error;
      }
      
      const targetQuestions = (error || !data || data.length === 0) ? MOCK_QUESTIONS : (data as Question[]);
      setQuestions(targetQuestions);

      // --- 🚀 سحر التحميل المسبق (Preloading Engine) ---
      
      if (targetQuestions.length > 0) {
        // 2. إجبار المتصفح على تحميل الصورة الأولى في الذاكرة (Cache)
        const firstImage = new Image();
        firstImage.src = targetQuestions[0].image_url;
        
        // 3. لن يتم بدء الامتحان إلا بعد أن تصبح الصورة الأولى جاهزة تماماً للرؤية
        firstImage.onload = () => {
          setGameState('active'); // إخفاء شاشة التحميل وبدء الامتحان فوراً
          
          // 4. أثناء انشغال الطالب بالصورة الأولى، نقوم بتحميل الـ 9 صور المتبقية بصمت في الخلفية
          targetQuestions.slice(1).forEach((q) => {
            const img = new Image();
            img.src = q.image_url;
          });
        };

        // في حال فشل تحميل الصورة الأولى (مشكلة في الإنترنت مثلاً)، نبدأ الامتحان على أي حال
        firstImage.onerror = () => {
          setGameState('active');
        };
      } else {
        setGameState('active');
      }

    } catch (err) {
      console.error("Error fetching data:", err);
      setQuestions(MOCK_QUESTIONS);
      setGameState('active');
    }
  };

  // Timer Logic
  useEffect(() => {
    let timer: any;
    if (gameState === 'active' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && gameState === 'active') {
      handleAnswer('Normal', true); // Auto-fail on timeout
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // Start Exam
  const startExam = () => {
    setAnswers([]);
    setCurrentIndex(0);
    setTimeLeft(10);
    fetchQuestions();
  };

  // Stats Calculation
  const correctCount = answers.filter(a => a.isCorrect).length;
  const accuracy = Math.round((correctCount / questions.length) * 100) || 0;
  const totalXp = correctCount * 50;

  // Save Session to Supabase
  const saveExamSession = async () => {
    const supabase = getSupabase();
    if (!supabase || !user) return;

    try {
      const userId = user.id;

      // 1. Save to exam_sessions
      await supabase.from('exam_sessions').insert({
        user_id: userId,
        total_questions: questions.length,
        correct_answers: correctCount,
        xp_earned: totalXp,
        answers_log: answers
      });

      // 2. Update profiles (xp_points and level)
      const currentXp = profile?.xp_points || 0;
      const currentLevel = profile?.level || 1;
      const newTotalXp = currentXp + totalXp;
      const calculatedLevel = Math.floor(newTotalXp / 1000) + 1;

      await supabase
        .from('profiles')
        .update({ 
          xp_points: newTotalXp,
          level: calculatedLevel
        })
        .eq('id', userId);

      // 3. Handle Level Up Celebration
      if (calculatedLevel > currentLevel) {
        setNewLevel(calculatedLevel);
        setShowLevelUp(true);
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FF6600', '#00D9FF', '#FFFFFF']
        });
      }

      // 4. Refresh global profile state
      await refreshProfile();
    } catch (err) {
      console.error('Failed to save exam session:', err);
    }
  };

  // Handle Answer
  const handleAnswer = useCallback((choice: 'Normal' | 'Abnormal', isTimeout = false) => {
    const currentQ = questions[currentIndex];
    const isCorrect = !isTimeout && choice === currentQ.true_label;
    const timeTaken = 10 - timeLeft;

    const newAnswer: UserAnswer = {
      questionId: currentQ.id,
      userChoice: choice,
      isCorrect,
      timeTaken
    };

    setAnswers(prev => {
      const updatedAnswers = [...prev, newAnswer];
      
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setTimeLeft(10);
        setStartTime(Date.now());
      } else {
        setGameState('review');
      }
      return updatedAnswers;
    });
  }, [currentIndex, questions, timeLeft]);

  // Trigger save when entering review state
  useEffect(() => {
    if (gameState === 'review' && answers.length === questions.length && questions.length > 0) {
      saveExamSession();
    }
  }, [gameState]);

  // Render Entry
  if (gameState === 'entry') {
    return (
      <div className="h-full bg-[#121212] flex items-center justify-center p-6">
        <MotionDiv 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full bg-[#1E1E1E] rounded-[40px] border border-white/5 p-12 text-center shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF6600] to-[#00A3E0]" />
          
          <div className="w-24 h-24 bg-[#FF6600]/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-[#FF6600]/20">
            <Zap size={48} className="text-[#FF6600]" />
          </div>

          <h1 className="text-4xl font-black mb-4 tracking-tight">{t('exam_title')}</h1>
          <p className="text-gray-400 mb-10 leading-relaxed">{t('exam_desc')}</p>

          <div className="grid grid-cols-2 gap-6 mb-12">
            <div className="bg-black/40 p-6 rounded-3xl border border-white/5">
              <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Questions</p>
              <p className="text-2xl font-black">10 Images</p>
            </div>
            <div className="bg-black/40 p-6 rounded-3xl border border-white/5">
              <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">XP Reward</p>
              <p className="text-2xl font-black text-[#D29922]">500 XP</p>
            </div>
          </div>

          <button 
            onClick={startExam}
            className="w-full py-5 bg-[#FF6600] text-white rounded-[2rem] font-black text-lg shadow-[0_0_30px_rgba(255,102,0,0.3)] hover:scale-105 transition-all flex items-center justify-center gap-3"
          >
            <Zap size={20} fill="currentColor" />
            {t('start_diagnostics')}
          </button>
        </MotionDiv>
      </div>
    );
  }

  // Render Loading
  if (gameState === 'loading') {
    return (
      <div className="h-full bg-[#121212] flex flex-col items-center justify-center gap-8">
        <div className="relative">
          <div className="w-32 h-32 border-4 border-[#FF6600]/20 border-t-[#FF6600] rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Activity className="text-[#FF6600] animate-pulse" size={40} />
          </div>
        </div>
        <div className="text-center">
          <p className="text-[#FF6600] font-black tracking-[0.3em] uppercase animate-pulse">Initializing PACS Stream</p>
          <p className="text-xs text-gray-500 mt-2">Fetching high-resolution clinical data...</p>
        </div>
      </div>
    );
  }

  // Render Active Exam
  if (gameState === 'active') {
    const currentQ = questions[currentIndex];
    return (
      <div className="h-full bg-[#0D1117] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="h-20 bg-[#1E1E1E] border-b border-white/5 flex items-center justify-between px-10 shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Progress</span>
              <span className="text-sm font-black">{currentIndex + 1} / {questions.length}</span>
            </div>
            <div className="w-48 h-2 bg-white/5 rounded-full overflow-hidden">
              <MotionDiv 
                initial={{ width: 0 }}
                animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                className="h-full bg-[#FF6600]"
              />
            </div>
          </div>

          <div className={`flex items-center gap-3 px-6 py-2 rounded-full border ${timeLeft <= 3 ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-black/40 border-white/10 text-white'}`}>
            <Timer size={18} className={timeLeft <= 3 ? 'animate-bounce' : ''} />
            <span className="text-xl font-mono font-black">{timeLeft}s</span>
          </div>
        </div>

        {/* Main Image Area */}
        <div className="flex-1 relative bg-black flex items-center justify-center p-12 overflow-hidden">
          <AnimatePresence mode="wait">
            <MotionDiv 
              key={currentIndex}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-full h-full relative group"
            >
              <img 
                src={currentQ.image_url} 
                alt="X-Ray" 
                className="w-full h-full object-contain grayscale hover:grayscale-0 transition-all duration-700 cursor-zoom-in"
              />
              
              {/* Scanline Effect */}
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-[#FF6600]/5 to-transparent h-20 w-full animate-[scan_3s_linear_infinite]" />
            </MotionDiv>
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="h-32 bg-[#1E1E1E] border-t border-white/5 flex items-center justify-center gap-8 px-10 shrink-0">
          <button 
            onClick={() => handleAnswer('Normal')}
            className="flex-1 max-w-xs py-6 bg-white/5 hover:bg-green-500/20 border border-white/10 hover:border-green-500/40 rounded-[2rem] font-black text-sm uppercase tracking-widest transition-all group"
          >
            <span className="group-hover:text-green-400">{t('normal_bone')}</span>
          </button>
          
          <button 
            onClick={() => handleAnswer('Abnormal')}
            className="flex-1 max-w-xs py-6 bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 rounded-[2rem] font-black text-sm uppercase tracking-widest transition-all group"
          >
            <span className="group-hover:text-red-400">{t('fracture_detected')}</span>
          </button>
        </div>
      </div>
    );
  }

  // Render Review
  return (
    <div className="h-full bg-[#121212] flex flex-col overflow-hidden">
      {/* Level Up Modal */}
      <AnimatePresence>
        {showLevelUp && (
          <MotionDiv
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
          >
            <div className="bg-[#1E1E1E] border-2 border-[#FF6600] rounded-[3rem] p-12 text-center max-w-sm w-full shadow-[0_0_50px_rgba(255,102,0,0.3)]">
              <div className="w-24 h-24 bg-[#FF6600] rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_#FF6600]">
                <Trophy size={48} className="text-white" />
              </div>
              <h2 className="text-4xl font-black mb-2 text-white">LEVEL UP!</h2>
              <p className="text-gray-400 mb-8">You've reached Level {newLevel}</p>
              <button 
                onClick={() => setShowLevelUp(false)}
                className="w-full py-4 bg-[#FF6600] text-white rounded-2xl font-black hover:scale-105 transition-transform"
              >
                CONTINUE
              </button>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>

      {/* Review Header */}
      <div className="shrink-0 p-10 bg-[#1E1E1E] border-b border-white/5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black mb-2">{t('clinical_review')}</h1>
            <p className="text-gray-500">Diagnostic performance analysis and learning feedback.</p>
          </div>
          
          <div className="flex gap-8">
            <div className="text-center">
              <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">{t('accuracy_rate')}</p>
              <p className={`text-3xl font-black ${accuracy >= 80 ? 'text-green-500' : accuracy >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>{accuracy}%</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">{t('xp_earned')}</p>
              <p className="text-3xl font-black text-[#D29922]">+{totalXp} XP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Review List */}
      <div className="flex-1 overflow-y-auto p-10 no-scrollbar">
        <div className="max-w-6xl mx-auto space-y-6">
          {questions.map((q, i) => {
            const ans = answers[i];
            return (
              <MotionDiv 
                key={q.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`bg-[#1E1E1E] rounded-[2.5rem] border ${ans?.isCorrect ? 'border-green-500/20' : 'border-red-500/20'} overflow-hidden flex shadow-xl`}
              >
                <div className="w-48 h-48 bg-black shrink-0">
                  <img src={q.image_url} className="w-full h-full object-cover grayscale" alt="Review" />
                </div>
                
                <div className="flex-1 p-8 flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-gray-500 uppercase tracking-widest">Question {i + 1}</span>
                      {ans?.isCorrect ? (
                        <div className="flex items-center gap-1.5 text-green-500 bg-green-500/10 px-3 py-1 rounded-full text-[10px] font-black uppercase">
                          <CheckCircle2 size={12} /> Correct
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-red-500 bg-red-500/10 px-3 py-1 rounded-full text-[10px] font-black uppercase">
                          <XCircle size={12} /> Incorrect
                        </div>
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-gray-500">
                      Response Time: {ans?.timeTaken.toFixed(1)}s
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 mb-4">
                    <div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Your Diagnosis</p>
                      <p className={`text-sm font-bold ${ans?.isCorrect ? 'text-green-500' : 'text-red-500'}`}>{ans?.userChoice}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">True Label</p>
                      <p className="text-sm font-bold text-white">{q.true_label}</p>
                    </div>
                  </div>

                  <div className="p-4 bg-black/20 rounded-2xl border border-white/5">
                    <p className="text-[10px] text-gray-500 font-bold uppercase mb-2 flex items-center gap-2">
                      <Brain size={12} className="text-[#00D9FF]" /> Clinical Explanation
                    </p>
                    <p className="text-xs text-gray-400 leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              </MotionDiv>
            );
          })}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="shrink-0 p-8 bg-[#1E1E1E] border-t border-white/5">
        <div className="max-w-6xl mx-auto flex gap-6">
          <button 
            onClick={() => setGameState('entry')}
            className="flex-1 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
          >
            <RotateCcw size={18} /> {t('retake_exam')}
          </button>
          <button 
            onClick={() => navigate('/cases')}
            className="flex-1 py-4 bg-[#FF6600] text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl hover:scale-105 transition-all"
          >
            <Home size={18} /> {t('return_hub')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BoneFractureExam;
