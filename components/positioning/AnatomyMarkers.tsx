
import React from 'react';

interface Marker {
  x: number;
  y: number;
  label: string;
  labelAr: string;
}

interface AnatomyMarkersProps {
  markers: Marker[];
  type: 'setup' | 'result';
}

export const AnatomyMarkers: React.FC<AnatomyMarkersProps> = ({ markers, type }) => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {markers.map((marker, idx) => (
        <div 
          key={idx}
          className="absolute group pointer-events-auto"
          style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
        >
          <div className={`w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white flex items-center justify-center shadow-lg transition-transform hover:scale-150 cursor-help ${type === 'setup' ? 'bg-[#00D9FF]' : 'bg-[#48BB78]'}`}>
            <div className="w-1 h-1 bg-white rounded-full"></div>
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 bg-black/90 text-[10px] text-white rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 border border-white/20 backdrop-blur-sm">
            {marker.labelAr}
          </div>
        </div>
      ))}
    </div>
  );
};
