
import React from 'react';
import { 
  Sun, Move, Ruler, ZoomIn, 
  FlipHorizontal, Contrast, RefreshCw, Type, Square,
  Square as RectIcon, Search, Eraser, Layers
} from 'lucide-react';

interface DicomToolbarProps {
  activeTool: string;
  onToolChange: (tool: string) => void;
  onPresetChange: (ww: number, wc: number) => void;
}

export const DicomToolbar: React.FC<DicomToolbarProps> = ({ 
  activeTool, 
  onToolChange,
  onPresetChange
}) => {
  const mainTools = [
    { id: 'Wwwc', icon: Sun, label: 'السطوع والتباين' },
    { id: 'Pan', icon: Move, label: 'تحريك' },
    { id: 'Zoom', icon: ZoomIn, label: 'تكبير' },
    { id: 'Magnify', icon: Search, label: 'عدسة مكبرة' },
    { id: 'Length', icon: Ruler, label: 'قياس المسافة' },
    { id: 'Angle', icon: Type, label: 'قياس الزوايا' },
    { id: 'RectangleRoi', icon: RectIcon, label: 'منطقة اهتمام' },
    { id: 'Eraser', icon: Eraser, label: 'ممحاة القياسات' },
  ];

  const presets = [
    { label: 'Brain', ww: 80, wc: 40 },
    { label: 'Bone', ww: 2000, wc: 500 },
    { label: 'Lung', ww: 1500, wc: -600 },
    { label: 'Soft Tissue', ww: 400, wc: 40 },
  ];

  return (
    <div className="h-16 bg-[#161B22] border-b border-[#30363D] flex items-center px-6 justify-between shrink-0 shadow-lg z-50">
      <div className="flex items-center gap-3">
        {/* شريط الأدوات التفاعلي */}
        <div className="flex bg-[#0D1117] rounded-xl p-1 gap-1 border border-white/5">
          {mainTools.map(tool => (
            <button
              key={tool.id}
              onClick={() => onToolChange(tool.id)}
              className={`p-2 rounded-lg transition-all duration-200 group relative ${
                activeTool === tool.id 
                  ? 'bg-[#00D9FF] text-[#0A1628] shadow-[0_0_15px_rgba(0,217,255,0.3)]' 
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
              title={tool.label}
            >
              <tool.icon size={18} strokeWidth={activeTool === tool.id ? 2.5 : 2} />
              {activeTool === tool.id && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#0A1628] rounded-full" />
              )}
            </button>
          ))}
        </div>

        <div className="h-8 w-px bg-white/10 mx-2" />

        {/* عمليات إضافية */}
        <div className="flex gap-1.5">
          <button 
            className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg border border-transparent transition-all"
            onClick={() => {
               const { cornerstone } = window;
               // إعادة ضبط جميع العناصر المفعلة
               const enabledElements = cornerstone.getEnabledElements();
               enabledElements.forEach((el: any) => cornerstone.reset(el.element));
            }}
            title="إعادة ضبط الصورة"
          >
            <RefreshCw size={18} />
          </button>
          <button className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg border border-transparent transition-all" title="عكس أفقي">
            <FlipHorizontal size={18} />
          </button>
        </div>
      </div>

      {/* مستويات العرض المسبقة (Presets) */}
      <div className="hidden lg:flex items-center gap-4">
        <div className="flex items-center gap-2 mr-4">
           <Layers size={14} className="text-[#8B949E]" />
           <span className="text-[10px] font-bold text-[#8B949E] uppercase tracking-widest">Presets:</span>
        </div>
        <div className="flex bg-[#0D1117] rounded-xl p-1 border border-white/5">
           {presets.map((preset) => (
             <button 
               key={preset.label}
               onClick={() => onPresetChange(preset.ww, preset.wc)}
               className="px-3 py-1.5 text-[10px] font-bold uppercase text-gray-500 hover:text-[#00D9FF] hover:bg-white/5 rounded-lg transition-all"
             >
               {preset.label}
             </button>
           ))}
        </div>
        
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg">
           <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
           <span className="text-[9px] font-black uppercase tracking-widest">Diagnostic Mode</span>
        </div>
      </div>
    </div>
  );
};
