
from pydantic import BaseModel
from typing import Dict, Any, Optional

class ExposureRequest(BaseModel):
    position_id: str
    kvp: float
    mas: float
    sid: float
    patient_data: Dict[str, Any]

class PositioningData(BaseModel):
    position_id: str
    label: str
    ideal_kvp: float
    ideal_mas: float
    ideal_sid: float
    description: Optional[str] = None
