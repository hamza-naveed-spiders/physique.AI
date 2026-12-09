from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.body_scan import BodyScan, MuscleAnalysis
from app.models.workout import WorkoutPlan, WorkoutDay, WorkoutExercise
from app.schemas.workout import WorkoutPlanResponse, WorkoutGenerateRequest
from app.utils.auth import get_current_user
from app.services.ai_service import AIService

router = APIRouter(prefix="/api/workout", tags=["Workout"])


@router.post("/generate", response_model=WorkoutPlanResponse)
async def generate_workout_plan(
    request: WorkoutGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Get muscle analysis data
    muscle_analysis_data = []
    scan_id = request.scan_id

    if scan_id:
        scan = db.query(BodyScan).filter(
            BodyScan.id == scan_id,
            BodyScan.user_id == current_user.id,
            BodyScan.status == "completed",
        ).first()
        if not scan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Completed scan not found"
            )
    else:
        scan = db.query(BodyScan).filter(
            BodyScan.user_id == current_user.id,
            BodyScan.status == "completed",
        ).order_by(BodyScan.created_at.desc()).first()
        if scan:
            scan_id = scan.id

    if scan:
        analyses = db.query(MuscleAnalysis).filter(MuscleAnalysis.scan_id == scan.id).all()
        muscle_analysis_data = [
            {
                "muscle_group": a.muscle_group,
                "sub_group": a.sub_group,
                "development_level": a.development_level,
                "training_priority": a.training_priority,
                "recommendation": a.recommendation,
            }
            for a in analyses
        ]

    user_profile = {
        "fitness_experience": current_user.fitness_experience or "Beginner",
        "primary_goal": current_user.primary_goal or "Muscle Gain",
        "workout_location": current_user.workout_location or "Gym",
        "workout_days_per_week": current_user.workout_days_per_week or 6,
    }

    result = await AIService.generate_workout_plan(muscle_analysis_data, user_profile)
    plan_data = result.get("plan", {})

    # Deactivate existing plans
    db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == current_user.id,
        WorkoutPlan.is_active == True,
    ).update({"is_active": False})

    # Create new plan
    new_plan = WorkoutPlan(
        user_id=current_user.id,
        scan_id=scan_id,
        plan_type=plan_data.get("plan_type", request.plan_type or "PPL"),
        is_active=True,
    )
    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)

    # Create days and exercises
    for day_data in plan_data.get("days", []):
        workout_day = WorkoutDay(
            plan_id=new_plan.id,
            day_name=day_data.get("day_name", ""),
            day_type=day_data.get("day_type", ""),
            day_number=day_data.get("day_number", 1),
        )
        db.add(workout_day)
        db.commit()
        db.refresh(workout_day)

        for ex_data in day_data.get("exercises", []):
            exercise = WorkoutExercise(
                day_id=workout_day.id,
                exercise_name=ex_data.get("exercise_name", ""),
                target_muscle=ex_data.get("target_muscle", ""),
                sets=ex_data.get("sets", 3),
                reps=str(ex_data.get("reps", "10")),
                rest_seconds=ex_data.get("rest_seconds", 90),
                order=ex_data.get("order", 1),
                priority_muscle=ex_data.get("priority_muscle", False),
                technique_notes=ex_data.get("technique_notes"),
                common_mistakes=ex_data.get("common_mistakes"),
            )
            db.add(exercise)

    db.commit()
    db.refresh(new_plan)

    return WorkoutPlanResponse.model_validate(new_plan)


@router.get("/active", response_model=WorkoutPlanResponse)
def get_active_plan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == current_user.id,
        WorkoutPlan.is_active == True,
    ).first()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active workout plan found. Generate one first."
        )

    return WorkoutPlanResponse.model_validate(plan)


@router.get("/plan/{plan_id}", response_model=WorkoutPlanResponse)
def get_plan(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = db.query(WorkoutPlan).filter(
        WorkoutPlan.id == plan_id,
        WorkoutPlan.user_id == current_user.id,
    ).first()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout plan not found"
        )

    return WorkoutPlanResponse.model_validate(plan)


@router.put("/exercise/{exercise_id}/complete")
def complete_exercise(
    exercise_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    exercise = db.query(WorkoutExercise).filter(WorkoutExercise.id == exercise_id).first()
    if not exercise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exercise not found"
        )

    # Verify ownership through plan
    day = db.query(WorkoutDay).filter(WorkoutDay.id == exercise.day_id).first()
    if not day:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Day not found")

    plan = db.query(WorkoutPlan).filter(
        WorkoutPlan.id == day.plan_id,
        WorkoutPlan.user_id == current_user.id,
    ).first()
    if not plan:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    # Log the workout
    from app.models.progress import WorkoutLog
    from datetime import date as date_type

    log = WorkoutLog(
        user_id=current_user.id,
        exercise_name=exercise.exercise_name,
        sets_completed=exercise.sets,
        reps_completed=int(exercise.reps.split("-")[0]) if "-" in exercise.reps else int(exercise.reps) if exercise.reps.isdigit() else 0,
        weight_used=0,
        date=date_type.today(),
    )
    db.add(log)
    db.commit()

    return {"message": "Exercise completed and logged", "exercise_name": exercise.exercise_name}


@router.get("/completed-today")
def get_completed_today(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from app.models.progress import WorkoutLog
    from datetime import date as date_type

    logs = db.query(WorkoutLog).filter(
        WorkoutLog.user_id == current_user.id,
        WorkoutLog.date == date_type.today(),
    ).all()
    return {"completed_exercises": [log.exercise_name for log in logs]}
