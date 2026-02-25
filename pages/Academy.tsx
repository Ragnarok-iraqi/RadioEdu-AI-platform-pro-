import React from 'react';
import { Lock } from 'lucide-react';
import { motion } from 'framer-motion';

// Fix: Casting motion components to any to bypass environment-specific TypeScript errors
const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

export const Academy: React.FC = () => {
  return (
    <div className="h-full w-full bg-[#0D1117] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#00D9FF]/5 rounded-full blur-[120px] pointer-events-none" />
      
      <MotionDiv 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 max-w-2xl w-full bg-[#161B22]/80 backdrop-blur-xl border border-[#30363D] rounded-3xl p-12 text-center shadow-2xl"
      >
        <div className="w-24 h-24 mx-auto mb-8 relative">
          <div className="absolute inset-0 bg-[#00D9FF]/20 rounded-full animate-ping opacity-75" />
          <div className="relative w-full h-full bg-[#1A2642] border-2 border-[#00D9FF] rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(0,217,255,0.3)]">
            <Lock size={40} className="text-[#00D9FF]" />
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight" dir="rtl">
          قريباً... الكورسات السريرية المتقدمة
        </h1>
        
        <p className="text-lg text-[#8B949E] mb-10 leading-relaxed max-w-xl mx-auto" dir="rtl">
          نعمل على تجهيز محتوى حصري تحت إشراف نخبة من خبراء الأشعة. استعدوا لنقلة نوعية في مساركم الأكاديمي.
        </p>

        <MotionButton
          whileHover={{ scale: 1.02 }}
          disabled
          className="px-8 py-4 bg-[#1A2642] border border-[#30363D] rounded-xl text-[#8B949E] font-bold uppercase tracking-widest cursor-not-allowed flex items-center gap-3 mx-auto"
        >
          <Lock size={18} />
          Unlock in Beta V2
        </MotionButton>
      </MotionDiv>
    </div>
  );
};

export default Academy;
