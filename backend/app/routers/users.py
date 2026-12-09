from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.body_scan import BodyScan, MuscleAnalysis
from app.models.workout import WorkoutPlan
from app.models.nutrition import NutritionPlan
from app.models.progress import ProgressEntry, WorkoutLog, DailyLog
from app.schemas.user import UserProfile, UserResponse
from app.utils.auth import get_current_user
from app.services.fitness_calculator import calculate_bmi, calculate_bmr, calculate_tdee
from datetime import date

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/profile", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)


@router.put("/profile", response_model=UserResponse)
def update_profile(
    profile_data: UserProfile,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    update_data = profile_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(current_user, field, value)

    # Calculate BMI, BMR, TDEE if we have enough data
    if current_user.weight_kg and current_user.height_cm:
        current_user.bmi = calculate_bmi(current_user.weight_kg, current_user.height_cm)

        if current_user.age and current_user.gender:
            current_user.bmr = calculate_bmr(
                current_user.weight_kg,
                current_user.height_cm,
                current_user.age,
                current_user.gender,
            )
            current_user.tdee = calculate_tdee(
                current_user.bmr,
                current_user.activity_level or "sedentary",
            )

    # Check if profile is complete
    required_fields = ["full_name", "age", "gender", "height_cm", "weight_kg", "fitness_experience", "primary_goal"]
    current_user.profile_completed = all(getattr(current_user, f) for f in required_fields)

    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.get("/dashboard-stats")
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    total_scans = db.query(BodyScan).filter(BodyScan.user_id == current_user.id).count()
    completed_scans = db.query(BodyScan).filter(
        BodyScan.user_id == current_user.id,
        BodyScan.status == "completed",
    ).count()

    active_workout = db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == current_user.id,
        WorkoutPlan.is_active == True,
    ).first()

    active_nutrition = db.query(NutritionPlan).filter(
        NutritionPlan.user_id == current_user.id,
    ).order_by(NutritionPlan.created_at.desc()).first()

    today = date.today()
    today_log = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id,
        DailyLog.date == today,
    ).first()

    total_workouts_logged = db.query(WorkoutLog).filter(
        WorkoutLog.user_id == current_user.id,
    ).count()

    latest_progress = db.query(ProgressEntry).filter(
        ProgressEntry.user_id == current_user.id,
    ).order_by(ProgressEntry.date.desc()).first()

    # Weak points from latest scan
    weak_points = []
    latest_scan = db.query(BodyScan).filter(
        BodyScan.user_id == current_user.id,
        BodyScan.status == "completed",
    ).order_by(BodyScan.created_at.desc()).first()

    if latest_scan:
        high_priority = db.query(MuscleAnalysis).filter(
            MuscleAnalysis.scan_id == latest_scan.id,
            MuscleAnalysis.training_priority >= 4,
        ).all()
        weak_points = [
            {"muscle_group": a.muscle_group, "sub_group": a.sub_group, "priority": a.training_priority}
            for a in high_priority
        ]

    return {
        "user": {
            "full_name": current_user.full_name,
            "bmi": current_user.bmi,
            "bmr": current_user.bmr,
            "tdee": current_user.tdee,
            "primary_goal": current_user.primary_goal,
            "profile_completed": current_user.profile_completed,
        },
        "scans": {
            "total": total_scans,
            "completed": completed_scans,
        },
        "has_active_workout": active_workout is not None,
        "has_nutrition_plan": active_nutrition is not None,
        "today": {
            "calories_consumed": today_log.calories_consumed if today_log else 0,
            "protein_consumed": today_log.protein_consumed if today_log else 0,
            "water_consumed": today_log.water_consumed if today_log else 0,
            "workout_completed": today_log.workout_completed if today_log else False,
        },
        "total_workouts_logged": total_workouts_logged,
        "latest_weight": latest_progress.weight_kg if latest_progress else current_user.weight_kg,
        "weak_points": weak_points,
        "daily_calorie_target": active_nutrition.daily_calories if active_nutrition else (current_user.tdee or 0),
        "daily_protein_target": active_nutrition.protein_g if active_nutrition else 0,
    }


@router.delete("/account")
def delete_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from pathlib import Path
    import shutil
    from app.config import settings

    # Delete user's uploaded files if present
    user_upload_dir = Path(settings.UPLOAD_DIR) / str(current_user.id)
    if user_upload_dir.exists():
        shutil.rmtree(user_upload_dir, ignore_errors=True)

    # Clean up related records
    scans = db.query(BodyScan).filter(BodyScan.user_id == current_user.id).all()
    for s in scans:
        db.delete(s)
    plans = db.query(WorkoutPlan).filter(WorkoutPlan.user_id == current_user.id).all()
    for p in plans:
        db.delete(p)
    n_plans = db.query(NutritionPlan).filter(NutritionPlan.user_id == current_user.id).all()
    for np in n_plans:
        db.delete(np)
    db.query(ProgressEntry).filter(ProgressEntry.user_id == current_user.id).delete()
    db.query(WorkoutLog).filter(WorkoutLog.user_id == current_user.id).delete()
    db.query(DailyLog).filter(DailyLog.user_id == current_user.id).delete()

    db.delete(current_user)
    db.commit()
    return {"message": "Account deleted successfully"}
