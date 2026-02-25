
import React from 'react';
import { useSimulation } from '../../../context/SimulationContext';
import { XRayViewport } from '../XRayViewport';
import { User, Search, Trash2, Layout, Image, Activity, Settings, HelpCircle, ChevronDown } from 'lucide-react';

export const SiemensRibbon: React.FC = () => {
  const { protocolValue, setProtocolValue, results } = useSimulation();

  return (
    <div className="h-full flex flex-col bg-[#e0e0e0] text-[#333] font-sans rtl:font-tajawal">
      {/* Siemens Ribbon Toolbar (Wireframe Fig 5) */}
      <header className="bg-white border-b border-[#ccc] shadow-sm">
        <div className="h-8 bg-[#333] flex items-center justify-between px-4 text-white text-[11px]">
           <div className="flex items-center gap-2">
             <Layout size={12} />
             <span>Siemens Simulator (Active - syngo.via Style)</span>
           </div>
           <div className="flex gap-4">
             <HelpCircle size={14} />
             <Settings size={14} />
           </div>
        </div>

        {/* Ribbon Tabs */}
        <div className="flex border-b border-[#ddd] bg-[#f5f5f5]">
           {['Patient', 'Examination', 'Viewing', '3D'].map((tab, i) => (
             <div key={i} className={`px-6 py-1.5 text-[11px] font-bold cursor-pointer ${i === 1 ? 'bg-white border-x border-[#ddd] text-[#007ad9]' : 'text-gray-600'}`}>
               {tab}
             </div>
           ))}
        </div>

        {/* Ribbon Content */}
        <div className="p-2 flex gap-1 h-20 items-center overflow-x-auto">
           <div className="flex flex-col items-center justify-center px-4 border-r border-[#ddd]">
              <div className="p-2 bg-[#007ad9]/10 rounded-lg text-[#007ad9]"><User size={20} /></div>
              <span className="text-[9px] mt-1 font-bold">Register</span>
           </div>
           <div className="flex flex-col items-center justify-center px-4 border-r border-[#ddd]">
              <div className="p-2 bg-[#007ad9]/10 rounded-lg text-[#007ad9]"><Search size={20} /></div>
              <span className="text-[9px] mt-1 font-bold">Search</span>
           </div>
           {/* Siemens Quality Control (Ref mAs) */}
           <div className="px-6 flex flex-col justify-center min-w-[200px]">
              <label className="text-[9px] font-black text-[#007ad9] uppercase mb-1">Quality Ref. mAs</label>
              <input 
                type="range" min="50" max="400" step="10" 
                value={protocolValue} 
                onChange={(e) => setProtocolValue(parseFloat(e.target.value))}
                className="w-full accent-[#007ad9]"
              />
              <div className="flex justify-between text-[11px] font-bold mt-1">
                 <span>{protocolValue} mAs</span>
                 <span className="text-gray-400">Care Dose 4D</span>
              </div>
           </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Patient List (Wireframe Fig 5 Left) */}
        <div className="w-[280px] bg-white border-r border-[#ccc] flex flex-col">
           <div className="p-2 bg-[#f0f0f0] border-b border-[#ccc] text-[10px] font-bold">Patient List</div>
           <div className="flex-1 p-2">
              <table className="w-full text-[10px] border-collapse">
                 <thead className="bg-[#f5f5f5] text-left">
                    <tr><th className="p-1 border">ID</th><th className="p-1 border">Name</th></tr>
                 </thead>
                 <tbody>
                    <tr><td className="p-1 border">2021-001</td><td className="p-1 border">John Smith</td></tr>
                 </tbody>
              </table>
           </div>
        </div>

        {/* Center: Viewport */}
        <div className="flex-1 bg-[#1a1a1a] p-2">
           <XRayViewport 
             imageSource="https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200" 
             photonFlux={results.photonFlux}
             label="syngo.via VIEWPORT 1"
           />
        </div>

        {/* Right: Task Panels (Wireframe Fig 5 Right) */}
        <div className="w-[240px] bg-[#f0f0f0] border-l border-[#ccc] flex flex-col p-3 gap-4">
           <div className="bg-white border rounded shadow-sm p-3">
              <h4 className="text-[10px] font-bold border-b pb-1 mb-2">Task Specific</h4>
              <div className="flex flex-col gap-2">
                 <div className="flex justify-between text-[10px]"><span>Select Protocol</span> <ChevronDown size={12}/></div>
                 <button className="w-full py-2 bg-[#007ad9] text-white text-[11px] font-bold rounded">Confirm</button>
              </div>
           </div>
           
           <div className="bg-white border rounded shadow-sm p-3 flex-1">
              <h4 className="text-[10px] font-bold border-b pb-1 mb-2">Pend panels</h4>
              <button className="w-full py-4 border-2 border-dashed border-gray-300 text-gray-400 text-[10px] rounded uppercase font-bold">Acquire</button>
           </div>
        </div>
      </div>
    </div>
  );
};
