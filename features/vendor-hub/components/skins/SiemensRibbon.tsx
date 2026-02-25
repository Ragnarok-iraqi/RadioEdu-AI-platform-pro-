
import React from 'react';
import { useSimulation } from '../../context/SimulationContext';
import { XRayViewport } from '../viewport';
import { Shield, Activity, Thermometer, Info, ChevronDown, User, Layers, Monitor } from 'lucide-react';

export const SiemensRibbon: React.FC = () => {
  const { protocolValue, setProtocolValue, results, vendor } = useSimulation();

  return (
    <div className="h-full flex flex-col bg-[#F0F4F8] text-[#2D3A4A] font-sans">
      {/* Siemens Clinical Header */}
      <header className="bg-white border-b border-[#D1D9E6] shadow-sm z-20">
        <div className="h-8 bg-[#2D3A4A] flex items-center justify-between px-6 text-white text-[10px] font-bold">
           <div className="flex items-center gap-3">
             <div className="w-4 h-4 bg-[#009999] rounded-sm" />
             <span className="tracking-[0.2em] uppercase">SIEMENS HEALTHINEERS — SYNGO.VIA</span>
           </div>
           <div className="flex gap-4 items-center opacity-60 font-mono">
             <span className="flex items-center gap-1"><Monitor size={12}/> WORKSTATION_01</span>
             <span className="flex items-center gap-1"><Thermometer size={12}/> 38.4°C</span>
           </div>
        </div>

        {/* Tab Ribbon */}
        <div className="flex bg-[#E9EEF4] px-6 border-b border-[#D1D9E6]">
           {['Patient', 'Examination', 'Review', 'Post-Processing'].map((tab, i) => (
             <div key={i} className={`px-8 py-2.5 text-[11px] font-bold cursor-pointer transition-all relative ${
               i === 1 ? 'bg-white text-[#009999] shadow-sm' : 'text-gray-500 hover:text-gray-800'
             }`}>
               {tab}
               {i === 1 && <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#009999]" />}
             </div>
           ))}
        </div>

        {/* Control Ribbon (The "Bottom Ribbon" Style) */}
        <div className="p-4 px-8 flex gap-12 items-center bg-white h-24">
           {/* QRM Control */}
           <div className="flex flex-col gap-2 min-w-[320px]">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-[#009999] uppercase tracking-tighter">Quality Ref. mAs</span>
                <span className="text-2xl font-black text-[#2D3A4A]">{protocolValue}</span>
              </div>
              <input 
                type="range" min="50" max="500" step="10" 
                value={protocolValue} 
                onChange={(e) => setProtocolValue(parseFloat(e.target.value))}
                className="w-full accent-[#009999] h-2 bg-[#E9EEF4] rounded-full appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[9px] font-bold text-gray-400">
                <span>HIGH NOISE (50)</span>
                <span>LOW NOISE (500)</span>
              </div>
           </div>

           <div className="h-10 w-px bg-[#D1D9E6]" />

           {/* CARE Dose 4D Toggle */}
           <div className="flex gap-6">
              <div className="flex flex-col items-center gap-1.5 group cursor-pointer">
                 <div className="w-12 h-12 rounded-2xl bg-[#009999]/10 flex items-center justify-center text-[#009999] border border-[#009999]/20 group-hover:bg-[#009999] group-hover:text-white transition-all shadow-sm">
                   <Shield size={24} />
                 </div>
                 <span className="text-[9px] font-black uppercase tracking-tighter text-[#009999]">CARE Dose 4D</span>
              </div>

              <div className="flex flex-col items-center gap-1.5 opacity-40 grayscale pointer-events-none">
                 <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200">
                   <Activity size={24} />
                 </div>
                 <span className="text-[9px] font-black uppercase tracking-tighter">ADMIRE V.4</span>
              </div>
           </div>
        </div>
      </header>

      {/* Workspace Display */}
      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 bg-[#0A1628] p-8">
           <div className="w-full h-full rounded-[3rem] overflow-hidden border-[12px] border-[#2D3A4A] shadow-2xl relative">
              <XRayViewport 
                imageSource="https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200" 
                photonFlux={results.photonFlux}
                label="syngo.via RT Viewer"
              />
           </div>
        </main>

        {/* Task sidebar */}
        <aside className="w-[300px] bg-white border-l border-[#D1D9E6] p-6 flex flex-col gap-6">
           <div className="space-y-4">
              <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                <Layers size={16} className="text-[#009999]" /> Workflow Context
              </h4>
              <div className="bg-[#F0F4F8] p-4 rounded-2xl space-y-4 shadow-inner border border-[#D1D9E6]/50">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-gray-600">Scan Time</span>
                    <span className="text-[10px] font-mono font-bold">4.8s</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-gray-600">Dose Metric</span>
                    <span className="text-[10px] font-mono font-bold text-[#009999]">{results.estimatedDose.toFixed(2)} mGy</span>
                 </div>
              </div>
           </div>

           <div className="mt-auto space-y-3">
              <button className="w-full py-4 bg-[#009999] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:shadow-[#009999]/30 transition-all active:scale-[0.98]">
                 Start Examination
              </button>
              <button className="w-full py-4 bg-white border border-[#D1D9E6] text-[#2D3A4A] rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all">
                 Cancel Protocol
              </button>
           </div>
        </aside>
      </div>
    </div>
  );
};
