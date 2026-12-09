from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date


class BodyScanImageResponse(BaseModel):
    id: int
    scan_id: int
    pose_type: str
    image_path: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class MuscleAnalysisResponse(BaseModel):
    id: int
    scan_id: int
    muscle_group: str
    sub_group: Optional[str] = None
    development_level: str
    confidence_level: str = "Medium"
    potential_imbalance: Optional[str] = None
    recommendation: Optional[str] = None
    training_priority: int = 3
    notes: Optional[str] = None

    class Config:
        from_attributes = True


class BodyScanResponse(BaseModel):
    id: int
    user_id: int
    scan_date: Optional[date] = None
    status: str
    is_demo_mode: bool = False
    created_at: Optional[datetime] = None
    images: List[BodyScanImageResponse] = []
    analyses: List[MuscleAnalysisResponse] = []

    class Config:
        from_attributes = True


class BodyScanUploadRequest(BaseModel):
    pose_type: str


class BodyScanStartRequest(BaseModel):
    scan_id: int
