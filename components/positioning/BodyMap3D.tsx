
import React, { useState, Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text } from '@react-three/drei';
import * as THREE from 'three';

// Defining components as variables to fix JSX.IntrinsicElements type errors in this environment
const ThreeAmbientLight = 'ambientLight' as any;
const ThreePointLight = 'pointLight' as any;
const ThreeMesh = 'mesh' as any;
const ThreeCapsuleGeometry = 'capsuleGeometry' as any;
const ThreeMeshStandardMaterial = 'meshStandardMaterial' as any;
const ThreeGroup = 'group' as any;
const ThreeSphereGeometry = 'sphereGeometry' as any;

interface BodyRegion {
  id: string;
  name: string;
  nameAr: string;
  position: [number, number, number];
  color: string;
}

const BODY_REGIONS: BodyRegion[] = [
  { id: 'skull', name: 'Skull', nameAr: 'الجمجمة', position: [0, 1.6, 0], color: '#FF6B6B' },
  { id: 'chest', name: 'Chest', nameAr: 'الصدر', position: [0, 1.0, 0], color: '#4ECDC4' },
  { id: 'spine', name: 'Spine', nameAr: 'العمود الفقري', position: [0, 0.8, -0.1], color: '#45B7D1' },
  { id: 'abdomen', name: 'Abdomen', nameAr: 'البطن', position: [0, 0.4, 0], color: '#FFA07A' },
  { id: 'pelvis', name: 'Pelvis', nameAr: 'الحوض', position: [0, 0, 0], color: '#98D8C8' },
  { id: 'upper-limbs', name: 'Upper Limbs', nameAr: 'الأطراف العلوية', position: [0.6, 0.9, 0], color: '#F7B731' },
  { id: 'lower-limbs', name: 'Lower Limbs', nameAr: 'الأطراف السفلية', position: [0.3, -0.8, 0], color: '#5F27CD' }
];

interface SceneContentProps {
  onRegionClick: (id: string) => void;
  selectedRegion?: string;
  hoveredRegion: string | null;
  setHoveredRegion: (id: string | null) => void;
}

/**
 * SceneContent handles all 3D components. 
 * This MUST be rendered inside a <Canvas> component.
 */
const SceneContent = ({ 
  onRegionClick, 
  selectedRegion, 
  hoveredRegion, 
  setHoveredRegion 
}: SceneContentProps) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 1, 3.5]} />
      <OrbitControls 
        enableZoom={true} 
        enablePan={false} 
        minDistance={2} 
        maxDistance={6}
        maxPolarAngle={Math.PI / 2}
      />
      
      {/* Fix: Using ThreeAmbientLight component variable */}
      <ThreeAmbientLight intensity={0.7} />
      {/* Fix: Using ThreePointLight component variable */}
      <ThreePointLight position={[10, 10, 10]} intensity={1.5} />
      <ThreePointLight position={[-10, 5, -5]} intensity={0.5} color="#00D9FF" />
      
      {/* Human Body Placeholder */}
      {/* Fix: Using ThreeMesh component variable */}
      <ThreeMesh position={[0, 0.5, 0]}>
        {/* Fix: Using ThreeCapsuleGeometry component variable */}
        <ThreeCapsuleGeometry args={[0.3, 1.5, 4, 16]} />
        {/* Fix: Using ThreeMeshStandardMaterial component variable */}
        <ThreeMeshStandardMaterial 
          color="#1A2642" 
          opacity={0.1} 
          transparent 
          wireframe 
        />
      </ThreeMesh>
      
      {/* Interactive Region Nodes */}
      {BODY_REGIONS.map((region) => (
        /* Fix: Using ThreeGroup component variable */
        <ThreeGroup key={region.id} position={region.position}>
          {/* Fix: Using ThreeMesh component variable */}
          <ThreeMesh 
            onClick={(e: any) => {
              e.stopPropagation();
              onRegionClick(region.id);
            }}
            onPointerOver={(e: any) => {
              e.stopPropagation();
              setHoveredRegion(region.id);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={(e: any) => {
              e.stopPropagation();
              setHoveredRegion(null);
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Fix: Using ThreeSphereGeometry component variable */}
            <ThreeSphereGeometry args={[0.12, 16, 16]} />
            {/* Fix: Using ThreeMeshStandardMaterial component variable */}
            <ThreeMeshStandardMaterial 
              color={
                selectedRegion === region.id 
                  ? '#00D9FF' 
                  : hoveredRegion === region.id 
                    ? region.color 
                    : '#30363D'
              }
              emissive={
                hoveredRegion === region.id || selectedRegion === region.id 
                  ? region.color 
                  : '#000000'
              }
              emissiveIntensity={0.8}
              transparent
              opacity={0.9}
            />
          </ThreeMesh>
          
          {(hoveredRegion === region.id || selectedRegion === region.id) && (
            <Suspense fallback={null}>
              <Text
                position={[0, 0.35, 0]}
                fontSize={0.16}
                color="white"
                anchorX="center"
                anchorY="middle"
                font="https://fonts.gstatic.com/s/tajawal/v9/I06N6Y9uVpG8yT90_E0.woff2"
              >
                {region.nameAr}
              </Text>
            </Suspense>
          )}
        </ThreeGroup>
      ))}
    </>
  );
};

interface BodyMap3DProps {
  onRegionClick: (regionId: string) => void;
  selectedRegion?: string;
}

export function BodyMap3D({ onRegionClick, selectedRegion }: BodyMap3DProps) {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  // Use useMemo for the Canvas to prevent unnecessary remounts if parent re-renders
  return (
    <div className="relative w-full h-[600px] rounded-[24px] overflow-hidden border border-white/5 shadow-[inset_0_0_80px_rgba(0,0,0,0.6)]" style={{ background: 'radial-gradient(circle at center, #1A2642 0%, #0A1628 100%)' }}>
      <Canvas 
        shadows 
        gl={{ antialias: true, alpha: true }} 
        camera={{ position: [0, 1, 3.5], fov: 50 }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <SceneContent 
            onRegionClick={onRegionClick} 
            selectedRegion={selectedRegion}
            hoveredRegion={hoveredRegion}
            setHoveredRegion={setHoveredRegion}
          />
        </Suspense>
      </Canvas>
      
      {/* Instructions Overlay */}
      <div className="absolute bottom-6 left-6 right-6 bg-[#0d1117cc] backdrop-blur-xl p-4 md:px-6 rounded-2xl border border-white/10 text-center pointer-events-none select-none">
        <h3 className="font-tajawal text-base font-bold text-[#00D9FF] mb-1">دليل التموضع التفاعلي</h3>
        <p className="text-xs text-[#8B949E] m-0">اضغط على منطقة الجسم لاستكشاف الوضعيات المتاحة. يمكنك تدوير النموذج بالسحب.</p>
      </div>
    </div>
  );
}
