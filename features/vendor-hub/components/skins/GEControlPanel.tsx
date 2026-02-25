
import React from 'react';
import { useSimulation } from '../../context/SimulationContext';
import { XRayViewport } from '../viewport';
import { 
  Settings, Activity, Cpu, Zap, History, User as UserIcon, 
  Layers, ChevronRight, ChevronDown, Camera, Eye, Maximize2, MoreVertical,
  Shield
} from 'lucide-react';

const GEDigitalDisplay: React.FC<{ label: string; value: string | number; unit?: string; active?: boolean }> = ({ label, value, unit, active }) => (
  <div className={`bg-black/60 border ${active ? 'border-[#E45800]/50 shadow-[0_0_10px_rgba(228,88,0,0.2)]' : 'border-zinc-800'} rounded flex flex-col p-2 min-w-[100px]`}>
    <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest mb-1">{label}</span>
    <div className="flex items-baseline gap-1">
      <span className={`text-xl font-mono font-bold tracking-tighter ${active ? 'text-[#E45800]' : 'text-[#E0F2FE]'}`}>
        {value}
      </span>
      {unit && <span className="text-[9px] font-bold text-zinc-600 uppercase ml-1">{unit}</span>}
    </div>
  </div>
);

const GESlider: React.FC<{ label: string; value: number; min: number; max: number; onChange: (v: number) => void; color?: string }> = ({ label, value, min, max, onChange, color = '#E45800' }) => (
  <div className="flex flex-col gap-2 items-center h-48 py-2">
    <div className="flex-1 relative w-4 bg-zinc-900 rounded-full border border-zinc-800 overflow-hidden cursor-pointer group">
      <div 
        className="absolute bottom-0 left-0 right-0 transition-all duration-200"
        style={{ height: `${((value - min) / (max - min)) * 100}%`, backgroundColor: color }}
      />
      <input 
        type="range" min={min} max={max} step={(max - min) / 100} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer rotate-180 [writing-mode:bt-lr]"
        style={{ appearance: 'slider-vertical' } as any}
      />
    </div>
    <div className="flex flex-col items-center">
      <span className="text-[9px] font-mono font-bold" style={{ color }}>{value.toFixed(1)}</span>
      <span className="text-[7px] font-bold text-zinc-600 uppercase tracking-tighter mt-1">{label}</span>
    </div>
  </div>
);

const GEToggle: React.FC<{ label: string; active: boolean; onClick: () => void; icon?: React.ElementType }> = ({ label, active, onClick, icon: Icon }) => (
  <button
    onClick={onClick}
    className={`relative flex flex-col items-center justify-center gap-1.5 w-16 h-16 rounded border transition-all duration-200 ${
      active 
        ? 'bg-[#E45800]/20 border-[#E45800] text-[#E45800] shadow-[0_0_10px_rgba(228,88,0,0.1)]' 
        : 'bg-zinc-900 border-zinc-800 text-zinc-600 hover:border-zinc-700'
    }`}
  >
    {Icon && (() => {
      const IconComp = Icon as any;
      return <IconComp size={14} />;
    })()}
    <span className="text-[8px] font-black uppercase tracking-tight text-center px-1">{label}</span>
  </button>
);

export const GEControlPanel: React.FC = () => {
  const { protocolValue, setProtocolValue, kvp, setKvp, irLevel, setIrLevel, results, activePatient } = useSimulation();

  return (
    <div className="h-screen w-full flex flex-col bg-[#000000] text-zinc-400 font-sans select-none overflow-hidden">
      <div className="h-10 bg-[#121212] border-b border-[#27272a] flex items-center justify-between px-4 shrink-0 z-50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#E45800] rounded-sm flex items-center justify-center text-[10px] font-black text-black">GE</div>
            <span className="text-[10px] font-black text-white tracking-[0.15em] uppercase">Revolution CT Control</span>
          </div>
          <div className="h-4 w-[1px] bg-zinc-800" />
          <div className="flex items-center gap-4 text-[9px] font-mono text-zinc-500">
            <span className="flex items-center gap-1"><Cpu size={12}/> CORE_9.1</span>
            <span className="flex items-center gap-1 text-[#48BB78]"><Activity size={12}/> SYSTEM_READY</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {activePatient && (
            <div className="flex items-center gap-3 bg-zinc-900/50 px-3 py-1 rounded border border-zinc-800">
              <UserIcon size={12} className="text-[#E45800]" />
              <span className="text-[9px] font-bold text-white uppercase">{activePatient.name}</span>
            </div>
          )}
          <Settings size={14} className="text-zinc-600 hover:text-white cursor-pointer transition-colors" />
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-[300px] bg-[#121212] border-r border-[#27272a] flex flex-col shrink-0">
          <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
            <h2 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Technique Setup</h2>
            <ChevronDown size={14} className="text-zinc-700" />
          </div>

          <div className="flex-1 p-4 flex flex-col gap-6">
            <div className="flex justify-around items-start bg-black/40 rounded-lg border border-zinc-800/50 p-4">
              <GESlider label="kVp" min={80} max={140} value={kvp} onChange={setKvp} />
              <GESlider label="NI" min={5} max={30} value={protocolValue} onChange={setProtocolValue} />
              <GESlider label="ASiR-V %" min={0} max={100} value={irLevel} onChange={setIrLevel} color="#00D9FF" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <GEToggle label="Smart MA" active={true} icon={Zap} onClick={() => {}} />
              <GEToggle label="ASiR-V" active={irLevel > 0} icon={Layers} onClick={() => setIrLevel(irLevel > 0 ? 0 : 40)} />
              <GEToggle label="Dose Check" active={true} icon={Shield} onClick={() => {}} />
            </div>

            <div className="mt-auto bg-black/60 rounded-lg border border-zinc-800 p-4 space-y-3">
               <div className="flex justify-between items-center text-[8px] text-zinc-600 font-black uppercase">Physics Output</div>
               <div className="flex justify-between text-[10px]">
                  <span>Effective mAs</span>
                  <span className="text-white font-mono">{Math.round(results.effectiveMAs)}</span>
               </div>
               <div className="flex justify-between text-[10px]">
                  <span>Texture Look</span>
                  <span className={irLevel > 60 ? 'text-[#00D9FF]' : 'text-zinc-400'}>{irLevel > 60 ? 'WAXY / PLASTIC' : 'NATURAL'}</span>
               </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col relative bg-[#0a0a0a]">
          <div className="flex-1 p-6 flex items-center justify-center relative">
            <div className="w-full h-full max-w-4xl border border-[#27272a] rounded shadow-2xl overflow-hidden bg-black">
              <XRayViewport 
                imageSource="https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200" 
                photonFlux={results.photonFlux}
                label="GE Revolution LIVE View"
              />
            </div>
            <div className="absolute right-10 top-1/2 -translate-y-1/2 flex flex-col gap-2 p-1.5 bg-[#121212]/80 backdrop-blur-md border border-zinc-800 rounded shadow-xl">
               {[Maximize2, Camera, Eye, MoreVertical].map((Icon, i) => (
                 <button key={i} className="w-9 h-9 flex items-center justify-center text-zinc-600 hover:text-[#E45800] hover:bg-white/5 rounded transition-all">
                   <Icon size={16} />
                 </button>
               ))}
            </div>
          </div>

          <div className="h-28 bg-[#121212] border-t border-[#27272a] flex items-center px-8 gap-10 shrink-0">
            <div className="flex gap-4">
              <GEDigitalDisplay label="Peak kV" value={kvp} unit="kV" active />
              <GEDigitalDisplay label="ASiR-V" value={irLevel} unit="%" active={irLevel > 0} />
              <GEDigitalDisplay label="CTDIvol" value={results.estimatedDose.toFixed(2)} unit="mGy" />
            </div>
            <div className="h-12 w-[1px] bg-zinc-800" />
            <button className="w-20 h-20 rounded-full bg-[#E45800] border-4 border-black text-black flex flex-col items-center justify-center gap-1 shadow-[0_0_20px_rgba(228,88,0,0.3)] hover:scale-105 active:scale-95 transition-all group shrink-0">
              <Zap size={24} fill="currentColor" />
              <span className="text-[8px] font-black uppercase">Expose</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};
