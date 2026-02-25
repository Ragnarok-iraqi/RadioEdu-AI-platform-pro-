import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabase } from '../services/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Target, Zap, ChevronRight, CheckCircle, XCircle, AlertCircle, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Fix: Casting motion components to any to bypass environment-specific TypeScript errors
const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

interface ProtocolCase {
  id: string;
  image_guide_url?: string;
  guide_image_url?: string;
  clinical_scenario: string;
  correct_view: string;
  view_aliases: string[];
  kvp_min: number;
  kvp_max: number;
  mas_min: number;
  mas_max: number;
  cr_description?: string;
  cr_target_description?: string;
  mentor_explanation: string;
}

const STATIC_WRONG_CR = [
  "2 inches above iliac crest",
  "Mid-sagittal plane at T7",
  "Perpendicular to the IR, entering at the glabella",
  "Directed to C4 (level of the thyroid cartilage)",
  "Midway between the malleoli",
  "Centered directly to the scaphoid",
  "15° cephalic angle, directed to a point midway between ASIS and symphysis pubis",
  "Horizontal beam aimed at the bridge of the nose"
];

const STATIC_WRONG_VIEWS = [
  "AP Chest",
  "Lateral Skull",
  "AP Pelvis",
  "Lateral Cervical Spine",
  "PA Hand",
  "AP Knee",
  "Lateral Ankle",
  "AP Lumbar Spine",
  "Lateral Thoracic Spine",
  "AP Shoulder",
  "Lateral Elbow",
  "PA Wrist"
];

export const ProtocolMatrix: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [cases, setCases] = useState<ProtocolCase[]>([]);
  const [currentCaseIndex, setCurrentCaseIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  
  // User Answers
  const [viewName, setViewName] = useState('');
  const [crSelection, setCrSelection] = useState('');
  const [kvp, setKvp] = useState(70);
  const [mas, setMas] = useState(20);
  
  // State
  const [viewOptions, setViewOptions] = useState<string[]>([]);
  const [crOptions, setCrOptions] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [caseFeedback, setCaseFeedback] = useState<any>(null);
  const [isMissionComplete, setIsMissionComplete] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchCases = async () => {
      const supabase = getSupabase();
      if (!supabase) return;
      
      try {
        const { data, error } = await supabase
          .from('protocols_quiz')
          .select('*')
          .not('clinical_scenario', 'is', null);
          
        if (data && data.length > 0) {
          // Shuffle and take 5
          const shuffled = [...data].sort(() => 0.5 - Math.random());
          const selected = shuffled.slice(0, 5);
          setCases(selected);
          const firstCase = selected[0];
          generateViewOptions(firstCase.correct_view);
          generateCrOptions(firstCase.cr_target_description || firstCase.cr_description || 'Correct CR Target');
        }
      } catch (err) {
        console.error('Error fetching protocol cases:', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCases();
  }, []);

  const generateViewOptions = (correctView: string) => {
    const shuffledWrong = [...STATIC_WRONG_VIEWS].sort(() => 0.5 - Math.random()).slice(0, 3);
    const options = [correctView, ...shuffledWrong].sort(() => 0.5 - Math.random());
    setViewOptions(options);
  };

  const generateCrOptions = (correctCr: string) => {
    const shuffledWrong = [...STATIC_WRONG_CR].sort(() => 0.5 - Math.random()).slice(0, 3);
    const options = [correctCr, ...shuffledWrong].sort(() => 0.5 - Math.random());
    setCrOptions(options);
  };

  const handleSubmit = () => {
    const currentCase = cases[currentCaseIndex];
    let caseScore = 0;
    
    // 1. View Name (50 pts)
    const normalizedInput = viewName.toLowerCase().trim();
    const isViewCorrect = 
      normalizedInput === currentCase.correct_view.toLowerCase().trim() || 
      (currentCase.view_aliases && currentCase.view_aliases.some(alias => normalizedInput === alias.toLowerCase().trim()));
    
    if (isViewCorrect) caseScore += 50;

    // 2. Central Ray (50 pts)
    const correctCr = currentCase.cr_target_description || currentCase.cr_description || 'Correct CR Target';
    const isCrCorrect = crSelection === correctCr;
    if (isCrCorrect) caseScore += 50;

    // 3. Physics (100 pts)
    let kvpPts = 0;
    if (kvp >= currentCase.kvp_min && kvp <= currentCase.kvp_max) {
      kvpPts = 50;
    } else if (kvp >= currentCase.kvp_min - 5 && kvp <= currentCase.kvp_max + 5) {
      kvpPts = 25;
    }
    
    let masPts = 0;
    const masMinTolerance = currentCase.mas_min * 0.85;
    const masMaxTolerance = currentCase.mas_max * 1.15;
    
    if (mas >= currentCase.mas_min && mas <= currentCase.mas_max) {
      masPts = 50;
    } else if (mas >= masMinTolerance && mas <= masMaxTolerance) {
      masPts = 25;
    }
    
    caseScore += (kvpPts + masPts);
    
    setScore(prev => prev + caseScore);
    
    setCaseFeedback({
      total: caseScore,
      view: { correct: isViewCorrect, pts: isViewCorrect ? 50 : 0 },
      cr: { correct: isCrCorrect, pts: isCrCorrect ? 50 : 0 },
      physics: { kvpPts, masPts, total: kvpPts + masPts }
    });
    
    setShowFeedbackModal(true);
  };

  const finalizeExam = async (finalScore: number) => {
    if (!user) return;
    const supabase = getSupabase();
    if (!supabase) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('xp_points, diagnostic_accuracy')
        .eq('id', user.id)
        .single();

      const currentExamAccuracy = Math.round((finalScore / 1000) * 100);
      const newXp = (profile?.xp_points || 0) + finalScore;
      const newAccuracy = profile?.diagnostic_accuracy 
        ? Math.round((profile.diagnostic_accuracy + currentExamAccuracy) / 2) 
        : currentExamAccuracy;

      await supabase
        .from('profiles')
        .update({ xp_points: newXp, diagnostic_accuracy: newAccuracy })
        .eq('id', user.id);

      setSyncMessage(`Profile Synced: +${finalScore} XP | Accuracy Updated!`);
      await refreshProfile();
    } catch (err) {
      console.error('Error finalizing exam:', err);
    }
  };

  const handleNextCase = () => {
    setShowFeedbackModal(false);
    if (currentCaseIndex < cases.length - 1) {
      const nextIndex = currentCaseIndex + 1;
      setCurrentCaseIndex(nextIndex);
      const nextCase = cases[nextIndex];
      generateViewOptions(nextCase.correct_view);
      generateCrOptions(nextCase.cr_target_description || nextCase.cr_description || 'Correct CR Target');
      // Reset inputs
      setViewName('');
      setCrSelection('');
      setKvp(70);
      setMas(20);
    } else {
      setIsMissionComplete(true);
      finalizeExam(score);
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-slate-900 flex items-center justify-center text-cyan-400">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  if (cases.length === 0) {
    return (
      <div className="h-screen w-full bg-slate-900 flex items-center justify-center text-white">
        <p>No protocol cases found. Please ensure the database is populated.</p>
      </div>
    );
  }

  if (isMissionComplete) {
    return (
      <div className="h-screen w-full bg-slate-900 flex items-center justify-center p-6">
        <MotionDiv 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-800 border border-cyan-500/30 rounded-3xl p-12 max-w-2xl w-full text-center shadow-[0_0_50px_rgba(6,182,212,0.15)]"
        >
          <Award size={80} className="text-cyan-400 mx-auto mb-6" />
          <h1 className="text-4xl font-black text-white mb-4 tracking-tight">MISSION COMPLETE</h1>
          <p className="text-slate-400 mb-8 text-lg">You have completed The Clinical Protocol Matrix.</p>
          
          <div className="bg-slate-900 rounded-2xl p-8 mb-10 border border-slate-700">
            <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-2">Final Score</div>
            <div className="text-6xl font-black text-cyan-400">{score} <span className="text-2xl text-slate-500">/ 1000</span></div>
          </div>
          
          {syncMessage && (
            <MotionDiv 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 p-4 bg-green-500/20 border border-green-500/50 rounded-xl text-green-400 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} />
              {syncMessage}
            </MotionDiv>
          )}

          <button 
            onClick={() => navigate('/cases')}
            className="px-8 py-4 bg-cyan-500 text-slate-900 rounded-xl font-bold uppercase tracking-widest hover:bg-cyan-400 transition-colors w-full"
          >
            Return to Exam Center
          </button>
        </MotionDiv>
      </div>
    );
  }

  const currentCase = cases[currentCaseIndex];

  return (
    <div className="h-screen w-full bg-slate-900 text-slate-200 flex overflow-hidden font-sans">
      
      {/* LEFT COLUMN: Image */}
      <div className="w-[40%] h-full bg-black border-r border-slate-800 relative flex flex-col">
        <div className="absolute top-6 left-6 z-10 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2">
          <Activity size={16} className="text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Case {currentCaseIndex + 1} / 5</span>
        </div>
        
        <div className="flex-1 relative p-8 flex items-center justify-center">
          <img 
            src={currentCase.guide_image_url || currentCase.image_guide_url} 
            alt="Positioning Dummy" 
            className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(6,182,212,0.1)]"
          />
        </div>
        
        <div className="h-2 bg-slate-800 w-full">
          <MotionDiv 
            className="h-full bg-cyan-500"
            initial={{ width: `${(currentCaseIndex / 5) * 100}%` }}
            animate={{ width: `${((currentCaseIndex + 1) / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive Dashboard */}
      <div className="w-[60%] h-full flex flex-col overflow-y-auto custom-scrollbar relative">
        <div className="p-10 max-w-3xl mx-auto w-full flex-1 flex flex-col gap-10">
          
          {/* Header / Scenario */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-widest">
              <Target size={14} /> Clinical Scenario
            </div>
            <h2 className="text-2xl font-bold leading-relaxed text-white">
              {currentCase.clinical_scenario}
            </h2>
          </div>

          {/* Stage 1: Visual Recognition */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Stage 1: Visual Recognition</h3>
            <div className="space-y-3">
              <label className="text-sm text-slate-300 block mb-2">What is the official name of this view?</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {viewOptions.map((opt, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setViewName(opt)}
                    className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${viewName === opt ? 'bg-cyan-500/10 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'bg-slate-900 border-slate-700 hover:border-slate-500'}`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${viewName === opt ? 'border-cyan-400' : 'border-slate-500'}`}>
                      {viewName === opt && <div className="w-2 h-2 rounded-full bg-cyan-400" />}
                    </div>
                    <span className="text-sm text-slate-200 leading-snug">{opt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stage 2: Central Ray Targeting */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Stage 2: Central Ray Targeting</h3>
            <div className="space-y-3">
              {crOptions.map((opt, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setCrSelection(opt)}
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${crSelection === opt ? 'bg-cyan-500/10 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'bg-slate-900 border-slate-700 hover:border-slate-500'}`}
                >
                  <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${crSelection === opt ? 'border-cyan-400' : 'border-slate-500'}`}>
                    {crSelection === opt && <div className="w-2 h-2 rounded-full bg-cyan-400" />}
                  </div>
                  <span className="text-sm text-slate-200 leading-snug">{opt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stage 3: Physics Calibration */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 space-y-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Stage 3: Physics Calibration</h3>
            
            <div className="space-y-8">
              {/* kVp Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="text-sm text-slate-300">Kilovoltage Peak (kVp)</label>
                  <span className="text-2xl font-black text-cyan-400">{kvp} <span className="text-sm text-slate-500 font-bold">kVp</span></span>
                </div>
                <input 
                  type="range" 
                  min="40" 
                  max="150" 
                  value={kvp}
                  onChange={(e) => setKvp(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-xs text-slate-500 font-mono">
                  <span>40</span>
                  <span>150</span>
                </div>
              </div>

              {/* mAs Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="text-sm text-slate-300">Milliampere-seconds (mAs)</label>
                  <span className="text-2xl font-black text-cyan-400">{mas} <span className="text-sm text-slate-500 font-bold">mAs</span></span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="150" 
                  value={mas}
                  onChange={(e) => setMas(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-xs text-slate-500 font-mono">
                  <span>1</span>
                  <span>150</span>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 pb-12">
            <MotionButton 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={!viewName || !crSelection}
              className={`w-full py-5 rounded-xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all ${
                !viewName || !crSelection 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-cyan-500 text-slate-900 shadow-[0_0_30px_rgba(6,182,212,0.5)] border border-cyan-400 hover:bg-cyan-400'
              }`}
            >
              <Zap size={18} fill="currentColor" />
              Submit Protocol
            </MotionButton>
          </div>

        </div>
      </div>

      {/* Feedback Modal Overlay */}
      <AnimatePresence>
        {showFeedbackModal && caseFeedback && (
          <MotionDiv 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-xl"
          >
            <MotionDiv 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-slate-800 border border-slate-600 rounded-3xl p-8 max-w-xl w-full shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 border-4 border-slate-700 mb-4">
                  <span className="text-2xl font-black text-white">{caseFeedback.total}</span>
                </div>
                <h2 className="text-2xl font-bold text-white">Protocol Evaluated</h2>
                <p className="text-slate-400 mt-1">You earned {caseFeedback.total} out of 200 points.</p>
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-2">
                {/* View Name Feedback */}
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700 flex items-start gap-4">
                  {caseFeedback.view.correct ? <CheckCircle className="text-green-400 shrink-0 mt-0.5" size={20} /> : <XCircle className="text-red-400 shrink-0 mt-0.5" size={20} />}
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-bold text-slate-200">Visual Recognition</h4>
                      <span className="text-xs font-bold text-slate-400">+{caseFeedback.view.pts} pts</span>
                    </div>
                    {!caseFeedback.view.correct && (
                      <p className="text-sm text-slate-400 mt-2">Correct: <span className="text-white font-bold">{currentCase.correct_view}</span></p>
                    )}
                  </div>
                </div>

                {/* CR Feedback */}
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700 flex items-start gap-4">
                  {caseFeedback.cr.correct ? <CheckCircle className="text-green-400 shrink-0 mt-0.5" size={20} /> : <XCircle className="text-red-400 shrink-0 mt-0.5" size={20} />}
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-bold text-slate-200">Central Ray</h4>
                      <span className="text-xs font-bold text-slate-400">+{caseFeedback.cr.pts} pts</span>
                    </div>
                    {!caseFeedback.cr.correct && (
                      <p className="text-sm text-slate-400 mt-2">Correct: <span className="text-white font-bold">{currentCase.cr_target_description || currentCase.cr_description}</span></p>
                    )}
                  </div>
                </div>

                {/* Physics Feedback */}
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700 flex items-start gap-4">
                  {caseFeedback.physics.total === 100 ? <CheckCircle className="text-green-400 shrink-0 mt-0.5" size={20} /> : caseFeedback.physics.total > 0 ? <AlertCircle className="text-yellow-400 shrink-0 mt-0.5" size={20} /> : <XCircle className="text-red-400 shrink-0 mt-0.5" size={20} />}
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-bold text-slate-200">Physics Calibration</h4>
                      <span className="text-xs font-bold text-slate-400">+{caseFeedback.physics.total} pts</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500 block mb-1">kVp Range</span>
                        <span className="text-white font-bold">{currentCase.kvp_min} - {currentCase.kvp_max}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-1">mAs Range</span>
                        <span className="text-white font-bold">{currentCase.mas_min} - {currentCase.mas_max}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mentor Explanation */}
                {currentCase.mentor_explanation && (
                  <div className="bg-cyan-500/10 p-4 rounded-xl border border-cyan-500/20 mt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Activity size={16} className="text-cyan-400" />
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Mentor Note</span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">{currentCase.mentor_explanation}</p>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-700">
                <button 
                  onClick={handleNextCase}
                  className="w-full py-4 bg-white text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors"
                >
                  {currentCaseIndex < cases.length - 1 ? 'Next Case' : 'View Final Results'}
                  <ChevronRight size={18} />
                </button>
              </div>
            </MotionDiv>
          </MotionDiv>
        )}
      </AnimatePresence>

    </div>
  );
};

export default ProtocolMatrix;
