
import { ScatterEngine } from './ScatterEngine';

export interface EnergySpectrum {
  energyBins: number[];
  intensity: number[];
}

export interface PolyenergeticOutput {
  totalFlux: number;
  meanEnergy: number;
  beamHardeningFactor: number;
  hvl: number;
  scatterFraction: number; // الجديد: معامل التشتت (الضباب)
  cuppingFactor: number;   // الجديد: معامل التصلب (Cupping)
}

export class SpectralEngine {
  private static readonly ATTENUATION_DATA: Record<string, [number, number][]> = {
    'Al': [
      [10, 26.23], [20, 3.39], [30, 1.12], [40, 0.56], [50, 0.36], 
      [60, 0.27], [80, 0.20], [100, 0.17], [120, 0.15], [150, 0.13]
    ],
    'H2O': [
      [10, 5.329], [20, 0.799], [30, 0.361], [40, 0.262], [50, 0.221],
      [60, 0.199], [80, 0.181], [100, 0.167], [120, 0.155], [150, 0.142]
    ]
  };

  static getMassAttenuation(energy: number, material: 'Al' | 'H2O'): number {
    const table = this.ATTENUATION_DATA[material];
    if (energy <= table[0][0]) return table[0][1];
    if (energy >= table[table.length - 1][0]) return table[table.length - 1][1];

    for (let i = 0; i < table.length - 1; i++) {
      if (energy >= table[i][0] && energy <= table[i + 1][0]) {
        const t = (energy - table[i][0]) / (table[i + 1][0] - table[i][0]);
        return table[i][1] + t * (table[i + 1][1] - table[i][1]);
      }
    }
    return table[table.length - 1][1];
  }

  static generateSpectrum(kVp: number, anode: 'W' | 'Mo' = 'W'): EnergySpectrum {
    const energyBins: number[] = [];
    const intensity: number[] = [];
    const Z = anode === 'W' ? 74 : 42;
    const step = Math.max(1, kVp / 50);

    for (let E = 1; E <= kVp; E += step) {
      energyBins.push(E);
      let I = Z * (kVp - E);
      if (anode === 'W' && kVp > 69.5) {
        if (Math.abs(E - 59.3) < 2) I += I * 0.4;
        if (Math.abs(E - 67.2) < 2) I += I * 0.15;
      }
      const muAl = this.getMassAttenuation(E, 'Al');
      const inherentFiltration = Math.exp(-muAl * 2.7 * 0.25);
      intensity.push(Math.max(0, I * inherentFiltration));
    }
    return { energyBins, intensity };
  }

  static calculateAttenuation(spectrum: EnergySpectrum, thicknessCm: number): PolyenergeticOutput {
    let totalFluxIn = 0;
    let totalFluxOut = 0;
    let weightedEnergyOut = 0;

    for (let i = 0; i < spectrum.energyBins.length; i++) {
      const E = spectrum.energyBins[i];
      const I0 = spectrum.intensity[i];
      totalFluxIn += I0;
      const muWater = this.getMassAttenuation(E, 'H2O');
      const Iout = I0 * Math.exp(-muWater * 1.0 * thicknessCm);
      totalFluxOut += Iout;
      weightedEnergyOut += E * Iout;
    }

    const meanEnergyIn = spectrum.energyBins.reduce((acc, E, i) => acc + (E * spectrum.intensity[i]), 0) / (totalFluxIn || 1);
    const meanEnergyOut = totalFluxOut > 0 ? weightedEnergyOut / totalFluxOut : meanEnergyIn;
    const hardeningFactor = (meanEnergyOut - meanEnergyIn) / (meanEnergyIn || 1);

    // حساب معاملات التشتت والتصلب (Artifacts)
    const artifacts = ScatterEngine.calculateArtifacts(spectrum, thicknessCm, hardeningFactor);

    return {
      totalFlux: totalFluxOut / (totalFluxIn || 1),
      meanEnergy: meanEnergyOut,
      beamHardeningFactor: hardeningFactor,
      hvl: this.calculateHVL(spectrum),
      scatterFraction: artifacts.scatterFraction,
      cuppingFactor: artifacts.cuppingFactor
    };
  }

  private static calculateHVL(spectrum: EnergySpectrum): number {
    const totalIntensity = spectrum.intensity.reduce((a, b) => a + b, 0);
    if (totalIntensity === 0) return 0;
    for (let thickness = 0.1; thickness < 15; thickness += 0.1) {
      let currentIntensity = 0;
      for (let i = 0; i < spectrum.energyBins.length; i++) {
        const E = spectrum.energyBins[i];
        const muAl = this.getMassAttenuation(E, 'Al');
        currentIntensity += spectrum.intensity[i] * Math.exp(-muAl * 2.7 * (thickness / 10));
      }
      if (currentIntensity <= totalIntensity * 0.5) return thickness;
    }
    return 5.0;
  }
}
