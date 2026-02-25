
from fastapi import APIRouter, Depends, HTTPException
from app.schemas.xray import ExposureRequest
from app.schemas.response import StandardResponse, XRayResultSchema
from app.services.physics_engine import physics_engine
from app.services.ai_mentor import ai_mentor

router = APIRouter()

@router.post("/simulate", response_model=StandardResponse)
async def simulate_xray_exposure(request: ExposureRequest):
    """
    المسار الرئيسي للمحاكاة:
    1. حساب مؤشر التعريض فيزيائياً.
    2. تقييم جودة الصورة (تباين/كثافة).
    3. الحصول على تحليل المرشد الذكي (Gemini).
    """
    try:
        # 1. الحساب الفيزيائي
        ei = physics_engine.calculate_exposure_index(request.kvp, request.mas, request.sid)
        quality = physics_engine.evaluate_image_quality({"kvp": request.kvp, "mas": request.mas})
        
        # 2. استشارة المرشد الذكي
        technique_params = {
            "kvp": request.kvp,
            "mas": request.mas,
            "sid": request.sid,
            "position": request.position_id
        }
        
        ai_feedback_text = await ai_mentor.analyze_technique(
            request.patient_data, 
            technique_params
        )
        
        # 3. بناء الرد النهائي
        result_data = XRayResultSchema(
            exposure_index=ei,
            quality_analysis=quality,
            ai_feedback=ai_feedback_text
        )
        
        return StandardResponse(
            data=result_data,
            message="Exposure simulation and AI analysis completed"
        )
        
    except Exception as e:
        return StandardResponse(
            status="error",
            message="Failed to process simulation",
            errors=[str(e)]
        )
