from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import date, timedelta
from typing import Optional
from pathlib import Path
import uuid
from app.config import settings
from app.database import get_db
from app.models.user import User
from app.models.progress import ProgressEntry, WorkoutLog, DailyLog
from app.schemas.progress import (
    ProgressEntryCreate, ProgressEntryResponse,
    DailyLogCreate, DailyLogResponse,
)
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/progress", tags=["Progress"])


@router.post("/entry", response_model=ProgressEntryResponse, status_code=status.HTTP_201_CREATED)
def create_progress_entry(
    entry_data: ProgressEntryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Check if entry for this date already exists
    existing = db.query(ProgressEntry).filter(
        ProgressEntry.user_id == current_user.id,
        ProgressEntry.date == entry_data.date,
    ).first()

    if existing:
        # Update existing entry
        update_data = entry_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(existing, field, value)
        db.commit()
        db.refresh(existing)
        return ProgressEntryResponse.model_validate(existing)

    new_entry = ProgressEntry(
        user_id=current_user.id,
        **entry_data.model_dump(),
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    # Also update user's weight if provided
    if entry_data.weight_kg:
        current_user.weight_kg = entry_data.weight_kg
        db.commit()

    return ProgressEntryResponse.model_validate(new_entry)


@router.get("/entries")
def get_progress_entries(
    days: int = 90,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    since_date = date.today() - timedelta(days=days)
    entries = db.query(ProgressEntry).filter(
        ProgressEntry.user_id == current_user.id,
        ProgressEntry.date >= since_date,
    ).order_by(ProgressEntry.date.desc()).all()

    return [ProgressEntryResponse.model_validate(e) for e in entries]


@router.get("/chart-data")
def get_chart_data(
    days: int = 90,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    since_date = date.today() - timedelta(days=days)

    # Weight over time
    entries = db.query(ProgressEntry).filter(
        ProgressEntry.user_id == current_user.id,
        ProgressEntry.date >= since_date,
    ).order_by(ProgressEntry.date.asc()).all()

    weight_data = [
        {"date": str(e.date), "weight_kg": e.weight_kg}
        for e in entries if e.weight_kg
    ]

    body_fat_data = [
        {"date": str(e.date), "body_fat_pct": e.body_fat_pct}
        for e in entries if e.body_fat_pct
    ]

    measurements_data = [
        {
            "date": str(e.date),
            "chest_cm": e.chest_cm,
            "waist_cm": e.waist_cm,
            "arms_cm": e.arms_cm,
            "thighs_cm": e.thighs_cm,
        }
        for e in entries if any([e.chest_cm, e.waist_cm, e.arms_cm, e.thighs_cm])
    ]

    # Workout frequency
    workout_logs = db.query(WorkoutLog).filter(
        WorkoutLog.user_id == current_user.id,
        WorkoutLog.date >= since_date,
    ).all()

    workout_frequency = {}
    for log in workout_logs:
        date_str = str(log.date)
        if date_str not in workout_frequency:
            workout_frequency[date_str] = 0
        workout_frequency[date_str] += 1

    workout_freq_data = [
        {"date": d, "exercises_completed": c}
        for d, c in sorted(workout_frequency.items())
    ]

    # Daily nutrition compliance
    daily_logs = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id,
        DailyLog.date >= since_date,
    ).order_by(DailyLog.date.asc()).all()

    nutrition_data = [
        {
            "date": str(dl.date),
            "calories_consumed": dl.calories_consumed,
            "protein_consumed": dl.protein_consumed,
            "water_consumed": dl.water_consumed,
        }
        for dl in daily_logs
    ]

    return {
        "weight": weight_data,
        "body_fat": body_fat_data,
        "measurements": measurements_data,
        "workout_frequency": workout_freq_data,
        "nutrition": nutrition_data,
    }


@router.post("/daily-log", response_model=DailyLogResponse)
def create_or_update_daily_log(
    log_data: DailyLogCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id,
        DailyLog.date == log_data.date,
    ).first()

    if existing:
        update_data = log_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(existing, field, value)
        db.commit()
        db.refresh(existing)
        return DailyLogResponse.model_validate(existing)

    new_log = DailyLog(
        user_id=current_user.id,
        **log_data.model_dump(),
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)

    return DailyLogResponse.model_validate(new_log)


@router.get("/daily-log/{log_date}", response_model=DailyLogResponse)
def get_daily_log(
    log_date: date,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    daily_log = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id,
        DailyLog.date == log_date,
    ).first()

    if not daily_log:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No log found for {log_date}"
        )

    return DailyLogResponse.model_validate(daily_log)


@router.post("/photo", response_model=ProgressEntryResponse)
async def upload_progress_photo(
    entry_date: date = Form(...),
    notes: Optional[str] = Form(None),
    weight_kg: Optional[float] = Form(None),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File must be an image")

    user_dir = Path(settings.UPLOAD_DIR) / str(current_user.id) / "progress"
    user_dir.mkdir(parents=True, exist_ok=True)
    ext = Path(file.filename).suffix if file.filename else ".jpg"
    filename = f"progress_{entry_date}_{uuid.uuid4().hex[:8]}{ext}"
    file_path = user_dir / filename
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    relative_path = f"uploads/{current_user.id}/progress/{filename}"

    existing = db.query(ProgressEntry).filter(
        ProgressEntry.user_id == current_user.id,
        ProgressEntry.date == entry_date,
    ).first()

    if existing:
        existing.photo_path = relative_path
        if notes is not None:
            existing.notes = notes
        if weight_kg is not None:
            existing.weight_kg = weight_kg
        db.commit()
        db.refresh(existing)
        return ProgressEntryResponse.model_validate(existing)

    new_entry = ProgressEntry(
        user_id=current_user.id,
        date=entry_date,
        weight_kg=weight_kg,
        notes=notes,
        photo_path=relative_path,
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return ProgressEntryResponse.model_validate(new_entry)
