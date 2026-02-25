
from fastapi import APIRouter, HTTPException, Depends
from app.db.supabase_client import db_manager
from app.schemas.response import StandardResponse

router = APIRouter()

@router.get("/signed-url", response_model=StandardResponse)
async def get_secure_image_url(bucket: str, file_path: str):
    """
    توليد رابط موقع (Signed URL) صالح لمدة 15 دقيقة.
    هذا يمنع تسريب الروابط الدائمة للصور الطبية.
    """
    try:
        # توليد الرابط عبر مدير Supabase
        url_response = db_manager.generate_signed_url(bucket, file_path, expires_in=900)
        
        if not url_response:
            raise HTTPException(status_code=404, detail="Image not found in storage")
            
        return StandardResponse(
            data={"signed_url": url_response['signedURL']},
            message="Secure URL generated successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Storage error: {str(e)}")
