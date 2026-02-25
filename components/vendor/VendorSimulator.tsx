
import React from 'react';
import { SimulationProvider, useSimulation } from '../../context/SimulationContext';
import { Vendor } from '../../PhysicsEngine';
import { GEControlPanel } from './skins/GEControlPanel';
import { SiemensRibbon } from './skins/SiemensRibbon';
import { PhilipsWorkflow } from './skins/PhilipsWorkflow';
import { XRayViewport } from './XRayViewport';

const SimulatorLayout: React.FC = () => {
  const { vendor, setVendor, results } = useSimulation();

  return (
    <div className="h-screen flex flex-col bg-[#050a14] overflow-hidden">
      {/* اختيار البائع السريع (لأغراض التدريب) */}
      <div className="bg-[#1A2642] border-b border-white/10 px-6 py-2 flex items-center justify-between z-50">
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select System Skin:</span>
          <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
            {Object.values(Vendor).map(v => (
              <button
                key={v}
                onClick={() => setVendor(v)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                  vendor === v ? 'bg-[#00D9FF] text-[#0A1628]' : 'text-gray-500 hover:text-white'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono text-[#48BB78]">
          <span>PHYSICS_CORE: ACTIVE</span>
          <span className="text-white/20">|</span>
          <span>FLUX: {results.photonFlux.toFixed(3)}</span>
        </div>
      </div>

      {/* عرض الواجهة المختارة */}
      <div className="flex-1 relative overflow-hidden">
        {vendor === Vendor.GE && <GEControlPanel />}
        {vendor === Vendor.SIEMENS && <SiemensRibbon />}
        {vendor === Vendor.PHILIPS && <PhilipsWorkflow />}
      </div>
    </div>
  );
};

export const VendorSimulator: React.FC = () => (
  <SimulationProvider>
    <SimulatorLayout />
  </SimulationProvider>
);
