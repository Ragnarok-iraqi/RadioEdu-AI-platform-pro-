
import React from 'react';
import { useSimulation } from '../../../context/SimulationContext';
import { XRayViewport } from '../XRayViewport';
import { Play, Square, SkipBack, SkipForward, Printer, HelpCircle, Clock, CheckCircle } from 'lucide-react';

export const PhilipsWorkflow: React.FC = () => {
  const { protocolValue, setProtocolValue, results } = useSimulation();

  return (
    <div className="h-full flex flex-col bg-[#f0f2f5] text-[#1c1e21] font-sans">
      {/* Title Bar */}
      <div className="h-7 bg-[#213547] text-white flex items-center px-4 justify-between text-[11px]">
         <div className="flex gap-2">
            <span className="font-bold opacity-60">P</span>
            <span>Philips Simulator (Active - IntelliSpace Style)</span>
         </div>
         <div className="flex gap-3 items-center">
            <div className="w-4 h-4 rounded-full bg-gray-500" />
            <div className="w-4 h-4 rounded-full bg-gray-500" />
            <div className="w-4 h-4 rounded-full bg-[#cc0000]" />
         </div>
      </div>

      {/* Guided Workflow Bar (Wireframe Fig 6 Top) */}
      <div className="h-14 bg-white border-b border-[#ddd] flex items-center px-10 gap-1">
         {[
           { id: 1, label: 'Plan' },
           { id: 2, label: 'Acquire', active: true },
           { id: 3, label: 'Review' }
         ].map((step) => (
           <div key={step.id} className="flex-1 flex items-center h-full relative">
              <div className={`flex-1 flex items-center justify-center font-tajawal font-bold text-sm h-10 border ${
                step.active ? 'bg-[#0070e0] text-white border-[#0070e0]' : 'bg-[#f0f2f5] text-gray-500 border-[#ddd]'
              } ${step.id === 1 ? 'rounded-l-full' : step.id === 3 ? 'rounded-r-full' : ''}`}>
                {step.id}. {step.label}
              </div>
              {step.id < 3 && <div className="absolute right-[-10px] z-10 w-5 h-5 bg-white rotate-45 border-t border-r border-[#ddd]" />}
           </div>
         ))}
      </div>

      {/* Workspace */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4">
        {/* Left: Step-by-Step Guidance (Wireframe Fig 6 Left) */}
        <aside className="w-[280px] bg-white border border-[#ddd] rounded-lg shadow-sm flex flex-col">
           <div className="p-3 border-b bg-[#f8f9fa] font-bold text-xs">Guidance</div>
           <div className="p-4 space-y-4 overflow-y-auto flex-1">
              <p className="text-[11px] text-gray-600 leading-relaxed">
                 Select clinical protocol and verify DoseRight Index settings for current patient anatomy.
              </p>
              <div className="space-y-3">
                 {[
                   'Verify Patient ID',
                   'Adjust DRI value',
                   'Check ALARA limits'
                 ].map((task, i) => (
                   <label key={i} className="flex items-center gap-3 text-[11px] p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors">
                      <input type="checkbox" className="w-4 h-4 accent-[#0070e0]" />
                      <span>{task}</span>
                   </label>
                 ))}
              </div>
              
              {/* Philips Specific: DRI Slider */}
              <div className="mt-8 p-4 bg-[#0070e0]/5 border border-[#0070e0]/20 rounded-xl">
                 <label className="text-[10px] font-black text-[#0070e0] uppercase mb-2 block">DoseRight Index (DRI)</label>
                 <input 
                   type="range" min="1" max="40" 
                   value={protocolValue} 
                   onChange={(e) => setProtocolValue(parseFloat(e.target.value))}
                   className="w-full accent-[#0070e0]"
                 />
                 <div className="flex justify-between items-center mt-2">
                    <span className="text-xl font-black text-[#0070e0]">{protocolValue}</span>
                    <CheckCircle size={16} className="text-[#0070e0]" />
                 </div>
              </div>
           </div>
        </aside>

        {/* Center: Main Viewport */}
        <main className="flex-1 flex flex-col gap-4">
           <div className="flex-1 bg-black rounded-lg overflow-hidden border border-[#ddd] shadow-inner">
              <XRayViewport 
                imageSource="https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200" 
                photonFlux={results.photonFlux}
                label="IntelliSpace Image & Protocol Viewer"
              />
           </div>

           {/* Bottom Toolbar (Wireframe Fig 6 Bottom) */}
           <div className="h-12 bg-white border border-[#ddd] rounded-lg flex items-center justify-center gap-6 px-4">
              <div className="flex gap-2">
                 {[SkipBack, Play, Square, SkipForward, Printer, HelpCircle].map((Icon, i) => (
                   <button key={i} className={`p-2 rounded hover:bg-gray-100 ${i === 1 ? 'text-[#0070e0]' : 'text-gray-500'}`}>
                     <Icon size={18} />
                   </button>
                 ))}
              </div>
           </div>
        </main>

        {/* Right: Scan Status & Timer (Wireframe Fig 6 Right) */}
        <aside className="w-[240px] flex flex-col gap-4">
           <div className="bg-white border border-[#ddd] rounded-lg p-6 flex flex-col items-center shadow-sm">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Countdown</span>
              <div className="flex items-center gap-2 text-4xl font-mono font-black text-[#333]">
                 <Clock size={24} className="text-[#0070e0]" />
                 <span>00:09</span>
              </div>
              <div className="w-full h-1.5 bg-gray-100 rounded-full mt-6 overflow-hidden">
                 <div className="w-2/3 h-full bg-[#0070e0]" />
              </div>
              <span className="text-[9px] mt-2 text-gray-500 font-bold uppercase">Scan Progress</span>
           </div>

           <div className="flex-1 bg-white border border-[#ddd] rounded-lg p-4 flex flex-col gap-2 shadow-sm">
              <button className="w-full py-3 border border-[#ddd] text-xs font-bold rounded hover:bg-gray-50 transition-colors uppercase">Stop</button>
              <button className="w-full py-3 border border-[#ddd] text-xs font-bold rounded hover:bg-gray-50 transition-colors uppercase">Close</button>
              <button className="w-full py-3 bg-[#0070e0] text-white text-xs font-bold rounded hover:opacity-90 transition-colors uppercase mt-auto">Check All</button>
           </div>
        </aside>
      </div>
    </div>
  );
};
