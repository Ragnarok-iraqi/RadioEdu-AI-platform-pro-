
from fastapi import HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from app.core.config import settings

security = HTTPBearer()

async def verify_token(auth: HTTPAuthorizationCredentials = Security(security)):
    """
    التحقق من صحة التوكن الصادر من Supabase Auth.
    """
    token = auth.credentials
    try:
        # ملاحظة: Supabase يستخدم JWT مع مفتاح سري محدد (عادة ما يكون JWT_SECRET الخاص بالمشروع)
        payload = jwt.decode(token, settings.SUPABASE_KEY, algorithms=[settings.ALGORITHM], audience="authenticated")
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
