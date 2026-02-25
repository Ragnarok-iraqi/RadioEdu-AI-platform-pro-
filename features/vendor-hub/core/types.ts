
export enum Vendor {
  GE = 'GE',
  SIEMENS = 'SIEMENS',
  PHILIPS = 'PHILIPS'
}

export interface ProtocolInput {
  vendor: Vendor;
  value: number;
  kvp: number;
  patientDiameterCm: number;
}

export interface SimulationResult {
  effectiveMAs: number;
  photonFlux: number;
  noiseFactor: number;
  estimatedDose: number;
}

export interface IsocenterPenalty {
  dosePenaltyPct: number;
  noiseCorrection: number;
  warning: string;
  isCritical: boolean;
}
