
import React, { useState } from 'react';
import { Layers, Sun, Contrast, Maximize, Grid } from 'lucide-react';
import { DicomViewer } from '../pacs/DicomViewer';
import { DicomToolbar } from '../pacs/DicomToolbar';

export const PACSViewer: React.FC = () => {
  const [activeTool, setActiveTool] = useState('Wwwc');
  const [slice, setSlice] = useState(1);
  const [layout, setLayout] = useState<'grid' | 'single'>('grid');
  const [windowSettings, setWindowSettings] = useState<{ww: number, wc: number} | undefined>(undefined);

  // صور DICOM تجريبية
  const dicomImages = [
    'https://raw.githubusercontent.com/ivmartel/dwv/master/tests/data/bbmri-53323851.dcm',
    'https://raw.githubusercontent.com/ivmartel/dwv/master/tests/data/bbmri-53323851.dcm',
    'https://raw.githubusercontent.com/ivmartel/dwv/master/tests/data/bbmri-53323851.dcm',
    'https://raw.githubusercontent.com/ivmartel/dwv/master/tests/data/bbmri-53323851.dcm',
  ];

  const handlePresetChange = (ww: number, wc: number) => {
    setWindowSettings({ ww, wc });
  };

  return (
    <div className="h-full flex flex-col bg-black text-white font-tajawal">
      {/* شريط الأدوات العلوي */}
      <DicomToolbar 
        activeTool={activeTool} 
        onToolChange={setActiveTool} 
        onPresetChange={handlePresetChange}
      />

      {/* منطقة العرض الرئيسية */}
      <div className={`flex-1 overflow-hidden bg-[#0A1628] p-1 gap-1 ${
        layout === 'grid' ? 'grid grid-cols-2 grid-rows-2' : 'flex'
      }`}>
        {dicomImages.slice(0, layout === 'grid' ? 4 : 1).map((url, index) => (
          <div key={index} className="relative border border-white/5 rounded-lg overflow-hidden group">
            <DicomViewer 
              imageId={`wadouri:${url}`} 
              activeTool={activeTool}
              windowWidth={windowSettings?.ww}
              windowCenter={windowSettings?.wc}
            />
            
            {/* معلومات الـ Viewport */}
            <div className="absolute top-2 left-2 text-[8px] font-mono text-white/40 pointer-events-none">
               ID: SE00{index+1} / IM00{slice}
            </div>
            
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
               <button className="p-1.5 bg-black/60 rounded border border-white/10 text-gray-400 hover:text-white">
                 <Maximize size={12} />
               </button>
            </div>
          </div>
        ))}
      </div>

      {/* شريط التحكم السفلي */}
      <div className="h-16 border-t border-[#30363D] bg-[#161B22] flex items-center px-8 justify-between shrink-0">
        <div className="flex items-center gap-8 flex-1">
          <div className="flex flex-col gap-1 min-w-[200px]">
            <div className="flex justify-between text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-0.5">
              <span className="flex items-center gap-1.5"><Layers size={12} className="text-[#00D9FF]"/> Stack Navigation</span>
              <span className="text-white font-mono">Slice {slice} / 120</span>
            </div>
            <input 
              type="range" 
              value={slice} 
              min="1"
              max="120"
              onChange={(e) => setSlice(parseInt(e.target.value))}
              className="w-full h-1 bg-[#0D1117] rounded-full appearance-none cursor-pointer accent-[#00D9FF]"
            />
          </div>

          <button 
            onClick={() => setLayout(layout === 'grid' ? 'single' : 'grid')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase border transition-all ${
              layout === 'grid' ? 'bg-[#00D9FF]/10 text-[#00D9FF] border-[#00D9FF]/30' : 'bg-black/40 border-white/10 text-gray-400'
            }`}
          >
            <Grid size={14} /> Layout: {layout.toUpperCase()}
          </button>
        </div>

        <div className="flex items-center gap-6">
           <div className="text-right hidden sm:block">
              <div className="text-[8px] text-gray-500 font-black uppercase mb-0.5 tracking-tighter">AI Findings Confidence</div>
              <div className="flex items-center gap-2">
                 <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#48BB78]" style={{ width: '92%' }} />
                 </div>
                 <span className="text-[10px] font-mono font-bold text-[#48BB78]">92%</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
