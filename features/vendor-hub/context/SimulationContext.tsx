
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Vendor, ProtocolInput, SimulationResult, calculateUniversalFlux } from '../core';
import { SpectralEngine } from '../core/SpectralEngine';
import { IRMapper, IRUniforms } from '../core/IRMapper';

export interface Patient {
  id: string;
  name: string;
  habitus: string;
  thicknessCm: number;
  attenuationCoefficient: number;
}

interface ExtendedSimulationResult extends SimulationResult {
  meanEnergy: number;
  beamHardeningFactor: number;
  hvl: number;
  scatterFraction: number;
  cuppingFactor: number;
  irUniforms: IRUniforms; // معاملات IR للـ Shader
}

interface SimulationContextType {
  vendor: Vendor;
  setVendor: (v: Vendor) => void;
  protocolValue: number;
  setProtocolValue: (v: number) => void;
  kvp: number;
  setKvp: (v: number) => void;
  patientDiameter: number;
  setPatientDiameter: (v: number) => void;
  irLevel: number; // مستوى الـ IR المختار (مثل 50% أو Level 3)
  setIrLevel: (v: number) => void;
  results: ExtendedSimulationResult;
  activePatient: Patient | null;
  startSession: (patient: Patient) => void;
  endSession: () => void;
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined);

export const SimulationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [vendor, setVendor] = useState<Vendor>(Vendor.SIEMENS);
  const [protocolValue, setProtocolValue] = useState(200);
  const [kvp, setKvp] = useState(120);
  const [patientDiameter, setPatientDiameter] = useState(24);
  const [irLevel, setIrLevel] = useState(3); // القيمة الافتراضية
  const [activePatient, setActivePatient] = useState<Patient | null>(null);
  
  const [results, setResults] = useState<ExtendedSimulationResult>({
    effectiveMAs: 100,
    photonFlux: 1.0,
    noiseFactor: 0.1,
    estimatedDose: 1.0,
    meanEnergy: 60,
    beamHardeningFactor: 0,
    hvl: 4.5,
    scatterFraction: 0,
    cuppingFactor: 0,
    irUniforms: { strength: 0, spatialSigma: 1, rangeSigma: 0.1 }
  });

  const handleVendorChange = (newVendor: Vendor) => {
    setVendor(newVendor);
    if (newVendor === Vendor.GE) { setProtocolValue(11.5); setIrLevel(40); }
    else if (newVendor === Vendor.SIEMENS) { setProtocolValue(200); setIrLevel(3); }
    else if (newVendor === Vendor.PHILIPS) { setProtocolValue(20); setIrLevel(4); }
  };

  const startSession = (patient: Patient) => {
    setActivePatient(patient);
    setPatientDiameter(patient.thicknessCm);
  };

  const endSession = () => setActivePatient(null);

  useEffect(() => {
    const basicInput: ProtocolInput = {
      vendor,
      value: protocolValue,
      kvp,
      patientDiameterCm: patientDiameter
    };
    const basicResults = calculateUniversalFlux(basicInput);

    const spectrum = SpectralEngine.generateSpectrum(kvp, 'W');
    const spectralAnalysis = SpectralEngine.calculateAttenuation(spectrum, patientDiameter);
    
    // جلب معاملات IR بناءً على البائع والمستوى
    const irUniforms = IRMapper.getUniforms(vendor, irLevel);

    setResults({
      ...basicResults,
      photonFlux: Math.min(spectralAnalysis.totalFlux * (basicResults.effectiveMAs / 100), 1.0),
      meanEnergy: spectralAnalysis.meanEnergy,
      beamHardeningFactor: spectralAnalysis.beamHardeningFactor,
      hvl: spectralAnalysis.hvl,
      scatterFraction: spectralAnalysis.scatterFraction,
      cuppingFactor: spectralAnalysis.cuppingFactor,
      irUniforms: irUniforms
    });

  }, [vendor, protocolValue, kvp, patientDiameter, irLevel]);

  return (
    <SimulationContext.Provider value={{
      vendor,
      setVendor: handleVendorChange,
      protocolValue,
      setProtocolValue,
      kvp,
      setKvp,
      patientDiameter,
      setPatientDiameter,
      irLevel,
      setIrLevel,
      results,
      activePatient,
      startSession,
      endSession
    }}>
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (!context) throw new Error("useSimulation must be used within SimulationProvider");
  return context;
};
