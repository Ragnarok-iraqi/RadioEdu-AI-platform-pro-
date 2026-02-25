
import React from 'react';
import { useSimulation } from '../../../context/SimulationContext';
import { XRayViewport } from '../XRayViewport';
import { Settings, Folder, Save, Search, Play, Maximize, RotateCcw, PenTool } from 'lucide-react';

export const GEControlPanel: React.FC = () => {
  const { protocolValue, setProtocolValue, kvp, setKvp, results } = useSimulation();

  return (
    <div className="h-full flex flex-col bg-[#0d1117] text-gray-300 font-sans">
      {/* Title Bar */}
      <div className="h-8 bg-[#1a2642] flex items-center px-4 border-b border-[#30363d] justify-between">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-[#f7b731] flex items-center justify-center text-[10px] font-bold text-black">GE</div>
          <span className="text-[11px] font-bold">GE Simulator (Active - Centricity Style)</span>
        </div>
        <div className="flex gap-2">
          <div className="w-3 h-3 bg-[#30363d] rounded-sm" />
          <div className="w-3 h-3 bg-[#30363d] rounded-sm" />
          <div className="w-3 h-3 bg-[#DA3633] rounded-sm" />
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Worklist & Protocol (Wireframe Fig 4 Left/Center) */}
        <div className="w-[300px] border-r border-[#30363d] flex flex-col bg-[#161b22]">
          <div className="p-2 border-b border-[#30363d] flex gap-2">
             {[Folder, Save, Search, Settings].map((Icon, i) => (
               <button key={i} className="p-1.5 hover:bg-white/10 rounded"><Icon size={14} /></button>
             ))}
          </div>
          
          <div className="flex-1 flex flex-col overflow-hidden">
             {/* Patient List */}
             <div className="h-1/2 border-b border-[#30363d] p-3 overflow-y-auto">
                <h3 className="text-[10px] font-bold text-[#8B949E] uppercase mb-2">Patient Worklist</h3>
                <div className="space-y-1">
                   {[1,2,3].map(i => (
                     <div key={i} className="p-2 bg-black/20 rounded border border-white/5 text-[10px] h-12" />
                   ))}
                </div>
             </div>
             
             {/* Protocol Selection */}
             <div className="h-1/2 p-4 flex flex-col gap-3">
                <h3 className="text-[10px] font-bold text-[#8B949E] uppercase">Protocol Select</h3>
                <button className="py-3 px-4 bg-[#f7b731] text-black font-bold rounded-md text-xs shadow-lg">Chest High Res</button>
                <button className="py-3 px-4 bg-[#30363d] text-white font-bold rounded-md text-xs">Head Routine</button>
                
                {/* GE Specific Controls */}
                <div className="mt-auto p-4 bg-black/40 rounded-xl border border-[#f7b731]/30">
                  <label className="text-[10px] font-bold text-[#f7b731] block mb-2 uppercase">Noise Index (NI)</label>
                  <input 
                    type="range" min="5" max="30" step="0.5" 
                    value={protocolValue} 
                    onChange={(e) => setProtocolValue(parseFloat(e.target.value))}
                    className="w-full accent-[#f7b731]"
                  />
                  <div className="flex justify-between mt-1 text-[12px] font-mono font-bold text-white">
                    <span>NI:</span>
                    <span>{protocolValue.toFixed(1)}</span>
                  </div>
                </div>
             </div>
          </div>
        </div>

        {/* Center: Viewport */}
        <div className="flex-1 relative bg-black p-4 flex items-center justify-center">
          <div className="w-full h-full max-w-4xl border border-[#30363d] relative">
            <XRayViewport 
              imageSource="https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200" 
              photonFlux={results.photonFlux}
              label="Centricity LIVE View"
            />

            {/* Floating Tool Palette (Wireframe Fig 4 Right) */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-12 bg-[#161b22] border border-[#30363d] rounded-lg p-1 flex flex-col gap-1 shadow-2xl">
               {[Maximize, RotateCcw, Search, PenTool, Play].map((Icon, i) => (
                 <button key={i} className="p-2 hover:bg-[#f7b731] hover:text-black rounded transition-colors">
                   <Icon size={18} />
                 </button>
               ))}
            </div>
          </div>
        </div>
      </div>

      {/* GE Status Bar */}
      <div className="h-6 bg-[#161b22] border-t border-[#30363d] px-4 flex items-center justify-between text-[10px] text-gray-500 font-mono">
        <div className="flex gap-4">
           <span>KV: {kvp}</span>
           <span>EFF_MAS: {Math.round(results.effectiveMAs)}</span>
        </div>
        <div className="text-[#f7b731]">AUTO_mA: ON (SMART_MA)</div>
      </div>
    </div>
  );
};
