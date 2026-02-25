
import { Vendor, ProtocolInput, SimulationResult } from './types';

const REF_NI = 11.5;
const REF_MAS = 100;
const REF_DRI = 20;
const STANDARD_PHANTOM = 32;
const SIEMENS_X_FACTOR = 0.65;

export const calculateUniversalFlux = (input: ProtocolInput): SimulationResult => {
  const { vendor, value, kvp, patientDiameterCm } = input;
  let targetMAs = REF_MAS;

  // الحسابات الفيزيائية بناءً على بروتوكولات الشركات المصنعة
  switch (vendor) {
    case Vendor.GE:
      // GE: mAs يتناسب عكسياً مع مربع مؤشر الضوضاء
      targetMAs = REF_MAS * Math.pow(REF_NI / Math.max(value, 0.1), 2);
      break;
    case Vendor.SIEMENS:
      // Siemens: تعويض التوهين بناءً على حجم المريض
      targetMAs = value * Math.pow(patientDiameterCm / STANDARD_PHANTOM, SIEMENS_X_FACTOR);
      break;
    case Vendor.PHILIPS:
      // Philips: تغيير أسي لكل خطوة DRI
      targetMAs = REF_MAS * Math.pow(1.12, value - REF_DRI);
      break;
  }

  const kvpCorrection = Math.pow(kvp / 120, 2);
  const finalMAs = targetMAs * kvpCorrection;

  // حساب جودة الصورة والجرعة
  const flux = finalMAs / 500;
  const noise = 1.0 / Math.sqrt(finalMAs + 0.1);

  return {
    effectiveMAs: finalMAs,
    photonFlux: Math.min(flux, 1.0),
    noiseFactor: noise,
    estimatedDose: finalMAs * Math.pow(kvp / 100, 2)
  };
};
