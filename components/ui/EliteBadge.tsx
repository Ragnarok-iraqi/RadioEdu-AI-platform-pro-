import React from 'react';
import { Crown } from 'lucide-react';

export const EliteBadge: React.FC = () => {
  return (
    <div className="group relative inline-flex items-center justify-center align-middle">
      <div className="relative flex items-center justify-center drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]">
        {/* We use an SVG gradient to properly color the Lucide icon, while keeping the requested classes for semantic matching if needed */}
        <svg width="0" height="0" className="absolute">
          <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop stopColor="#fbbf24" offset="0%" />
            <stop stopColor="#eab308" offset="100%" />
          </linearGradient>
        </svg>
        <Crown 
          size={18} 
          stroke="url(#gold-gradient)" 
          className="bg-gradient-to-r from-amber-400 to-yellow-500 text-transparent bg-clip-text"
        />
      </div>
      
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-black/90 border border-amber-500/30 text-amber-400 text-[10px] font-bold rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl" dir="rtl">
        عضو من النخبة المؤسسة - النسخة التجريبية 2026
        {/* Arrow */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/90"></div>
      </div>
    </div>
  );
};
