from fastapi import APIRouter, Depends
from app.models.user import User
from app.schemas.progress import CalorieCalculateRequest, CalorieCalculateResponse
from app.utils.auth import get_current_user
from app.services.fitness_calculator import calculate_calories_burned

router = APIRouter(prefix="/api/calories", tags=["Calories"])


@router.post("/calculate", response_model=CalorieCalculateResponse)
def calculate_calories(
    request: CalorieCalculateRequest,
    current_user: User = Depends(get_current_user),
):
    result = calculate_calories_burned(
        activity_type=request.activity_type,
        duration_minutes=request.duration_minutes,
        body_weight_kg=request.body_weight_kg,
        intensity=request.intensity or "moderate",
    )

    return CalorieCalculateResponse(
        activity_type=request.activity_type,
        duration_minutes=request.duration_minutes,
        intensity=request.intensity or "moderate",
        body_weight_kg=request.body_weight_kg,
        calories_burned=result["calories_burned"],
        met_value=result["met_value"],
    )
