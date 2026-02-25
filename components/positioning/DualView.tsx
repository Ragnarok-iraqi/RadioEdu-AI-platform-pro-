
import React, { useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Move, Layers, Info } from 'lucide-react';
import { AnatomyMarkers } from './AnatomyMarkers';

interface Marker {
  x: number;
  y: number;
  label: string;
  labelAr: string;
}

interface DualViewProps {
  setupImage: string;
  resultImage: string;
  anatomyMarkers: Marker[];
  centralRayAr: string;
}

export function DualView({
  setupImage,
  resultImage,
  anatomyMarkers,
  centralRayAr
}: DualViewProps) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showMarkers, setShowMarkers] = useState(true);

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
  const handleReset = () => setZoomLevel(1);

  return (
    <div className="flex flex-col bg-[#0D1117] border border-[#30363D] rounded-[20px] overflow-hidden h-full">
      {/* Toolbar */}
      <div className="h-14 bg-[#161B22] border-b border-[#30363D] flex items-center justify-between px-5">
        <div className="flex items-center gap-2 bg-[#0D1117] p-1 rounded-[10px]">
          <button onClick={handleZoomOut} className="p-1.5 rounded-md text-[#8B949E] hover:bg-[#30363D] hover:text-white transition-all" title="Zoom Out"><ZoomOut size={18} /></button>
          <span className="text-[11px] font-bold min-w-[40px] text-center text-[#8B949E]">{Math.round(zoomLevel * 100)}%</span>
          <button onClick={handleZoomIn} className="p-1.5 rounded-md text-[#8B949E] hover:bg-[#30363D] hover:text-white transition-all" title="Zoom In"><ZoomIn size={18} /></button>
          <button onClick={handleReset} className="p-1.5 rounded-md text-[#8B949E] hover:bg-[#30363D] hover:text-white transition-all" title="Reset"><Maximize2 size={18} /></button>
        </div>
        
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showMarkers}
              onChange={(e) => setShowMarkers(e.target.checked)}
              className="w-4 h-4 accent-[#00D9FF] bg-[#0D1117] border-[#30363D]"
            />
            <span className="text-xs font-tajawal text-[#8B949E]">عرض العلامات التشريحية</span>
          </label>
        </div>
      </div>
      
      {/* Grid */}
      <div className="flex-1 grid grid-cols-2 gap-px bg-[#30363D]">
        {/* Left: Setup */}
        <div className="bg-[#0D1117] flex flex-col">
          <div className="p-3 px-5 border-b border-white/5">
            <div className="flex items-center gap-2 text-[#00D9FF]">
              <Layers size={14} />
              <h3 className="font-tajawal font-bold text-sm">وضعية المريض</h3>
            </div>
            <span className="text-[10px] text-[#8B949E] font-medium block">Positioning Setup</span>
          </div>
          <div className="flex-1 relative overflow-hidden bg-black cursor-crosshair">
            <img
              src={setupImage}
              alt="Setup"
              style={{ transform: `scale(${zoomLevel})` }}
              className="w-full h-full object-contain transition-transform duration-100 ease-out"
            />
            {showMarkers && <AnatomyMarkers markers={anatomyMarkers} type="setup" />}
            
            <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
              <div className="bg-[#161B22dd] backdrop-blur-md p-3 rounded-xl border border-white/10 max-w-[240px]">
                <div className="flex items-center gap-1.5 mb-1">
                  <Info size={12} className="text-[#00D9FF]" />
                  <span className="text-[10px] font-bold text-[#8B949E] uppercase tracking-tight">Central Ray</span>
                </div>
                <p className="text-xs font-tajawal">{centralRayAr}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Result */}
        <div className="bg-[#0D1117] flex flex-col">
          <div className="p-3 px-5 border-b border-white/5">
            <div className="flex items-center gap-2 text-[#48BB78]">
              <Layers size={14} />
              <h3 className="font-tajawal font-bold text-sm">النتيجة المتوقعة</h3>
            </div>
            <span className="text-[10px] text-[#8B949E] font-medium block">Expected Radiograph</span>
          </div>
          <div className="flex-1 relative overflow-hidden bg-black cursor-crosshair">
            <img
              src={resultImage}
              alt="Result"
              style={{ transform: `scale(${zoomLevel})` }}
              className="w-full h-full object-contain transition-transform duration-100 ease-out"
            />
            {showMarkers && <AnatomyMarkers markers={anatomyMarkers} type="result" />}
          </div>
        </div>
      </div>
    </div>
  );
}
