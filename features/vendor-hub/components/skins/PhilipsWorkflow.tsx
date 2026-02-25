
import React from 'react';
import { useSimulation } from '../../context/SimulationContext';
import { XRayViewport } from '../viewport';
import { Zap, Activity, Info, CheckCircle2, Sliders, Play, Radio, ShieldAlert } from 'lucide-react';

export const PhilipsWorkflow: React.FC = () => {
  const { protocolValue, setProtocolValue, results, kvp } = useSimulation();

  return (
    <div className="h-full flex flex-col bg-black text-[#FFB81C] font-sans overflow-hidden">
      {/* Philips IntelliSpace Cockpit Header */}
      <div className="h-12 bg-[#0a0a0a] border-b border-white/5 flex items-center justify-between px-8">
         <div className="flex items-center gap-6">
            <div className="text-2xl font-black italic tracking-tighter">PHILIPS</div>
            <div className="h-6 w-px bg-white/10" />
            <span className="text-[10px] font-bold text-white/40 tracking-[0.4em] uppercase">IntelliSpace AI Workstation v9</span>
         </div>
         <div className="flex items-center gap-6 text-[10px] font-mono">
            <span className="text-[#48BB78] flex items-center gap-2">
              <Radio size={12} className="animate-pulse"/> LINKED_TO_GANTRY
            </span>
            <span className="text-white/20">|</span>
            <span className="text-white/60">SESSION_ID: PH-44910</span>
         </div>
      </div>

      <div className="flex-1 flex overflow-hidden p-6 gap-6">
        {/* Left Cockpit Controls */}
        <aside className="w-[340px] flex flex-col gap-6">
           {/* DoseRight Index Control */}
           <div className="bg-[#0a0a0a] rounded-[2.5rem] p-8 border border-white/10 space-y-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#FFB81C]/40 to-transparent" />
              
              <div className="flex items-center gap-3 text-white/60 mb-2">
                <Sliders size={18} className="text-[#FFB81C]" />
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">DoseRight Index (DRI)</h3>
              </div>
              
              <div className="relative flex flex-col items-center justify-center">
                 <div className="w-40 h-40 rounded-full border border-white/5 flex items-center justify-center relative">
                    <div className="absolute inset-0 rounded-full border-4 border-white/5 animate-[pulse_4s_infinite]" />
                    <span className="text-6xl font-black tracking-tighter text-white">{protocolValue}</span>
                    {/* Radial Progress Logic */}
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                       <circle 
                         cx="80" cy="80" r="76" 
                         fill="transparent" 
                         stroke="#FFB81C" 
                         strokeWidth="8" 
                         strokeDasharray="478" 
                         strokeDashoffset={478 - (protocolValue / 30) * 478}
                         className="transition-all duration-700 ease-out"
                       />
                    </svg>
                 </div>
              </div>

              <div className="space-y-6 pt-4">
                <input 
                  type="range" min="1" max="30" step="1"
                  value={protocolValue} 
                  onChange={(e) => setProtocolValue(parseFloat(e.target.value))}
                  className="w-full accent-[#FFB81C] h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-black text-white/30 tracking-widest">
                  <span>MIN_DRI (1)</span>
                  <span>MAX_DRI (30)</span>
                </div>
              </div>
           </div>

           {/* Dose Modulation Visualization */}
           <div className="flex-1 bg-[#0a0a0a] rounded-[2.5rem] border border-white/10 p-8 flex flex-col gap-6">
              <div className="flex items-center gap-3 text-white/60">
                <Activity size={18} className="text-[#FFB81C]" />
                <span className="text-[11px] font-black uppercase tracking-[0.2em]">Dose Modulation</span>
              </div>
              
              <div className="flex-1 flex items-end justify-between gap-1 h-32 px-2">
                {[40, 60, 80, 70, 90, 85, 65, 55, 75, 95].map((h, i) => (
                  <div 
                    key={i} 
                    className="flex-1 bg-[#FFB81C]/20 border-t border-[#FFB81C]/40 transition-all duration-1000"
                    style={{ height: `${(h * protocolValue) / 30}%` }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
                 <div>
                    <span className="text-[9px] text-white/30 uppercase block mb-1">Target mAs</span>
                    <span className="text-xl font-bold font-mono text-white">{Math.round(results.effectiveMAs)}</span>
                 </div>
                 <div>
                    <span className="text-[9px] text-white/30 uppercase block mb-1">Energy Peak</span>
                    <span className="text-xl font-bold font-mono text-white">{kvp} kV</span>
                 </div>
              </div>
           </div>
        </aside>

        {/* Main Cockpit Display */}
        <main className="flex-1 flex flex-col gap-6">
           <div className="flex-1 bg-black rounded-[4rem] overflow-hidden border border-white/5 shadow-[0_0_150px_rgba(255,184,28,0.08)] relative">
              <XRayViewport 
                imageSource="https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200" 
                photonFlux={results.photonFlux}
                label="IntelliSpace Master Viewport"
              />
           </div>

           {/* Dashboard Control Bar */}
           <div className="h-24 bg-[#0a0a0a] rounded-[2.5rem] border border-white/10 flex items-center justify-between px-12 shadow-2xl">
              <div className="flex gap-6">
                 {[Sliders, Play, Info, CheckCircle2].map((Icon, i) => (
                   <button key={i} className={`w-14 h-14 flex items-center justify-center rounded-2xl border transition-all ${
                     i === 1 
                       ? 'bg-[#FFB81C] border-transparent text-black shadow-[0_0_20px_rgba(255,184,28,0.4)]' 
                       : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10'
                   }`}>
                     <Icon size={24} fill={i === 1 ? 'currentColor' : 'none'} />
                   </button>
                 ))}
              </div>
              
              <div className="flex items-center gap-8">
                 <div className="text-right">
                    <span className="text-[10px] text-white/40 font-black uppercase tracking-widest">Physics Quality</span>
                    <div className="text-lg font-bold text-[#48BB78]">ENHANCED_IMAGE_QA</div>
                 </div>
                 <div className="w-14 h-14 rounded-full border-2 border-[#DA3633] flex items-center justify-center text-[#DA3633]">
                    <ShieldAlert size={28} />
                 </div>
              </div>
           </div>
        </main>
      </div>
    </div>
  );
};
