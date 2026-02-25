
import { Vendor } from './types';

export interface IRUniforms {
  strength: number;      // قوة المزج بين الصورة الأصلية والمفلترة
  spatialSigma: number;  // مدى التنعيم المكاني (النعومة)
  rangeSigma: number;    // عتبة الحفاظ على الحواف (الملمس البلاستيكي)
}

export class IRMapper {
  /**
   * تحويل إعدادات المستخدم لكل جهاز إلى قيم يفهمها الـ GPU
   */
  static getUniforms(vendor: Vendor, level: number): IRUniforms {
    switch (vendor) {
      case Vendor.GE:
        // ASIR-V: يميل للمظهر الشمعي (Waxy)
        // Strength: 0 - 100%
        return {
          strength: 0.3 + (level / 100) * 0.55,
          spatialSigma: 2.0 + (level / 100) * 3.5,
          rangeSigma: 0.05 + (level / 100) * 0.15 // انخفاض القيمة يعني تنعيماً أكثر للحواف
        };

      case Vendor.SIEMENS:
        // ADMIRE: متوازن جداً
        // Strength: 1 - 5 Levels
        return {
          strength: 0.25 + (level / 5) * 0.45,
          spatialSigma: 1.5 + (level / 5) * 2.5,
          rangeSigma: 0.08 + (level / 5) * 0.12
        };

      case Vendor.PHILIPS:
        // iDose4: يحافظ على ملمس الحبيبات (Grain)
        // Strength: 1 - 7 Levels
        return {
          strength: 0.2 + (level / 7) * 0.4,
          spatialSigma: 1.0 + (level / 7) * 2.0,
          rangeSigma: 0.12 + (level / 7) * 0.15
        };

      default:
        return { strength: 0, spatialSigma: 1, rangeSigma: 0.1 };
    }
  }
}
