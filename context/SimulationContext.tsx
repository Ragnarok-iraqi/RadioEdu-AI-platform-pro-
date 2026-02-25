
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Vendor, ProtocolInput, SimulationResult, calculateUniversalFlux } from '../PhysicsEngine';

interface SimulationContextType {
  vendor: Vendor;
  setVendor: (v: Vendor) => void;
  protocolValue: number;
  setProtocolValue: (v: number) => void;
  kvp: number;
  setKvp: (v: number) => void;
  patientDiameter: number;
  setPatientDiameter: (v: number) => void;
  results: SimulationResult;
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined);

export const SimulationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [vendor, setVendor] = useState<Vendor>(Vendor.SIEMENS);
  const [protocolValue, setProtocolValue] = useState(100);
  const [kvp, setKvp] = useState(120);
  const [patientDiameter, setPatientDiameter] = useState(32);
  const [results, setResults] = useState<SimulationResult>({
    effectiveMAs: 100,
    photonFlux: 1.0,
    noiseFactor: 0.1,
    estimatedDose: 1.0
  });

  // إعادة ضبط القيم الافتراضية عند تغيير البائع (بناءً على جدول الصفحة 8)
  useEffect(() => {
    if (vendor === Vendor.GE) setProtocolValue(11.5); // Default NI
    if (vendor === Vendor.SIEMENS) setProtocolValue(200); // Default QRM
    if (vendor === Vendor.PHILIPS) setProtocolValue(20); // Default DRI
  }, [vendor]);

  // تحديث محرك الفيزياء عند أي تغيير
  useEffect(() => {
    const input: ProtocolInput = {
      vendor,
      value: protocolValue,
      kvp,
      patientDiameterCm: patientDiameter
    };
    setResults(calculateUniversalFlux(input));
  }, [vendor, protocolValue, kvp, patientDiameter]);

  return (
    <SimulationContext.Provider value={{
      vendor, setVendor,
      protocolValue, setProtocolValue,
      kvp, setKvp,
      patientDiameter, setPatientDiameter,
      results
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
