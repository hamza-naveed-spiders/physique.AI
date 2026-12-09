from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class MealPlanResponse(BaseModel):
    id: int
    nutrition_plan_id: int
    meal_type: str
    meal_name: str
    foods: Optional[str] = None
    calories: float = 0
    protein_g: float = 0
    carbs_g: float = 0
    fats_g: float = 0

    class Config:
        from_attributes = True


class NutritionPlanResponse(BaseModel):
    id: int
    user_id: int
    daily_calories: float
    protein_g: float
    carbs_g: float
    fats_g: float
    water_liters: float = 3.0
    created_at: Optional[datetime] = None
    meals: List[MealPlanResponse] = []

    class Config:
        from_attributes = True


class MealSwapRequest(BaseModel):
    new_meal_name: Optional[str] = None
    new_foods: Optional[str] = None
    new_calories: Optional[float] = None
    new_protein_g: Optional[float] = None
    new_carbs_g: Optional[float] = None
    new_fats_g: Optional[float] = None
