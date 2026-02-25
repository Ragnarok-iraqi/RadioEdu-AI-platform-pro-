
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Scan, Maximize2, Shield, Info } from 'lucide-react';

interface XRayViewportProps {
  imageSource: string;
  photonFlux: number;
  label?: string;
}

// Fix: Casting motion components to any to bypass environment-specific TypeScript errors
const MotionImg = motion.img as any;
const MotionDiv = motion.div as any;

export const XRayViewport: React.FC<XRayViewportProps> = ({ 
  imageSource, 
  photonFlux, 
  label = "Live Receptor View" 
}) => {
  const noiseParams = useMemo(() => {
    const fluxFactor = Math.max(0.01, photonFlux);
    const noiseLevel = 1 / Math.sqrt(fluxFactor);
    const frequency = 0.5 + (fluxFactor * 0.4);
    const alpha = Math.min(0.8, (noiseLevel * 0.15));
    return { frequency, alpha, noiseLevel };
  }, [photonFlux]);

  const matrixValues = `1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 ${noiseParams.alpha} 0`;

  return (
    <div className="relative w-full h-full bg-black rounded-[32px] overflow-hidden border border-white/10 shadow-2xl group">
      <svg className="hidden">
        <defs>
          <filter id="radiology-noise-filter-legacy" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={noiseParams.frequency.toString()}
              numOctaves="3"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix 
              type="matrix" 
              values={matrixValues}
              result="grayNoise"
            />
            <feBlend in="SourceGraphic" in2="grayNoise" mode="overlay" />
          </filter>
        </defs>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center bg-[#050505]">
        <MotionImg
          key={imageSource}
          src={imageSource}
          alt="Radiographic View"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full h-full object-contain grayscale brightness-110 contrast-125 transition-all"
          style={{ filter: 'url(#radiology-noise-filter-legacy)' }}
        />
      </div>
      <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-2">
          <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 flex items-center gap-3">
            <Scan size={16} className="text-[#00D9FF] animate-pulse" />
            <span className="text-[10px] text-white font-bold uppercase tracking-widest">{label}</span>
          </div>
          <div className="bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-2">
            <Shield size={12} className={photonFlux < 0.2 ? 'text-red-400' : 'text-[#48BB78]'} />
            <span className="text-[9px] font-mono text-gray-300">
              NOISE_LVL: {noiseParams.noiseLevel.toFixed(2)}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-2 bg-black/60 backdrop-blur-md rounded-lg border border-white/10 text-gray-400 pointer-events-auto hover:text-white transition-colors">
            <Maximize2 size={16} />
          </button>
        </div>
      </div>
      <div className="absolute bottom-6 left-6 pointer-events-none">
        <div className="bg-black/60 backdrop-blur-xl p-3 px-4 rounded-2xl border border-white/10 flex flex-col gap-2">
          <div className="flex justify-between items-center gap-6">
            <span className="text-[8px] font-bold text-gray-500 uppercase">Signal Clarity (SNR)</span>
            <span className="text-[10px] font-mono font-bold text-[#00D9FF]">
              {Math.round(photonFlux * 100)}%
            </span>
          </div>
          <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
            <MotionDiv 
              initial={{ width: 0 }}
              animate={{ width: (photonFlux * 100).toString() + "%" }}
              className={`h-full rounded-full ${photonFlux < 0.3 ? 'bg-red-400' : 'bg-[#00D9FF]'}`}
            />
          </div>
        </div>
      </div>
      {photonFlux > 0.8 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
           <div className="bg-red-500/20 backdrop-blur-md border border-red-500/50 p-4 rounded-2xl animate-pulse">
              <div className="flex items-center gap-3 text-red-400">
                <Info size={20} />
                <span className="text-xs font-bold font-tajawal">جرعة زائدة! (Over-exposure)</span>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
