from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


class ProgressEntryCreate(BaseModel):
    date: date
    weight_kg: Optional[float] = None
    body_fat_pct: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    arms_cm: Optional[float] = None
    thighs_cm: Optional[float] = None
    notes: Optional[str] = None


class ProgressEntryResponse(BaseModel):
    id: int
    user_id: int
    date: date
    weight_kg: Optional[float] = None
    body_fat_pct: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    arms_cm: Optional[float] = None
    thighs_cm: Optional[float] = None
    notes: Optional[str] = None
    photo_path: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DailyLogCreate(BaseModel):
    date: date
    calories_consumed: Optional[float] = 0
    protein_consumed: Optional[float] = 0
    water_consumed: Optional[float] = 0
    workout_completed: Optional[bool] = False


class DailyLogResponse(BaseModel):
    id: int
    user_id: int
    date: date
    calories_consumed: float = 0
    protein_consumed: float = 0
    water_consumed: float = 0
    workout_completed: bool = False

    class Config:
        from_attributes = True


class CalorieCalculateRequest(BaseModel):
    activity_type: str  # Walking / Running / Cycling / Swimming / Weightlifting / HIIT / Sports
    duration_minutes: float
    intensity: Optional[str] = "moderate"  # low / moderate / high
    body_weight_kg: float


class CalorieCalculateResponse(BaseModel):
    activity_type: str
    duration_minutes: float
    intensity: str
    body_weight_kg: float
    calories_burned: float
    met_value: float


class ChatMessageRequest(BaseModel):
    message: str


class ChatMessageResponse(BaseModel):
    response: str
    is_demo: bool = False
