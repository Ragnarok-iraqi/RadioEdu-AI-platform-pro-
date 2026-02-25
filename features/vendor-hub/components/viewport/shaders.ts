
export const QUANTUM_NOISE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const QUANTUM_NOISE_FRAGMENT = `
  precision highp float;

  uniform sampler2D u_baseImage;
  uniform float u_photonFlux;
  uniform float u_noiseStrength;
  uniform float u_scatterFraction; 
  uniform float u_cuppingFactor;    
  
  // Iterative Reconstruction Uniforms
  uniform float u_irStrength;      // 0.0 to 1.0 (Mix)
  uniform float u_irSpatialSigma;  // Blur Radius
  uniform float u_irRangeSigma;    // Edge Threshold
  
  uniform vec2 u_resolution;
  uniform float u_time;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float getPoissonNoise(vec2 uv, float lambda) {
    float u1 = hash(uv + u_time);
    float u2 = hash(uv + u_time + 1.0);
    float z0 = sqrt(-2.0 * log(u1 + 0.00001)) * cos(6.28318 * u2);
    return z0 * sqrt(lambda);
  }

  // دالة تحسب شدة البكسل مع الضجيج والعوامل الفيزيائية (الخام)
  float getRawPixel(vec2 uv) {
    vec4 baseColor = texture2D(u_baseImage, uv);
    float gray = (baseColor.r + baseColor.g + baseColor.b) / 3.0;

    // Scatter & Cupping
    float fogValue = 0.5; 
    gray = mix(gray, fogValue, u_scatterFraction * 0.5);
    float dist = distance(uv, vec2(0.5));
    float cupping = smoothstep(0.0, 0.8, dist) * u_cuppingFactor;
    gray = clamp(gray + cupping * 0.15, 0.0, 1.0);

    // Quantum Noise
    float expectedPhotons = u_photonFlux * 15000.0;
    float noise = getPoissonNoise(uv * u_resolution, expectedPhotons) / expectedPhotons;
    return clamp(gray + noise * u_noiseStrength, 0.0, 1.0);
  }

  void main() {
    float rawGray = getRawPixel(vUv);
    
    // إذا كان الـ IR مفعلاً، نطبق Bilateral Filter
    if (u_irStrength > 0.01) {
      float sumWeights = 0.0;
      float sumValues = 0.0;
      
      // نواة 5x5 للحصول على أداء وتنعيم جيد
      for (int i = -2; i <= 2; i++) {
        for (int j = -2; j <= 2; j++) {
          vec2 offset = vec2(float(i), float(j)) / u_resolution;
          float neighborGray = getRawPixel(vUv + offset);
          
          // وزن مكاني (Spatial Weight)
          float spatialDist = length(vec2(float(i), float(j)));
          float spatialWeight = exp(-(spatialDist * spatialDist) / (2.0 * u_irSpatialSigma * u_irSpatialSigma));
          
          // وزن النطاق (Range Weight / Edge Preservation)
          float rangeDist = abs(neighborGray - rawGray);
          float rangeWeight = exp(-(rangeDist * rangeDist) / (2.0 * u_irRangeSigma * u_irRangeSigma));
          
          float weight = spatialWeight * rangeWeight;
          sumWeights += weight;
          sumValues += neighborGray * weight;
        }
      }
      
      float filteredGray = sumValues / sumWeights;
      // مزج النتيجة الأصلية مع المفلترة بناءً على قوة الـ IR
      float finalGray = mix(rawGray, filteredGray, u_irStrength);
      gl_FragColor = vec4(vec3(finalGray), 1.0);
    } else {
      gl_FragColor = vec4(vec3(rawGray), 1.0);
    }
  }
`;
