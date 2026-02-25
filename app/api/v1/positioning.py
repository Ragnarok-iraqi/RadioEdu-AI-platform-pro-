
from fastapi import APIRouter, HTTPException
from app.schemas.response import StandardResponse
from typing import List

router = APIRouter()

# محاكاة لقاعدة البيانات (يمكن ربطها بـ Supabase لاحقاً)
MOCK_IDEAL_PARAMS = {
    "CHEST_PA": {"kvp": 120, "mas": 4, "sid": 180},
    "KNEE_AP": {"kvp": 65, "mas": 6, "sid": 100},
    "SKULL_AP": {"kvp": 80, "mas": 20, "sid": 100}
}

@router.get("/ideal-params/{position_id}", response_model=StandardResponse)
async def get_ideal_parameters(position_id: str):
    """استرجاع المعايير المثالية لوضعية معينة للمقارنة."""
    params = MOCK_IDEAL_PARAMS.get(position_id)
    if not params:
        raise HTTPException(status_code=404, detail="Position settings not found")
        
    return StandardResponse(data=params, message="Ideal parameters retrieved")
