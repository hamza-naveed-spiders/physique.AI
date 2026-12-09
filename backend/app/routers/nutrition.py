from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import json
from app.database import get_db
from app.models.user import User
from app.models.nutrition import NutritionPlan, MealPlan
from app.schemas.nutrition import NutritionPlanResponse, MealPlanResponse, MealSwapRequest
from app.utils.auth import get_current_user
from app.services.ai_service import AIService

router = APIRouter(prefix="/api/nutrition", tags=["Nutrition"])


@router.post("/generate", response_model=NutritionPlanResponse)
async def generate_nutrition_plan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not current_user.profile_completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete your profile first (age, gender, height, weight, goal)"
        )

    user_profile = {
        "age": current_user.age,
        "gender": current_user.gender,
        "weight_kg": current_user.weight_kg,
        "height_cm": current_user.height_cm,
        "primary_goal": current_user.primary_goal,
        "activity_level": current_user.activity_level or "Moderate",
        "tdee": current_user.tdee or 2500,
        "dietary_preference": current_user.dietary_preference or "No restrictions",
    }

    result = await AIService.generate_nutrition_plan(user_profile)
    plan_data = result.get("plan", {})

    # Create new nutrition plan
    new_plan = NutritionPlan(
        user_id=current_user.id,
        daily_calories=plan_data.get("daily_calories", 2500),
        protein_g=plan_data.get("protein_g", 150),
        carbs_g=plan_data.get("carbs_g", 300),
        fats_g=plan_data.get("fats_g", 70),
        water_liters=plan_data.get("water_liters", 3.0),
    )
    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)

    # Create meals
    for meal_data in plan_data.get("meals", []):
        foods_value = meal_data.get("foods", "[]")
        if isinstance(foods_value, list):
            foods_value = json.dumps(foods_value)

        meal = MealPlan(
            nutrition_plan_id=new_plan.id,
            meal_type=meal_data.get("meal_type", ""),
            meal_name=meal_data.get("meal_name", ""),
            foods=foods_value,
            calories=meal_data.get("calories", 0),
            protein_g=meal_data.get("protein_g", 0),
            carbs_g=meal_data.get("carbs_g", 0),
            fats_g=meal_data.get("fats_g", 0),
        )
        db.add(meal)

    db.commit()
    db.refresh(new_plan)

    return NutritionPlanResponse.model_validate(new_plan)


@router.get("/active", response_model=NutritionPlanResponse)
def get_active_nutrition_plan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = db.query(NutritionPlan).filter(
        NutritionPlan.user_id == current_user.id,
    ).order_by(NutritionPlan.created_at.desc()).first()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No nutrition plan found. Generate one first."
        )

    return NutritionPlanResponse.model_validate(plan)


@router.put("/meal/{meal_id}", response_model=MealPlanResponse)
def swap_meal(
    meal_id: int,
    swap_data: MealSwapRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    meal = db.query(MealPlan).filter(MealPlan.id == meal_id).first()
    if not meal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Meal not found"
        )

    # Verify ownership
    plan = db.query(NutritionPlan).filter(
        NutritionPlan.id == meal.nutrition_plan_id,
        NutritionPlan.user_id == current_user.id,
    ).first()
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to modify this meal"
        )

    update_data = swap_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field == "new_meal_name" and value is not None:
            meal.meal_name = value
        elif field == "new_foods" and value is not None:
            meal.foods = value
        elif field == "new_calories" and value is not None:
            meal.calories = value
        elif field == "new_protein_g" and value is not None:
            meal.protein_g = value
        elif field == "new_carbs_g" and value is not None:
            meal.carbs_g = value
        elif field == "new_fats_g" and value is not None:
            meal.fats_g = value

    db.commit()
    db.refresh(meal)

    return MealPlanResponse.model_validate(meal)
