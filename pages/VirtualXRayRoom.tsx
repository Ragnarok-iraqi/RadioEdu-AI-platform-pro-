
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getSupabase } from '../services/supabase';
import { 
  User, Activity, Zap, Maximize, RotateCcw, Scan, User as UserIcon, 
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Plus, Clock, FileX, ArrowRight, ArrowLeft, Info, Settings, Layout,
  Target, Image as ImageIcon, Bone, UserCircle2, Crosshair, ShieldCheck, Monitor, Trophy, Loader
} from 'lucide-react';
import { RADIOLOGY_POSITIONS, PositionKey } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';

// Fix: Casting motion components to any to bypass environment-specific TypeScript errors
const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

interface DBPosition {
  id: string;
  region: string;
  body_part: string;
  view_type: string;
  ideal_kvp: number;
  ideal_mas: number;
  guide_image_url: string;
  xray_image_url?: string | null;
  has_grid: boolean;
  anatomy_notes: string;
}

export const VirtualXRayRoom: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const { user, profile, refreshProfile } = useAuth();
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState(1);
  
  const queryParams = new URLSearchParams(location.search);
  const bodyPartParam = queryParams.get('body_part') || '';
  const viewTypeParam = queryParams.get('view_type') || '';
  const pName = queryParams.get('pName') || 'Ahmed Ali';
  const pAge = queryParams.get('pAge') || '28';
  const pGender = queryParams.get('pGender') || 'Male';
  
  const [dbPositions, setDbPositions] = useState<DBPosition[]>([]);
  const [xrayResultImage, setXrayResultImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isExposed, setIsExposed] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [params, setParams] = useState({ kv: 75, mas: 12, time: 0.12, focus: 80 });
  const [isRadiationActive, setIsRadiationActive] = useState(false);
  const [activeMode, setActiveMode] = useState<'bone' | 'body' | 'image'>('body');
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [showSteps, setShowSteps] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'warning' | 'error' } | null>(null);

  useEffect(() => {
    const fetchPositions = async () => {
      const supabase = getSupabase();
      if (!supabase) {
        setIsLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('positions')
          .select('*')
          .eq('body_part', bodyPartParam)
          .eq('view_type', viewTypeParam);
        
        if (data && data.length > 0) {
          setDbPositions(data);
          const firstPos = data[0];
          // Initialize params close to ideal but slightly off so user has to adjust
          setParams(prev => ({
            ...prev,
            kv: firstPos.ideal_kvp ? firstPos.ideal_kvp - 10 : 75,
            mas: firstPos.ideal_mas ? firstPos.ideal_mas - 2 : 12
          }));
        }
      } catch (err) {
        console.error('Error fetching positions:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPositions();
  }, [bodyPartParam, viewTypeParam]);

  const dbPosition = dbPositions[0];
  const positionId = dbPosition?.id || 'CHEST_PA';
  const currentPosData = RADIOLOGY_POSITIONS[positionId as PositionKey] || RADIOLOGY_POSITIONS['CHEST_PA'];
  const gallery = dbPositions.length > 0 ? dbPositions.map(p => p.guide_image_url) : (currentPosData.galleryUrls || [currentPosData.setupImageUrl]);
  const displayLabel = dbPosition ? `${dbPosition.body_part} (${dbPosition.view_type})` : currentPosData.label;

  useEffect(() => {
    const timer = setInterval(() => setTimeElapsed(p => p + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const nextImage = () => {
    setDirection(1);
    setGalleryIndex((prev) => (prev + 1) % gallery.length);
  };
  const prevImage = () => {
    setDirection(-1);
    setGalleryIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const saveSimulationResult = async (xpEarned: number) => {
    const supabase = getSupabase();
    if (!supabase || !user) return;

    try {
      const userId = user.id;

      // 1. Save to exam_sessions (treating simulation as a session)
      await supabase.from('exam_sessions').insert({
        user_id: userId,
        total_questions: 1,
        correct_answers: xpEarned > 0 ? 1 : 0,
        xp_earned: xpEarned,
        answers_log: [{ positionId, params, feedback }]
      });

      // 2. Update profiles (xp_points and level)
      const currentXp = profile?.xp_points || 0;
      const currentLevel = profile?.level || 1;
      const newTotalXp = currentXp + xpEarned;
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
          colors: ['#00D9FF', '#BC4B9B', '#FFFFFF']
        });
      }

      // 4. Refresh global profile state
      await refreshProfile();
    } catch (err) {
      console.error('Failed to save simulation result:', err);
    }
  };

  const handleRadiationTrigger = () => {
    if (!isRadiationActive) {
       setIsRadiationActive(true);
       return;
    }
    // Final Exposure
    setIsExposed(true);
    // Visual feedback
    const audio = new Audio('https://www.soundjay.com/buttons/beep-01a.mp3');
    audio.play().catch(() => {});

    let xpEarned = 0;

    // Evaluate Exposure
    if (dbPosition) {
      const kvpDiff = Math.abs(params.kv - dbPosition.ideal_kvp);
      const masDiff = Math.abs(params.mas - dbPosition.ideal_mas);
      
      if (kvpDiff <= 5 && masDiff <= 2) {
        setFeedback({ message: 'Excellent exposure! Optimal contrast and density.', type: 'success' });
        xpEarned = 100;
      } else if (params.kv > dbPosition.ideal_kvp + 15 || params.mas > dbPosition.ideal_mas + 5) {
        setFeedback({ message: 'Overexposed. Image is too dark (burnt out).', type: 'error' });
        xpEarned = 10;
      } else if (params.kv < dbPosition.ideal_kvp - 15 || params.mas < dbPosition.ideal_mas - 5) {
        setFeedback({ message: 'Underexposed. Image is too bright (noisy/grainy).', type: 'error' });
        xpEarned = 10;
      } else {
        setFeedback({ message: 'Acceptable exposure, but could be optimized.', type: 'warning' });
        xpEarned = 50;
      }
    } else {
      setFeedback({ message: 'Exposure completed.', type: 'success' });
      xpEarned = 50;
    }

    // Save result to Supabase
    saveSimulationResult(xpEarned);

    // Use the xray_image_url directly from the current position
    const currentPosition = dbPositions[galleryIndex] || dbPosition;
    
    if (currentPosition && currentPosition.xray_image_url) {
      setXrayResultImage(currentPosition.xray_image_url);
    } else {
      setXrayResultImage(null);
    }
  };

  const resetExposures = () => {
    setIsExposed(false);
    setIsRadiationActive(false);
    setXrayResultImage(null);
    setFeedback(null);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#121212] text-white font-tajawal">
      {/* Level Up Modal */}
      <AnimatePresence>
        {showLevelUp && (
          <MotionDiv
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
          >
            <div className="bg-[#1E1E1E] border-2 border-[#00D9FF] rounded-[3rem] p-12 text-center max-w-sm w-full shadow-[0_0_50px_rgba(0,217,255,0.3)]">
              <div className="w-24 h-24 bg-[#00D9FF] rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_#00D9FF]">
                <Trophy size={48} className="text-[#0A1628]" />
              </div>
              <h2 className="text-4xl font-black mb-2 text-white">LEVEL UP!</h2>
              <p className="text-gray-400 mb-8">You've reached Level {newLevel}</p>
              <button 
                onClick={() => setShowLevelUp(false)}
                className="w-full py-4 bg-[#00D9FF] text-[#0A1628] rounded-2xl font-black hover:scale-105 transition-transform"
              >
                CONTINUE
              </button>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>

      {/* 1. THE CROWN: Patient Demographics (Top Ribbon) */}
      <div className="h-16 shrink-0 bg-[#1a1a1a] border-b border-white/10 flex items-center px-8 z-40 shadow-2xl">
        <div className="flex items-center gap-12 w-full">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#00D9FF]/10 flex items-center justify-center border border-[#00D9FF]/20 shadow-[0_0_15px_rgba(0,217,255,0.1)]">
              <UserIcon size={20} className="text-[#00D9FF]" />
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.2em] leading-none mb-1">Patient Identity</span>
              <span className="text-sm font-bold whitespace-nowrap tracking-tight">{pName}</span>
            </div>
          </div>

          <div className="h-8 w-px bg-white/5" />

          <div className="flex items-center gap-12 flex-1">
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.2em] leading-none mb-1">Accession ID</span>
              <span className="text-sm font-mono text-[#00D9FF]">PX-99201</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.2em] leading-none mb-1">Demographics</span>
              <span className="text-sm font-mono">{pAge}Y / {pGender}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.2em] leading-none mb-1">Procedure</span>
              <span className="text-sm font-bold text-[#BC4B9B]">{displayLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-[#48BB78]/10 px-4 py-1.5 rounded-full border border-[#48BB78]/20">
              <div className="w-2 h-2 rounded-full bg-[#48BB78] animate-pulse" />
              <span className="text-[10px] font-black text-[#48BB78] uppercase tracking-widest">Simulator Active</span>
            </div>
            <div className="text-sm font-mono text-gray-400 bg-black/40 px-4 py-1.5 rounded-lg border border-white/5">
              {Math.floor(timeElapsed / 60)}:{(timeElapsed % 60).toString().padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>

      {/* 2. THE HERO SECTION: Positioning Guide (Upper Half) */}
      <div className="h-[48vh] w-full relative bg-[#1E1E1E] border-b border-white/5 overflow-hidden group z-10">
        <AnimatePresence mode="popLayout" custom={direction}>
          <MotionDiv 
            key={galleryIndex}
            custom={direction}
            variants={{
              enter: (direction: number) => ({
                x: direction > 0 ? '100%' : direction < 0 ? '-100%' : 0,
                opacity: 0,
                scale: 0.95
              }),
              center: {
                x: 0,
                opacity: 1,
                scale: 1
              },
              exit: (direction: number) => ({
                x: direction < 0 ? '100%' : direction > 0 ? '-100%' : 0,
                opacity: 0,
                scale: 0.95
              })
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.3 }
            }}
            className="w-full h-full absolute inset-0"
          >
            <img 
              src={gallery[galleryIndex]} 
              className="w-full h-full object-contain bg-black/40" 
              alt="Positioning Reference" 
            />
          </MotionDiv>
        </AnimatePresence>

        {/* Cinematic Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent opacity-60 pointer-events-none" />
        
        <div className="absolute top-8 left-8 flex items-center gap-4 bg-black/60 backdrop-blur-xl px-6 py-3 rounded-[2rem] border border-white/10 shadow-2xl">
          <div className="p-2 bg-[#00D9FF]/20 rounded-full">
            <Target size={20} className="text-[#00D9FF]" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Positioning Protocol</span>
            <span className="text-xs text-gray-400">Reference View {galleryIndex + 1} of {gallery.length}</span>
          </div>
        </div>

        {/* Floating Navigation Arrows */}
        <div className="absolute inset-y-0 left-0 flex items-center px-8 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20">
          <MotionButton 
            whileHover={{ 
              scale: 1.15, 
              boxShadow: "0 0 25px rgba(0, 217, 255, 0.6)",
              backgroundColor: "rgba(0, 217, 255, 1)",
              color: "#0A1628"
            }}
            whileTap={{ scale: 0.9 }}
            onClick={prevImage}
            className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-2xl border border-white/20 flex items-center justify-center text-white transition-all shadow-2xl"
          >
            <ChevronLeft size={36} />
          </MotionButton>
        </div>
        <div className="absolute inset-y-0 right-0 flex items-center px-8 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20">
          <MotionButton 
            whileHover={{ 
              scale: 1.15, 
              boxShadow: "0 0 25px rgba(0, 217, 255, 0.6)",
              backgroundColor: "rgba(0, 217, 255, 1)",
              color: "#0A1628"
            }}
            whileTap={{ scale: 0.9 }}
            onClick={nextImage}
            className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-2xl border border-white/20 flex items-center justify-center text-white transition-all shadow-2xl"
          >
            <ChevronRight size={36} />
          </MotionButton>
        </div>

        {/* Progress Bar (Bottom of Hero) */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5">
          <MotionDiv 
            initial={{ width: 0 }}
            animate={{ width: `${((galleryIndex + 1) / gallery.length) * 100}%` }}
            className="h-full bg-[#00D9FF] shadow-[0_0_15px_#00D9FF]"
          />
        </div>
      </div>

      {/* 3. THE COMMAND CENTER (Lower Half) */}
      <div className="flex-1 grid grid-cols-12 gap-4 p-4 overflow-hidden">
        
        {/* B. THE RESULT: X-Ray Monitor (col-span-4) */}
        <div className="col-span-4 bg-[#1E1E1E] rounded-[2.5rem] border border-white/5 overflow-hidden flex flex-col shadow-2xl relative">
          <div className="h-10 bg-black/40 border-b border-white/5 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-2">
              <Monitor size={14} className="text-[#00D9FF]" />
              <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Digital Receptor Result</span>
            </div>
            <div className="w-2 h-2 rounded-full bg-[#48BB78] shadow-[0_0_8px_#48BB78]" />
          </div>

          <div className="flex-1 relative bg-black flex items-center justify-center p-6">
            <AnimatePresence mode="wait">
              {isExposed ? (
                <MotionDiv 
                  key="result"
                  initial={{ opacity: 0, filter: 'brightness(3)' }}
                  animate={{ opacity: 1, filter: 'brightness(1)' }}
                  className="w-full h-full relative"
                >
                  {xrayResultImage ? (
                    <img 
                      src={xrayResultImage}
                      className={`w-full h-full object-contain grayscale transition-all duration-1000 ${
                        feedback?.type === 'error' && feedback.message.includes('Overexposed') ? 'brightness-50 contrast-150' :
                        feedback?.type === 'error' && feedback.message.includes('Underexposed') ? 'brightness-150 contrast-50' :
                        feedback?.type === 'success' ? 'brightness-100 contrast-125' :
                        'brightness-100 contrast-100'
                      }`}
                      alt="X-Ray Result"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 bg-[#121212] p-6 text-center">
                      <Loader className="animate-spin text-[#00D9FF] mb-4" size={32} />
                      <p className="text-xs uppercase tracking-widest font-bold text-slate-400">
                        📡 Data Sync in progress... Radiograph is being calibrated by the server.
                      </p>
                    </div>
                  )}
                  
                  {feedback && (
                    <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full backdrop-blur-md border text-xs font-bold uppercase tracking-widest shadow-2xl ${
                      feedback.type === 'success' ? 'bg-green-500/20 border-green-500/50 text-green-400' :
                      feedback.type === 'warning' ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400' :
                      'bg-red-500/20 border-red-500/50 text-red-400'
                    }`}>
                      {feedback.message}
                    </div>
                  )}

                  <div className="absolute top-4 right-4">
                    <button 
                      onClick={resetExposures}
                      className="p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all group"
                    >
                      <RotateCcw size={16} className="text-gray-400 group-hover:text-white" />
                    </button>
                  </div>
                </MotionDiv>
              ) : (
                <div className="flex flex-col items-center gap-4 opacity-20">
                  <Crosshair size={48} />
                  <span className="text-[10px] font-black uppercase tracking-[0.3em]">Awaiting Exposure</span>
                </div>
              )}
            </AnimatePresence>
            
            {/* Radiation Flash */}
            {isRadiationActive && !isExposed && (
              <MotionDiv 
                animate={{ opacity: [0, 0.4, 0] }}
                transition={{ duration: 0.4, repeat: Infinity }}
                className="absolute inset-0 bg-[#DA3633] pointer-events-none mix-blend-screen"
              />
            )}
          </div>
        </div>

        {/* A. RADIOLOGICAL PARAMETERS (col-span-5) */}
        <div className="col-span-5 bg-[#1E1E1E] rounded-[2.5rem] border border-white/5 p-8 flex flex-col gap-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/5 rounded-lg">
                <Settings size={18} className="text-gray-400" />
              </div>
              <h3 className="text-sm font-black uppercase tracking-[0.2em]">Machine Console</h3>
            </div>
            <div className="px-4 py-1 bg-black/40 rounded-full border border-white/5 text-[10px] font-mono text-[#00D9FF]">
              SYSTEM READY
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 gap-6">
            {[
              { label: t('kilovoltage'), value: params.kv, unit: 'kVp', min: 40, max: 150, color: 'accent-[#00D9FF]', key: 'kv' },
              { label: 'mAs', value: params.mas, unit: 'mAs', min: 1, max: 100, color: 'accent-[#BC4B9B]', key: 'mas' },
              { label: 'Exposure Time', value: params.time, unit: 's', min: 0, max: 20, step: 0.01, color: 'accent-[#48BB78]', key: 'time' },
              { label: 'Focal Spot', value: params.focus, unit: 'mm', min: 0, max: 100, color: 'accent-[#D29922]', key: 'focus' },
            ].map((ctrl) => (
              <div key={ctrl.key} className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{ctrl.label}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-black text-white">{ctrl.value}</span>
                    <span className="text-[10px] font-bold text-gray-600 uppercase">{ctrl.unit}</span>
                  </div>
                </div>
                <input 
                  type="range" 
                  min={ctrl.min} 
                  max={ctrl.max} 
                  step={ctrl.step || 1}
                  value={ctrl.key === 'time' ? ctrl.value * 100 : ctrl.value}
                  onChange={(e) => {
                    const val = ctrl.key === 'time' ? parseFloat((parseInt(e.target.value) / 100).toFixed(2)) : parseInt(e.target.value);
                    setParams({...params, [ctrl.key]: val});
                  }}
                  className={`w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer ${ctrl.color}`}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center pt-4">
            <MotionButton 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRadiationTrigger}
              disabled={isExposed}
              className={`w-full py-6 rounded-[2rem] flex items-center justify-center gap-4 border-4 transition-all shadow-2xl ${
                isExposed ? 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed' :
                isRadiationActive 
                ? 'bg-[#DA3633] border-[#FF4D4D] animate-pulse shadow-[0_0_40px_rgba(218,54,51,0.5)]' 
                : 'bg-[#00D9FF] border-[#00A3FF] text-[#0A1628] hover:shadow-[0_0_40px_rgba(0,217,255,0.4)]'
              }`}
            >
              <Zap size={24} fill="currentColor" />
              <span className="text-sm font-black uppercase tracking-[0.3em]">
                {isRadiationActive ? 'Initiate Exposure' : 'Activate Radiation'}
              </span>
            </MotionButton>
          </div>
        </div>

        {/* C. TECH SPECS & INSTRUCTIONS (col-span-3) */}
        <div className="col-span-3 flex flex-col gap-4 overflow-hidden">
          {/* Tech Specs Grid */}
          <div className="bg-[#1E1E1E] rounded-[2rem] border border-white/5 p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-6">
              <ShieldCheck size={16} className="text-[#48BB78]" />
              <span className="text-[10px] font-black uppercase tracking-widest">Tech Protocol</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'SID', value: currentPosData.techParams.sid },
                { label: 'Grid', value: dbPosition ? (dbPosition.has_grid ? 'Yes' : 'No') : currentPosData.techParams.grid },
                { label: 'Coll.', value: currentPosData.techParams.collimation },
                { label: 'Breath', value: currentPosData.techParams.breathing },
              ].map((spec, i) => (
                <div key={i} className="bg-black/20 p-3 rounded-xl border border-white/5">
                  <div className="text-[8px] font-bold text-gray-500 uppercase mb-1">{spec.label}</div>
                  <div className="text-[10px] font-black text-white truncate">{spec.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Clinical Instructions Accordion */}
          <div className="flex-1 bg-[#1E1E1E] rounded-[2rem] border border-white/5 overflow-hidden flex flex-col shadow-xl">
            <button 
              onClick={() => setShowSteps(!showSteps)}
              className="w-full flex items-center justify-between p-6 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Layout size={18} className="text-[#BC4B9B]" />
                <span className="text-[10px] font-black uppercase tracking-widest">Instructions</span>
              </div>
              <ChevronDown size={16} className={`transition-transform duration-500 ${showSteps ? 'rotate-180' : ''}`} />
            </button>
            
            <div className={`flex-1 overflow-y-auto no-scrollbar transition-all duration-500 ${showSteps ? 'opacity-100' : 'opacity-0'}`}>
              <div className="p-6 pt-0 space-y-3">
                {currentPosData.clinicalSteps.map((step, i) => (
                  <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/5 text-[11px] leading-relaxed text-gray-400">
                    <span className="text-[#00D9FF] font-bold mr-2">{i + 1}.</span>
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default VirtualXRayRoom;
