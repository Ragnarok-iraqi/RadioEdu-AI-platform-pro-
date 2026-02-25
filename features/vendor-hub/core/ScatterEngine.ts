
import { EnergySpectrum } from './SpectralEngine';

export interface ScatterArtifacts {
  scatterFraction: number; // نسبة الضباب (Fog) الناتجة عن التشتت
  cuppingFactor: number;   // معامل تصلب الحزمة (Cupping Artifact)
}

/**
 * محرك التشتت الإشعاعي المتقدم
 * يعتمد على فيزياء الكم لتفاعلات الفوتونات مع المادة
 */
export class ScatterEngine {
  
  /**
   * حساب المقطع العرضي للتشتت الكومبتوني (Klein-Nishina)
   */
  private static kleinNishina(energyKeV: number, angleDeg: number): number {
    const E0 = energyKeV;
    const theta = (angleDeg * Math.PI) / 180;
    
    // طاقة الفوتون المرتد بعد التصادم مع الإلكترون
    const E1 = E0 / (1 + (E0 / 511) * (1 - Math.cos(theta)));
    
    const r0 = 2.818e-13; // نصف قطر الإلكترون الكلاسيكي بالسم
    const ratio = E1 / E0;
    const term1 = Math.pow(ratio, 2);
    const term2 = ratio + 1.0 / ratio - Math.pow(Math.sin(theta), 2);
    
    return 0.5 * Math.pow(r0, 2) * term1 * term2;
  }

  /**
   * محاكاة مساهمة التشتت الإجمالية في طبقة نسيجية (Slab Model)
   */
  static calculateArtifacts(
    spectrum: EnergySpectrum, 
    thicknessCm: number,
    hardeningFactor: number
  ): ScatterArtifacts {
    let totalScatter = 0;
    let totalPrimary = 0;

    // زاوية التشتت المتوسطة المفترضة في التصوير الطبي
    const meanScatterAngle = 45; 

    for (let i = 0; i < spectrum.energyBins.length; i++) {
      const E = spectrum.energyBins[i];
      const I0 = spectrum.intensity[i];
      
      // تقدير معامل التشتت (يعتمد طردياً على طاقة الفوتون في هذا النطاق)
      const knFactor = this.kleinNishina(E, meanScatterAngle);
      const scatterProb = knFactor * 1e24 * 0.2; // Scaling factor for simplified tissue density
      
      const scattered = I0 * (1 - Math.exp(-scatterProb * thicknessCm));
      const primary = I0 * Math.exp(-scatterProb * thicknessCm);
      
      totalScatter += scattered;
      totalPrimary += primary;
    }

    // نسبة التشتت إلى الأولي (Scatter-to-Primary Ratio)
    const SPR = totalScatter / (totalPrimary + 0.001);
    
    // تدهور التباين (Contrast Degradation) ناتج عن نسبة التشتت
    // الضباب (Fog) يزداد مع زيادة SPR
    const scatterFraction = Math.min(0.6, SPR / (1 + SPR));

    // ظاهرة الـ Cupping ناتجة عن Beam Hardening
    // تزداد كلما زاد السمك وزاد معامل التصلب (Hardening Factor)
    const cuppingFactor = Math.min(0.5, hardeningFactor * (thicknessCm / 20));

    return {
      scatterFraction,
      cuppingFactor
    };
  }
}
