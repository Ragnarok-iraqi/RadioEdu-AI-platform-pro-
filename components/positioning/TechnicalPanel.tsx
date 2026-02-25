
import React from 'react';
import { Sliders, Wind, Zap, Ruler, Maximize } from 'lucide-react';

interface TechnicalPanelProps {
  kvp: string;
  mas: string;
  sid: string;
  grid: string;
  collimationAr: string;
  breathingAr: string;
}

export const TechnicalPanel: React.FC<TechnicalPanelProps> = ({
  kvp, mas, sid, grid, collimationAr, breathingAr
}) => {
  const items = [
    { icon: Zap, label: 'kVp (Kilovoltage)', value: kvp, color: '#00D9FF' },
    { icon: Sliders, label: 'mAs (Current)', value: mas, color: '#BC4B9B' },
    { icon: Ruler, label: 'SID (Distance)', value: sid, color: '#48BB78' },
    { icon: Maximize, label: 'Collimation', value: collimationAr, color: '#F7B731', arabic: true },
    { icon: Wind, label: 'Breathing', value: breathingAr, color: '#58A6FF', arabic: true }
  ];

  return (
    <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-6">
      <h3 className="text-sm font-bold font-tajawal mb-4 flex items-center gap-2">
        <Sliders size={18} className="text-[#00D9FF]" />
        المعايير التقنية للتصوير
      </h3>
      
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
        {items.map((item, idx) => (
          <div key={idx} className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
              <item.icon size={20} />
            </div>
            <div className="flex-1">
              <p className="text-[10px] text-[#8B949E] uppercase font-bold tracking-tight">{item.label}</p>
              <p className={`text-sm font-bold ${item.arabic ? 'font-tajawal' : 'font-mono'}`}>{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-[#D2992215] border border-[#D2992240] rounded-xl flex gap-3">
        <div className="text-[#D29922] mt-1"><Info size={16} /></div>
        <p className="text-[10px] text-[#D29922] font-tajawal leading-relaxed">
          تنبيه: هذه القيم تقديرية لمريض بالغ متوسط الحجم. يجب دائماً اتباع مبدأ ALARA لتقليل جرعة الإشعاع.
        </p>
      </div>
    </div>
  );
};

const Info = ({size, className}: {size: number, className?: string}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
);
