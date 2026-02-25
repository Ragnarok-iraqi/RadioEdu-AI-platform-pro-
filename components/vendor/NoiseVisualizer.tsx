
import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Defining components as variables to fix JSX.IntrinsicElements type errors
const ThreeMesh = 'mesh' as any;
const ThreePlaneGeometry = 'planeGeometry' as any;
const ThreePrimitive = 'primitive' as any;

const NoiseShader = {
  uniforms: {
    u_image: { value: null },
    u_mAs: { value: 1.0 },
    u_attenuation: { value: 0.5 },
    u_noise_metric: { value: 1.0 },
    u_time: { value: 0.0 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D u_image;
    uniform float u_mAs;
    uniform float u_attenuation;
    uniform float u_noise_metric;
    uniform float u_time;
    varying vec2 vUv;

    // Gaussian Noise Generator
    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec4 texColor = texture2D(u_image, vUv);
      
      // Basic Noise Variance based on Beer-Lambert (PDF Page 10)
      float base_variance = u_attenuation / sqrt(u_mAs + 0.001);
      
      // Pseudo-Gaussian noise
      float noise = (rand(vUv + u_time) - 0.5) * base_variance * u_noise_metric;
      
      // Apply noise to grayscale image
      float gray = (texColor.r + texColor.g + texColor.b) / 3.0;
      float finalGray = clamp(gray + noise, 0.0, 1.0);
      
      gl_FragColor = vec4(vec3(finalGray), 1.0);
    }
  `
};

interface NoiseVisualizerProps {
  imagePath: string;
  mAs: number;
  noiseMetric: number;
  attenuation: number;
}

const ShaderPlane = ({ imagePath, mAs, noiseMetric, attenuation }: NoiseVisualizerProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => new THREE.TextureLoader().load(imagePath), [imagePath]);
  
  const material = useMemo(() => new THREE.ShaderMaterial({
    ...NoiseShader,
    uniforms: {
      ...NoiseShader.uniforms,
      u_image: { value: texture },
      u_mAs: { value: mAs },
      u_noise_metric: { value: noiseMetric },
      u_attenuation: { value: attenuation }
    }
  }), [texture, mAs, noiseMetric, attenuation]);

  useFrame((state) => {
    if (material) {
      material.uniforms.u_time.value = state.clock.getElapsedTime();
    }
  });

  return (
    /* Fix: Using ThreeMesh variable to avoid JSX type error */
    <ThreeMesh ref={meshRef} scale={[1, 1, 1]}>
      {/* Fix: Using ThreePlaneGeometry variable to avoid JSX type error */}
      <ThreePlaneGeometry args={[2, 2]} />
      {/* Fix: Using ThreePrimitive variable to avoid JSX type error */}
      <ThreePrimitive object={material} attach="material" />
    </ThreeMesh>
  );
};

export const NoiseVisualizer: React.FC<NoiseVisualizerProps> = (props) => {
  return (
    <div className="w-full h-full bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
      <Canvas camera={{ position: [0, 0, 1], fov: 90 }}>
        <ShaderPlane {...props} />
      </Canvas>
    </div>
  );
};
