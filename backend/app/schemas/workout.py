from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class WorkoutExerciseResponse(BaseModel):
    id: int
    day_id: int
    exercise_name: str
    target_muscle: str
    sets: int = 3
    reps: str = "10"
    rest_seconds: int = 90
    order: int = 1
    priority_muscle: bool = False
    technique_notes: Optional[str] = None
    common_mistakes: Optional[str] = None

    class Config:
        from_attributes = True


class WorkoutDayResponse(BaseModel):
    id: int
    plan_id: int
    day_name: str
    day_type: str
    day_number: int
    exercises: List[WorkoutExerciseResponse] = []

    class Config:
        from_attributes = True


class WorkoutPlanResponse(BaseModel):
    id: int
    user_id: int
    scan_id: Optional[int] = None
    plan_type: str = "PPL"
    is_active: bool = True
    created_at: Optional[datetime] = None
    days: List[WorkoutDayResponse] = []

    class Config:
        from_attributes = True


class WorkoutGenerateRequest(BaseModel):
    scan_id: Optional[int] = None
    plan_type: Optional[str] = "PPL"
