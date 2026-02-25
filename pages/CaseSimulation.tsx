
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_CASES } from '../constants';
import { Brain, Target, Trophy, ArrowRight, CheckCircle2, AlertTriangle, Sparkles, Crosshair } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Fix: Casting motion components to any to bypass environment-specific TypeScript errors
const MotionDiv = motion.div as any;

export const CaseSimulation: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState<'intro' | 'analyze' | 'result'>('intro');
  const [userSelection, setUserSelection] = useState<{ x: number, y: number } | null>(null);
  const [iouScore, setIouScore] = useState(0);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  
  const currentCase = MOCK_CASES.find(c => c.id === id) || MOCK_CASES[0];

  const handleStartAnalysis = () => setStep('analyze');

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (step !== 'analyze' || isAiProcessing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setUserSelection({ x, y });
  };

  const handleSubmitAnalysis = () => {
    if (!userSelection) return;
    setIsAiProcessing(true);
    
    // Simulate AI reasoning and IoU calculation
    setTimeout(() => {
      // Logic: If user clicks near target (e.g. 50, 40 for mock purposes)
      // For this simulation, we generate a pseudo-random high score if they clicked middle-ish
      const target = { x: 55, y: 45 };
      const dist = Math.sqrt(Math.pow(userSelection.x - target.x, 2) + Math.pow(userSelection.y - target.y, 2));
      const calculatedIou = Math.max(0, 100 - (dist * 2.5)).toFixed(1);
      
      setIouScore(parseFloat(calculatedIou));
      setIsAiProcessing(false);
      setStep('result');
    }, 2000);
  };

  return (
    <div className="h-full bg-[#050a14] flex flex-col font-tajawal overflow-hidden">
      {/* Header */}
      <div className="h-16 bg-[#161B22] border-b border-white/5 flex items-center justify-between px-8">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/cases')} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <ArrowRight size={20} />
          </button>
          <div>
            <h2 className="text-sm font-bold">{currentCase.title}</h2>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest">{currentCase.modality} Simulation</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-black/40 px-3 py-1 rounded-full border border-white/10 flex items-center gap-2">
            <Trophy size={14} className="text-[#D29922]" />
            <span className="text-xs font-bold text-[#D29922]">{currentCase.xpReward} XP Pot</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {/* Left: Interactive Image Area */}
        <div className="flex-1 bg-black relative flex items-center justify-center p-8">
          <AnimatePresence mode="wait">
            {step === 'intro' ? (
              <MotionDiv 
                key="intro"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="max-w-md text-center space-y-6"
              >
                <div className="w-20 h-20 bg-[#00D9FF]/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Brain size={40} className="text-[#00D9FF]" />
                </div>
                <h1 className="text-3xl font-bold">Clinical Case Briefing</h1>
                <p className="text-gray-400 leading-relaxed">{currentCase.clinicalHistory}</p>
                <button 
                  onClick={handleStartAnalysis}
                  className="w-full py-4 bg-[#00D9FF] text-[#0A1628] rounded-2xl font-bold shadow-2xl hover:scale-105 transition-transform"
                >
                  Start Diagnostic Duel
                </button>
              </MotionDiv>
            ) : (
              <MotionDiv 
                key="main"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative h-full aspect-square group cursor-crosshair"
                onClick={handleImageClick}
              >
                <img 
                  src={currentCase.thumbnailUrl} 
                  alt="Case Image" 
                  className="w-full h-full object-contain rounded-2xl grayscale hover:grayscale-0 transition-all duration-700"
                />
                
                {/* AI Heatmap Mock (Shown on result) */}
                {step === 'result' && (
                  <div className="absolute top-[40%] left-[50%] w-32 h-32 bg-[#48BB78]/30 rounded-full blur-3xl animate-pulse pointer-events-none border-2 border-[#48BB78]" />
                )}

                {/* User Selection Pin */}
                {userSelection && (
                  <div 
                    className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 border-2 border-[#00D9FF] rounded-full flex items-center justify-center bg-[#00D9FF]/20 shadow-[0_0_20px_#00D9FF88]"
                    style={{ left: `${userSelection.x}%`, top: `${userSelection.y}%` }}
                  >
                    <Crosshair size={16} className="text-[#00D9FF]" />
                  </div>
                )}

                {/* Processing Overlay */}
                {isAiProcessing && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl">
                    <div className="w-12 h-12 border-4 border-[#00D9FF]/20 border-t-[#00D9FF] rounded-full animate-spin mb-4"></div>
                    <p className="text-[#00D9FF] text-sm font-bold animate-pulse">Gemini analyzing findings...</p>
                  </div>
                )}
              </MotionDiv>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Info Panel */}
        <div className="w-[400px] border-r border-white/5 bg-[#0D1117] p-8 flex flex-col gap-6">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#8B949E] uppercase tracking-widest">Case Intelligence</h3>
            <div className="p-4 bg-[#161B22] rounded-2xl border border-white/5 flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#48BB78]/10 flex items-center justify-center text-[#48BB78]">
                <Target size={24} />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 font-bold">DIFFICULTY</p>
                <p className="text-sm font-bold text-[#48BB78]">{currentCase.difficulty}</p>
              </div>
            </div>
          </div>

          <div className="flex-1">
            {step === 'analyze' && (
              <div className="space-y-6">
                <div className="p-6 bg-[#1E3A5F]/20 border border-[#00D9FF]/20 rounded-2xl">
                  <h4 className="font-bold text-[#00D9FF] mb-2 flex items-center gap-2">
                    <Brain size={16} /> Clinical Challenge
                  </h4>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    حدد موضع العرض (Finding) الأكثر أهمية في هذه الصورة. دقة اختيارك ستقارن بالـ AI Ground Truth.
                  </p>
                </div>

                {!userSelection ? (
                  <div className="p-8 border-2 border-dashed border-white/10 rounded-2xl text-center">
                    <p className="text-xs text-gray-500">اضغط على موضع الإصابة في الصورة للبدء</p>
                  </div>
                ) : (
                  <button 
                    onClick={handleSubmitAnalysis}
                    className="w-full py-4 bg-gradient-to-r from-[#00D9FF] to-[#00A3FF] text-[#0A1628] rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl"
                  >
                    <Sparkles size={18} /> Submit for AI Comparison
                  </button>
                )}
              </div>
            )}

            {step === 'result' && (
              <MotionDiv 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="p-8 text-center bg-[#161B22] rounded-[32px] border border-[#48BB78]/30">
                  <p className="text-xs text-gray-500 font-bold uppercase mb-2">Intersection over Union (IoU)</p>
                  <h2 className="text-6xl font-black text-[#48BB78] mb-4">{iouScore}%</h2>
                  <div className="flex items-center justify-center gap-2 text-[#48BB78]">
                    <CheckCircle2 size={16} />
                    <span className="text-sm font-bold">Excellent Precision!</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">AI Feedback</h4>
                  <div className="p-4 bg-[#0a1628] rounded-2xl border border-white/5 text-sm leading-relaxed text-gray-300">
                    تم رصد منطقة التكثيف (Opacification) بشكل دقيق. يتطابق تحديدك مع المنطقة المحددة من قبل خوارزمية RadioEdu بنسبة عالية.
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase">XP Awarded</p>
                    <p className="text-xl font-bold text-[#D29922]">+{Math.floor(currentCase.xpReward * (iouScore/100))} XP</p>
                  </div>
                  <button 
                    onClick={() => navigate('/cases')}
                    className="px-6 py-3 bg-[#30363D] hover:bg-white/10 rounded-xl text-sm font-bold transition-all"
                  >
                    Next Case
                  </button>
                </div>
              </MotionDiv>
            )}
          </div>

          <div className="p-4 bg-[#DA363310] border border-[#DA363320] rounded-xl flex gap-3">
            <AlertTriangle size={16} className="text-[#DA3633] shrink-0 mt-0.5" />
            <p className="text-[9px] text-[#DA3633] font-tajawal">
              هذه محاكاة تعليمية. التشخيص النهائي يجب أن يعتمد دائماً على مراجعة الطبيب المختص والبيانات الإكلينيكية الكاملة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
