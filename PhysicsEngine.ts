
/**
 * PhysicsEngine.ts
 * محرك الفيزياء الأساسي لمحاكاة الأشعة المقطعية عبر المنصات
 * 
 * يقوم هذا الملف بتنفيذ "الجسر الموحد" (Unified Bridge) لتحويل مدخلات 
 * بروتوكولات الشركات المختلفة إلى قيم فيزيائية موحدة تؤثر على جودة الصورة والجرعة.
 */

export enum Vendor {
  GE = 'GE',
  SIEMENS = 'SIEMENS',
  PHILIPS = 'PHILIPS'
}

/**
 * مدخلات البروتوكول الخاصة بالمصنعين
 */
export interface ProtocolInput {
  vendor: Vendor;
  value: number;              // القيمة الأساسية (NI لـ GE، QRM لـ Siemens، DRI لـ Philips)
  kvp: number;                // جهد الأنبوب (Kilovoltage)
  patientDiameterCm: number;  // القطر المكافئ للمريض (سم)
}

/**
 * مخرجات المحاكاة الفيزيائية
 */
export interface SimulationResult {
  effectiveMAs: number;       // الملي أمبير الفعلي بعد المعالجة
  photonFlux: number;         // تدفق الفوتونات (كثافة الحزمة الواصلة للكاشف)
  noiseFactor: number;        // عامل الضوضاء (الانحراف المعياري النسبي)
  estimatedDose: number;      // الجرعة الإشعاعية التقديرية
}

/**
 * مخرجات حساب عقوبة انزياح المريض عن المركز
 */
export interface IsocenterPenalty {
  dosePenaltyPct: number;     // نسبة الزيادة في الجرعة السطحية
  noiseCorrection: number;    // معامل تصحيح الضوضاء
  warning: string;            // رسالة تحذير إكلينيكية
  isCritical: boolean;        // هل الانزياح خطير (أكبر من 5 سم)
}

// ثوابت المرجعية الفيزيائية (من الصفحة 4 و 5 في البحث)
const REF_NI = 11.5;           // مؤشر الضوضاء المرجعي لـ GE
const REF_MAS = 100;           // mAs المرجعي للحسابات
const REF_DRI = 20;            // مؤشر DRI المرجعي لـ Philips
const STANDARD_PHANTOM = 32;   // قطر الشبح المرجعي (سم)
const SIEMENS_X_FACTOR = 0.65; // معامل التعديل التكيفي (Modulation Strength)

/**
 * حساب التدفق الموحد (Universal Flux Calculation) - القسم 3.1
 * 
 * تقوم هذه الدالة بتفكيك شيفرة كل مصنع وتحويلها إلى mAs موحد 
 * ثم حساب تدفق الفوتونات (Photon Flux) والضوضاء.
 */
export const calculateUniversalFlux = (input: ProtocolInput): SimulationResult => {
  const { vendor, value, kvp, patientDiameterCm } = input;
  let targetMAs = REF_MAS;

  switch (vendor) {
    case Vendor.GE:
      /**
       * GE Logic: Inverse Square Law for Noise Index (NI)
       * الفيزياء: الضوضاء (Sigma) تتناسب عكسياً مع الجذر التربيعي لـ mAs.
       * لذا: mAs يتناسب عكسياً مع مربع مؤشر الضوضاء (NI^2).
       * المعادلة: mAs = ref_mAs * (ref_NI / target_NI)^2
       */
      targetMAs = REF_MAS * Math.pow(REF_NI / value, 2);
      break;

    case Vendor.SIEMENS:
      /**
       * Siemens Logic: Quality Reference mAs (QRM)
       * الفيزياء: علاقة خطية مع تعديل القوة بناءً على حجم المريض (Attenuation Compensation).
       * المعادلة: effmAs = QRM * (patientD / standardD)^x
       */
      targetMAs = value * Math.pow(patientDiameterCm / STANDARD_PHANTOM, SIEMENS_X_FACTOR);
      break;

    case Vendor.PHILIPS:
      /**
       * Philips Logic: DoseRight Index (DRI) Step Change
       * الفيزياء: تغيير أسي (Exponential) حيث تمثل كل خطوة DRI تغييراً بنسبة 12% تقريباً.
       * المعادلة: targetMAs = ref_mAs * (1.12)^(targetDRI - refDRI)
       */
      targetMAs = REF_MAS * Math.pow(1.12, value - REF_DRI);
      break;
  }

  /**
   * تصحيح الـ kVp (Beer-Lambert Approximation)
   * شدة الحزمة (Intensity) تزداد مع مربع الجهد الكهربائي تقريباً.
   */
  const kvpCorrection = Math.pow(kvp / 120, 2);
  const finalMAs = targetMAs * kvpCorrection;

  /**
   * حساب تدفق الفوتونات والضوضاء (Section 2.2)
   * تدفق الفوتونات يتناسب طردياً مع mAs.
   * الضوضاء الإحصائية (Quantum Noise) تتناسب مع 1/sqrt(Flux).
   */
  const flux = finalMAs / 500; // قيمة مقننة (Normalized) للمحاكي
  const noise = 1.0 / Math.sqrt(finalMAs + 0.1); // تجنب القسمة على صفر

  return {
    effectiveMAs: finalMAs,
    photonFlux: Math.min(flux, 1.0),
    noiseFactor: noise,
    estimatedDose: finalMAs * Math.pow(kvp / 100, 2) // تقدير نسبي للجرعة
  };
};

/**
 * حساب عقوبات انزياح المركز (Isocenter Penalty) - القسم 4.2
 * 
 * تحاكي هذه الدالة تأثير عدم وضع المريض في المركز (Off-centering) 
 * على فاعلية مرشح ربطة العنق (Bowtie Filter).
 */
export const calculateIsocenterPenalty = (cmOffSet: number): IsocenterPenalty => {
  const absOffset = Math.abs(cmOffSet);
  
  /**
   * عقوبة الجرعة (Dose Penalty): زيادة الجرعة السطحية بنسبة 6.5% لكل سم انزياح.
   * يحدث هذا لأن الجسم يقترب من منبع الأشعة ومنطقة التوهين الأقل في المرشح.
   */
  const dosePenaltyPct = absOffset * 6.5;

  /**
   * تصحيح الضوضاء (Noise Correction): زيادة الضوضاء بسبب عدم تجانس توزيع الفوتونات.
   * المعادلة: factor = 1 + (offset * 0.05)
   */
  const noiseCorrection = 1 + (absOffset * 0.05);

  let warning = '';
  let isCritical = false;

  if (absOffset > 5.0) {
    warning = `خطير: انزياح كبير (${absOffset} سم). جودة الصورة ستتأثر بشدة والجرعة مرتفعة جداً.`;
    isCritical = true;
  } else if (absOffset > 2.0) {
    warning = `تحذير: المريض غير متمركز. زيادة تقديرية في الجرعة بنسبة ${dosePenaltyPct.toFixed(1)}%.`;
  }

  return {
    dosePenaltyPct,
    noiseCorrection,
    warning,
    isCritical
  };
};
