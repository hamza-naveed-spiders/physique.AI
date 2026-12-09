from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.body_scan import BodyScan, MuscleAnalysis
from app.models.workout import WorkoutPlan
from app.models.nutrition import NutritionPlan
from app.schemas.progress import ChatMessageRequest, ChatMessageResponse
from app.utils.auth import get_current_user
from app.services.ai_service import AIService

router = APIRouter(prefix="/api/chatbot", tags=["Chatbot"])


@router.post("/message", response_model=ChatMessageResponse)
async def chat_message(
    request: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Build user context
    user_context = {
        "name": current_user.full_name or "User",
        "age": current_user.age,
        "gender": current_user.gender,
        "height_cm": current_user.height_cm,
        "weight_kg": current_user.weight_kg,
        "bmi": current_user.bmi,
        "bmr": current_user.bmr,
        "tdee": current_user.tdee,
        "goal": current_user.primary_goal,
        "experience": current_user.fitness_experience,
        "activity_level": current_user.activity_level,
    }

    # Add latest scan info
    latest_scan = db.query(BodyScan).filter(
        BodyScan.user_id == current_user.id,
        BodyScan.status == "completed",
    ).order_by(BodyScan.created_at.desc()).first()

    if latest_scan:
        analyses = db.query(MuscleAnalysis).filter(
            MuscleAnalysis.scan_id == latest_scan.id,
        ).all()
        weak_points = [
            f"{a.muscle_group} ({a.sub_group}): {a.development_level}"
            for a in analyses if a.training_priority >= 4
        ]
        user_context["weak_muscle_areas"] = weak_points

    # Add active plan info
    active_plan = db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == current_user.id,
        WorkoutPlan.is_active == True,
    ).first()
    user_context["has_workout_plan"] = active_plan is not None

    active_nutrition = db.query(NutritionPlan).filter(
        NutritionPlan.user_id == current_user.id,
    ).order_by(NutritionPlan.created_at.desc()).first()
    if active_nutrition:
        user_context["daily_calories_target"] = active_nutrition.daily_calories
        user_context["protein_target"] = active_nutrition.protein_g

    result = await AIService.chat_response(request.message, user_context)

    return ChatMessageResponse(
        response=result.get("response", "I'm sorry, I couldn't process your request. Please try again."),
        is_demo=result.get("is_demo", False),
    )
