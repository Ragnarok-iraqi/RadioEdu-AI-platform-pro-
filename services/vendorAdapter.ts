
/**
 * Unified Bridge Adapter: Translates Vendor-Specific parameters to Unified Physics Values
 * Based on Research & Algorithms Document (v0.9)
 */

export enum VendorType {
  GE = 'GE',
  SIEMENS = 'SIEMENS',
  PHILIPS = 'PHILIPS'
}

export interface UnifiedParams {
  mAs: number;
  kVp: number;
  photonFlux: number; // Normalized value for shader noise
  doseIndex: number; // Calculated relative dose (ALARA monitoring)
}

export class VendorAdapter {
  // Constants from Research PDF
  private static readonly STANDARD_PATIENT_DIAMETER = 32; // cm
  private static readonly PHILIPS_STEP_RATIO = 1.12;

  /**
   * GE Logic: Noise Index (NI) to Unified mAs
   * Formula: I_tube = refI * (refNI / targetNI)^2
   */
  static fromGE(noiseIndex: number, kVp: number, patientDiameter: number): UnifiedParams {
    const refNI = 11.5; // Standard reference
    const refI = 100; // Base reference mAs
    
    // Inverse Square Law for Noise Index
    const calculatedmAs = refI * Math.pow(refNI / noiseIndex, 2) * (patientDiameter / this.STANDARD_PATIENT_DIAMETER);
    
    return {
      mAs: calculatedmAs,
      kVp: kVp,
      photonFlux: 1 / Math.pow(noiseIndex / 10, 2),
      doseIndex: calculatedmAs * (kVp / 100)
    };
  }

  /**
   * Siemens Logic: Quality Reference mAs (QRM) with Modulation Curve
   * Formula: effmAs = QRM * (patientD / standardD)^x
   */
  static fromSiemens(qrm: number, kVp: number, patientDiameter: number, strength: 'weak' | 'avg' | 'strong'): UnifiedParams {
    // x factor (Modulation Strength) as per PDF page 5
    const x = strength === 'weak' ? 0.5 : strength === 'strong' ? 0.8 : 0.65;
    
    const effmAs = qrm * Math.pow(patientDiameter / this.STANDARD_PATIENT_DIAMETER, x);
    
    return {
      mAs: effmAs,
      kVp: kVp,
      photonFlux: effmAs / 100, // Normalized
      doseIndex: effmAs * Math.pow(kVp / 120, 2)
    };
  }

  /**
   * Philips Logic: DoseRight Index (DRI)
   * Formula: targetmAs = baseline_mAs * (1.12)^(DRI - baselineDRI)
   */
  static fromPhilips(dri: number, kVp: number, patientDiameter: number): UnifiedParams {
    const baselineDRI = 20;
    const baselineMAs = 50;
    
    const targetMAs = baselineMAs * Math.pow(this.PHILIPS_STEP_RATIO, dri - baselineDRI);
    
    return {
      mAs: targetMAs,
      kVp: kVp,
      photonFlux: targetMAs / 150,
      doseIndex: targetMAs * (kVp / 120)
    };
  }
}
