
import React from 'react';
import { PACSViewer } from '../components/viewer/PACSViewer';
import { Info, Users, Clock, History, ChevronLeft, ChevronRight } from 'lucide-react';

export const PACSViewerPage: React.FC = () => {
  return (
    <div className="h-full flex">
      {/* Body Regions Panel (Left) */}
      <aside className="w-[200px] border-l border-[#30363D] bg-[#161B22] flex flex-col">
        <div className="p-4 border-b border-[#30363D]">
          <h3 className="text-[10px] font-bold text-[#8B949E] uppercase tracking-widest">Body Regions</h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          {[
            { label: 'Localiser', count: 521, icon: '📍' },
            { label: 'Brain', count: 4, icon: '🧠' },
            { label: 'Neck', count: 123, icon: '🦴' },
            { label: 'Spine', count: 300, icon: '🐍', active: true, subItems: ['Sagittal T2', 'Sagittal T2 FThred', 'STa Flished'] },
            { label: 'Chest', count: 180, icon: '🫁' },
            { label: 'Abdomen', count: 104, icon: '🤰' }
          ].map((region, i) => (
            <div key={i}>
              <button className={`w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors text-xs ${region.active ? 'bg-gradient-to-r from-[#48BB7822] to-transparent border-r-2 border-[#48BB78]' : ''}`}>
                <div className="flex items-center gap-2">
                  <span>{region.icon}</span>
                  <span className={region.active ? 'text-[#48BB78] font-bold' : ''}>{region.label}</span>
                </div>
                <span className="text-[10px] text-[#8B949E]">{region.count}</span>
              </button>
              {region.active && region.subItems && (
                <div className="bg-black/20">
                  {region.subItems.map((sub, j) => (
                    <button key={j} className="w-full text-right px-10 py-2 text-[10px] text-[#8B949E] hover:text-[#00D9FF] hover:bg-white/5 transition-colors">
                      {sub}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Viewer (Center) */}
      <div className="flex-1 relative">
        <PACSViewer />
      </div>

      {/* Report Panel (Right) */}
      <aside className="w-[280px] border-r border-[#30363D] bg-[#161B22] flex flex-col">
        <div className="p-4 border-b border-[#30363D] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History size={16} className="text-[#00D9FF]" />
            <h3 className="font-bold text-sm">Study Info</h3>
          </div>
          <span className="text-[10px] bg-[#238636] text-white px-1.5 py-0.5 rounded font-bold">Reported</span>
        </div>
        
        <div className="flex-1 overflow-y-auto text-xs">
          <section className="p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-[#8B949E]">Body Part</span>
              <span className="font-medium">MRI Spine</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8B949E]">Modality</span>
              <span className="font-medium">MRI</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8B949E]">Patient</span>
              <span className="font-medium">[Anonymized]</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8B949E]">Study Date</span>
              <span className="font-medium">Mar 29, 2023</span>
            </div>
          </section>

          <div className="h-px bg-[#30363D]"></div>

          <section className="p-4">
            <h4 className="text-[10px] font-bold text-[#8B949E] uppercase mb-3">Series (20)</h4>
            <div className="space-y-2">
              {[
                { name: 'T2 Sagittal', frames: 48, active: true },
                { name: 'T1 Sagittal', frames: 48 },
                { name: 'T2 Axial', frames: 60 },
                { name: 'Myelogram', frames: 1 }
              ].map((s, i) => (
                <div key={i} className={`p-2 rounded-lg cursor-pointer transition-colors ${s.active ? 'bg-[#00D9FF]/10 border border-[#00D9FF]/20 text-[#00D9FF]' : 'hover:bg-white/5'}`}>
                   <div className="font-bold">{s.name}</div>
                   <div className="text-[10px] opacity-60">{s.frames} Frames</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="p-4 border-t border-[#30363D] space-y-2">
          <button className="w-full py-2 border border-[#30363D] rounded-lg text-xs font-bold hover:bg-white/5 transition-colors">
            DICOM Tags
          </button>
          <button className="w-full py-2 bg-[#00D9FF] text-[#0A1628] rounded-lg text-xs font-bold hover:opacity-90 transition-opacity">
            Submit Diagnosis
          </button>
        </div>
      </aside>
    </div>
  );
};
