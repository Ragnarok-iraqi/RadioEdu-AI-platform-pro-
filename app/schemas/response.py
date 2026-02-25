
from pydantic import BaseModel
from typing import Any, Optional, List

class StandardResponse(BaseModel):
    status: str = "success"
    data: Optional[Any] = None
    message: Optional[str] = ""
    errors: Optional[List[str]] = None

class XRayResultSchema(BaseModel):
    exposure_index: float
    quality_analysis: dict
    ai_feedback: Optional[str] = None
