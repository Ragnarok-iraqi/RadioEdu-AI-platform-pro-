
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DualView } from '../components/positioning/DualView';
import { TechnicalPanel } from '../components/positioning/TechnicalPanel';
import { ChevronRight, ArrowRight, Play, Upload, Sparkles, Brain, CheckCircle, AlertCircle } from 'lucide-react';
import { geminiService } from '../services/geminiService';

export const PositionDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  // Mock data for specific position
  const positionData = {
    titleAr: 'تصوير الصدر (خلفي-أمامي PA)',
    titleEn: 'Chest PA Radiography',
    descriptionAr: 'الوضعية الأساسية لتقييم الرئتين والقلب. تتطلب وقوف المريض مقابل الكاسيت.',
    setupImage: 'https://picsum.photos/seed/chest-setup/800/800',
    resultImage: 'https://picsum.photos/seed/chest-xray/800/800?grayscale',
    markers: [
      { x: 50, y: 45, label: 'Central Ray', labelAr: 'الأشعة المركزية (مستوى T7)' },
      { x: 20, y: 15, label: 'Apex', labelAr: 'قمة الرئة' },
      { x: 80, y: 85, label: 'Costophrenic Angle', labelAr: 'الزاوية الضلعية الحجابية' }
    ],
    tech: {
      kvp: '110 - 120',
      mas: '2 - 4',
      sid: '180 cm (72")',
      grid: 'Required',
      collimationAr: 'من قمة الرئتين إلى الحجاب الحاجز',
      breathingAr: 'شهيق عميق كامل (Second Inspiration)'
    }
  };

  const handleSimulateAnalysis = async () => {
    setIsAnalyzing(true);
    // In a real app, this would be an actual file upload.
    // For now, we simulate Gemini analysis.
    setTimeout(() => {
      setAnalysisResult({
        score: 92,
        findings: ['تموضع مثالي', 'توسيع جيد للصدر', 'السنتر عند الفقرة T7 صحيح'],
        errors: ['هناك دوران طفيف للجهة اليمنى'],
        xp: 150
      });
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-16 bg-[#161B22] border-b border-[#30363D] flex items-center justify-between px-8">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/guide')} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <ArrowRight size={20} />
          </button>
          <div>
            <h2 className="text-sm font-bold font-tajawal">{positionData.titleAr}</h2>
            <p className="text-[10px] text-[#8B949E] uppercase font-mono">{positionData.titleEn}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-1.5 bg-[#30363D] rounded-full text-xs font-bold hover:bg-[#454d55] transition-colors">
             <Play size={14} /> تشغيل الفيديو التعليمي
          </button>
          <button 
            onClick={handleSimulateAnalysis}
            className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-[#00D9FF] to-[#00A3FF] text-[#0A1628] rounded-full text-xs font-bold hover:opacity-90 transition-opacity"
          >
             <Sparkles size={14} /> فحص التموضع بالذكاء الاصطناعي
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {/* Main Content (Center) */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 h-full min-h-0">
            <div className="xl:col-span-2 flex flex-col gap-8 h-full">
               <div className="flex-1 min-h-[500px]">
                 <DualView 
                   setupImage={positionData.setupImage}
                   resultImage={positionData.resultImage}
                   anatomyMarkers={positionData.markers}
                   centralRayAr={positionData.markers[0].labelAr}
                 />
               </div>
               
               <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-6">
                 <h3 className="font-bold font-tajawal mb-4 flex items-center gap-2">
                    <Brain size={18} className="text-[#00D9FF]" />
                    خطوات التموضع الإكلينيكي
                 </h3>
                 <ul className="space-y-3">
                   {[
                     'يطلب من المريض خلع الملابس والمجوهرات من منطقة الصدر.',
                     'يقف المريض ووجهه مقابل الكاسيت (PA).',
                     'يتم وضع ذقن المريض فوق حافة الكاسيت.',
                     'يتم وضع ظهر اليدين على الحوض مع دفع المرفقين للأمام لفتح لوحي الكتف.',
                     'تؤخذ الصورة عند نهاية الشهيق العميق الثاني.'
                   ].map((step, i) => (
                     <li key={i} className="text-sm font-tajawal flex gap-3 text-[#E6EDF3]">
                       <span className="w-5 h-5 rounded-full bg-[#30363D] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i+1}</span>
                       {step}
                     </li>
                   ))}
                 </ul>
               </div>
            </div>

            {/* Sidebar (Right) */}
            <div className="space-y-8 h-full overflow-y-auto pr-2 scrollbar-thin">
              <TechnicalPanel 
                kvp={positionData.tech.kvp}
                mas={positionData.tech.mas}
                sid={positionData.tech.sid}
                grid={positionData.tech.grid}
                collimationAr={positionData.tech.collimationAr}
                breathingAr={positionData.tech.breathingAr}
              />

              {analysisResult && (
                <div className="bg-[#48BB7815] border border-[#48BB7840] rounded-2xl p-6 animate-in slide-in-from-right duration-500">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-[#48BB78] flex items-center gap-2">
                      <CheckCircle size={20} /> AI Analysis Report
                    </h3>
                    <div className="text-2xl font-black text-[#48BB78]">{analysisResult.score}%</div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-[10px] font-bold text-[#8B949E] uppercase mb-2">Findings</h4>
                      <div className="space-y-1">
                        {analysisResult.findings.map((f: string, i: number) => (
                          <div key={i} className="text-xs font-tajawal flex items-center gap-2">
                            <CheckCircle size={12} className="text-[#48BB78]" /> {f}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-[10px] font-bold text-[#8B949E] uppercase mb-2">Improvements</h4>
                      <div className="space-y-1">
                        {analysisResult.errors.map((e: string, i: number) => (
                          <div key={i} className="text-xs font-tajawal flex items-center gap-2">
                            <AlertCircle size={12} className="text-[#D29922]" /> {e}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#48BB7820] flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#8B949E]">REWARD EARNED</span>
                      <span className="text-xs font-bold text-[#48BB78]">+{analysisResult.xp} XP</span>
                    </div>
                  </div>
                </div>
              )}

              {isAnalyzing && (
                <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-12 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 border-4 border-[#30363D] border-t-[#00D9FF] rounded-full animate-spin mb-4"></div>
                  <h4 className="font-bold font-tajawal">جاري التحليل...</h4>
                  <p className="text-[10px] text-[#8B949E] mt-2">يقوم Gemini بمراجعة تموضع المريض والتشريح الموضح.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
