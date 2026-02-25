
import React from 'react';
import { SimulationProvider, useSimulation } from './context/SimulationContext';
import { Vendor } from './core';
import { GEControlPanel } from './components/skins/GEControlPanel';
import { SiemensRibbon } from './components/skins/SiemensRibbon';
import { PhilipsWorkflow } from './components/skins/PhilipsWorkflow';
import { PatientSelectionModal } from '../../components/clinical/PatientSelectionModal';
import { Zap, Activity, Info, BarChart3 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const SimulatorLayout: React.FC = () => {
  const { vendor, setVendor, results, activePatient, endSession } = useSimulation();
  const { t } = useLanguage();

  return (
    <div className="h-screen flex flex-col bg-[#050a14] overflow-hidden relative">
      {/* Simulation Entry Gateway */}
      {!activePatient && <PatientSelectionModal />}

      {/* Global Physics Header */}
      <div className="bg-[#1A2642] border-b border-white/10 px-6 py-2.5 flex items-center justify-between z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Interface Skin:</span>
            <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
              {(Object.values(Vendor) as Vendor[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setVendor(v)}
                  className={`px-5 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-300 ${
                    vendor === v 
                      ? 'bg-[#00D9FF] text-[#0A1628] shadow-[0_0_15px_rgba(0,217,255,0.3)]' 
                      : 'text-gray-500 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-6 w-px bg-white/10" />

          {/* Advanced Physics Metrics */}
          <div className="flex items-center gap-6 text-[9px] font-mono">
            <div className="flex items-center gap-2 text-[#48BB78] bg-black/20 px-3 py-1.5 rounded-lg">
              <Zap size={12} fill="currentColor" />
              <span>{t('flux_label')}: {results.photonFlux.toFixed(4)}</span>
            </div>
            <div className="flex items-center gap-2 text-[#00D9FF] bg-black/20 px-3 py-1.5 rounded-lg">
              <Activity size={12} />
              <span>{t('mean_energy')}: {results.meanEnergy.toFixed(1)} keV</span>
            </div>
            <div className="flex items-center gap-2 text-[#FFB81C] bg-black/20 px-3 py-1.5 rounded-lg">
              <BarChart3 size={12} />
              <span>{t('hvl_label')}: {results.hvl.toFixed(2)} mm Al</span>
            </div>
            {results.beamHardeningFactor > 0.1 && (
              <div className="flex items-center gap-2 text-red-400 animate-pulse bg-red-400/10 px-3 py-1.5 rounded-lg border border-red-400/20">
                <Info size={12} />
                <span>{t('hardening_alert')}</span>
              </div>
            )}
          </div>
        </div>

        {activePatient && (
          <div className="flex items-center gap-6 animate-in fade-in slide-in-from-right-4">
            <div className="flex flex-col items-end">
              <span className="text-[9px] font-bold text-[#00D9FF] uppercase tracking-[0.2em] leading-none mb-1">Active Study</span>
              <span className="text-xs font-bold text-white">{activePatient.name} <span className="text-gray-500 font-normal ml-2">({activePatient.habitus})</span></span>
            </div>
            <button 
              onClick={endSession}
              className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px] font-bold rounded-xl border border-red-500/20 transition-all uppercase tracking-widest group flex items-center gap-2"
            >
              Terminate
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 group-hover:animate-ping" />
            </button>
          </div>
        )}
      </div>

      {/* Dynamic Vendor Interface Render */}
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
