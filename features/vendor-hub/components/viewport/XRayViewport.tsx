
import React, { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { QUANTUM_NOISE_VERTEX, QUANTUM_NOISE_FRAGMENT } from './shaders';
import { useSimulation } from '../../context/SimulationContext';
import { Scan, Maximize2, Shield, Sparkles } from 'lucide-react';

interface XRayViewportProps {
  imageSource: string;
  photonFlux: number;
  label?: string;
}

export const XRayViewport: React.FC<XRayViewportProps> = ({ 
  imageSource, 
  photonFlux, 
  label = "High-Res Receptor View" 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const frameRef = useRef<number>(0);
  const { results } = useSimulation(); 

  const noiseFactor = useMemo(() => {
    return 1.0 / Math.sqrt(Math.max(0.01, photonFlux));
  }, [photonFlux]);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const textureLoader = new THREE.TextureLoader();
    const material = new THREE.ShaderMaterial({
      uniforms: {
        u_baseImage: { value: null },
        u_photonFlux: { value: photonFlux },
        u_noiseStrength: { value: 0.8 },
        u_scatterFraction: { value: results.scatterFraction || 0 },
        u_cuppingFactor: { value: results.cuppingFactor || 0 },
        u_irStrength: { value: results.irUniforms.strength },
        u_irSpatialSigma: { value: results.irUniforms.spatialSigma },
        u_irRangeSigma: { value: results.irUniforms.rangeSigma },
        u_resolution: { value: new THREE.Vector2(width, height) },
        u_time: { value: 0 }
      },
      vertexShader: QUANTUM_NOISE_VERTEX,
      fragmentShader: QUANTUM_NOISE_FRAGMENT,
      transparent: true
    });
    materialRef.current = material;

    textureLoader.load(imageSource, (texture) => {
      texture.minFilter = THREE.LinearFilter;
      material.uniforms.u_baseImage.value = texture;
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const animate = () => {
      if (materialRef.current) {
        materialRef.current.uniforms.u_time.value += 0.05;
      }
      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      if (!container || !rendererRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      rendererRef.current.setSize(w, h);
      if (materialRef.current) {
        materialRef.current.uniforms.u_resolution.value.set(w, h);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameRef.current);
      resizeObserver.disconnect();
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [imageSource]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.u_photonFlux.value = photonFlux;
      materialRef.current.uniforms.u_noiseStrength.value = 0.5 + (noiseFactor * 0.1);
      materialRef.current.uniforms.u_scatterFraction.value = results.scatterFraction || 0;
      materialRef.current.uniforms.u_cuppingFactor.value = results.cuppingFactor || 0;
      materialRef.current.uniforms.u_irStrength.value = results.irUniforms.strength;
      materialRef.current.uniforms.u_irSpatialSigma.value = results.irUniforms.spatialSigma;
      materialRef.current.uniforms.u_irRangeSigma.value = results.irUniforms.rangeSigma;
    }
  }, [photonFlux, results.scatterFraction, results.cuppingFactor, results.irUniforms]);

  return (
    <div className="relative w-full h-full bg-black rounded-[32px] overflow-hidden border border-white/10 shadow-2xl group">
      <div ref={containerRef} className="absolute inset-0 flex items-center justify-center bg-[#050505]" />
      
      <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-2">
          <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 flex items-center gap-3">
            <Scan size={16} className="text-[#00D9FF] animate-pulse" />
            <span className="text-[10px] text-white font-bold uppercase tracking-widest">{label}</span>
          </div>
          <div className="flex gap-2">
            <div className="bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-2">
              <Shield size={12} className={photonFlux < 0.2 ? 'text-red-400' : 'text-[#48BB78]'} />
              <span className="text-[9px] font-mono text-gray-300">NOISE: {noiseFactor.toFixed(2)}</span>
            </div>
            {results.irUniforms.strength > 0.1 && (
              <div className="bg-[#00D9FF]/20 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-[#00D9FF]/30 flex items-center gap-2">
                <Sparkles size={12} className="text-[#00D9FF]" />
                <span className="text-[9px] font-bold text-[#00D9FF]">IR ACTIVE</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
