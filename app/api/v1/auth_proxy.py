
from fastapi import APIRouter, Depends, HTTPException
from app.db.supabase_client import db_manager
from app.core.security import verify_token
from app.schemas.response import StandardResponse

router = APIRouter()

@router.get("/profile", response_model=StandardResponse)
async def get_student_profile(user: dict = Depends(verify_token)):
    """جلب بيانات الطالب التقدمية من قاعدة البيانات."""
    user_id = user.get("sub")
    response = db_manager.client.table("profiles").select("*").eq("id", user_id).single().execute()
    
    if not response.data:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    return StandardResponse(data=response.data, message="Profile retrieved successfully")

@router.post("/update-xp", response_model=StandardResponse)
async def add_xp_to_student(amount: int, user: dict = Depends(verify_token)):
    """تحديث نقاط الخبرة للطالب بعد إنهاء المحاكاة بنجاح."""
    user_id = user.get("sub")
    
    # جلب النقاط الحالية
    profile = db_manager.client.table("profiles").select("xp, level").eq("id", user_id).single().execute()
    current_xp = profile.data.get("xp", 0)
    new_xp = current_xp + amount
    
    # منطق بسيط لرفع المستوى (كل 1000 نقطة مستوى)
    new_level = (new_xp // 1000) + 1
    
    update_response = db_manager.client.table("profiles").update({
        "xp": new_xp,
        "level": new_level
    }).eq("id", user_id).execute()
    
    return StandardResponse(
        data={"new_xp": new_xp, "new_level": new_level},
        message=f"Earned {amount} XP!"
    )
