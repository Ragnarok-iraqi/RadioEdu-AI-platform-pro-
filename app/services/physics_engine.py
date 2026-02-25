
import math

class RadiologyPhysicsEngine:
    @staticmethod
    def calculate_exposure_index(kvp: float, mas: float, sid: float) -> float:
        """
        محاكاة مؤشر التعريض (EI).
        التناسب: EI يتناسب طردياً مع mAs ومربع kVp، وعكسياً مع مربع المسافة (SID).
        """
        # قانون التربيع العكسي للمسافة + تأثير kVp
        base_exposure = (mas * (kvp ** 2)) / (sid ** 2)
        return round(base_exposure, 4)

    @staticmethod
    def evaluate_image_quality(params: dict):
        """تحليل جودة الصورة بناءً على المعايير."""
        kvp = params.get('kvp', 70)
        mas = params.get('mas', 10)
        
        # تحليل التباين (Contrast) - يتأثر بالـ kVp
        contrast_level = "High" if kvp < 70 else "Low" if kvp > 90 else "Medium"
        
        # تحليل الكثافة (Density) - يتأثر بالـ mAs
        density_status = "Under-exposed" if mas < 2 else "Over-exposed" if mas > 50 else "Optimal"
        
        return {
            "contrast": contrast_level,
            "density": density_status,
            "noise_level": "High" if mas < 1 else "Low"
        }

physics_engine = RadiologyPhysicsEngine()
