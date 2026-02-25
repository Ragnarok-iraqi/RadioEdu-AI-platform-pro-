
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RADIOLOGY_POSITIONS } from '../../constants';
import { Info, Layers, Maximize, Camera, Activity } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface BodyModelProps {
  activePosition: string;
}

// Fix: Casting motion components to any to bypass environment-specific TypeScript errors
const MotionDiv = motion.div as any;

export const BodyModel: React.FC<BodyModelProps> = ({ activePosition }) => {
  const { t } = useLanguage();
  const skeletonImageUrl = "https://docs.google.com/uc?export=download&id=163V2WlqntAMk9XXb9pRBXdNDXP7OVF42";

  return (
    <div className="w-full h-full bg-[#050a14] rounded-[32px] overflow-hidden relative border border-white/5 shadow-2xl group">
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #00D9FF 1px, transparent 0)', backgroundSize: '32px 32px' }}>
      </div>

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <AnimatePresence mode="wait">
          <MotionDiv 
            key="skeleton-image"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full h-full flex items-center justify-center"
          >
            <img 
              src={skeletonImageUrl} 
              alt="Skeleton Anatomy" 
              className="max-w-full max-h-full object-contain filter drop-shadow-[0_0_20px_rgba(0,217,255,0.2)]"
            />
            <MotionDiv 
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00D9FF] to-transparent opacity-30 pointer-events-none"
            />
          </MotionDiv>
        </AnimatePresence>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-[#00D9FF]/30 rounded-tl-lg" />
        <div className="absolute top-8 right-8 w-12 h-12 border-t-2 border-r-2 border-[#00D9FF]/30 rounded-tr-lg" />
        <div className="absolute bottom-8 left-8 w-12 h-12 border-b-2 border-l-2 border-[#00D9FF]/30 rounded-bl-lg" />
        <div className="absolute bottom-8 right-8 w-12 h-12 border-b-2 border-r-2 border-[#00D9FF]/30 rounded-br-lg" />
      </div>

      <div className="absolute top-6 left-6 flex flex-col gap-2">
        <div className="bg-black/60 backdrop-blur-xl p-3 px-5 rounded-2xl border border-white/10 flex items-center gap-3 shadow-lg">
          <Activity size={16} className="text-[#00D9FF] animate-pulse" />
          <span className="text-[10px] text-white font-bold uppercase tracking-widest">Anatomy Reference V4.0</span>
        </div>
        <div className="bg-[#00D9FF]/10 backdrop-blur-md p-2 px-4 rounded-xl border border-[#00D9FF]/20">
          <span className="text-[9px] text-[#00D9FF] font-bold uppercase">Mode: Static Reference</span>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 max-w-[280px] pointer-events-auto">
        <MotionDiv 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-[#0a1628]/80 backdrop-blur-2xl p-4 rounded-2xl border border-[#00D9FF]/30 shadow-2xl flex gap-4"
        >
          <div className="w-10 h-10 rounded-xl bg-[#00D9FF]/10 flex items-center justify-center shrink-0">
             <Info size={20} className="text-[#00D9FF]" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-tighter">{t('anatomy_note_title')}</h4>
            <p className="text-[10px] text-gray-300 leading-tight">{t('anatomy_note_desc')}</p>
          </div>
        </MotionDiv>
      </div>

      <div className="absolute top-6 right-6 flex flex-col gap-3">
        {[Layers, Camera, Maximize].map((Icon, i) => (
          <button key={i} className="w-10 h-10 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:text-[#00D9FF] transition-all pointer-events-auto">
            <Icon size={18} />
          </button>
        ))}
      </div>
    </div>
  );
};
