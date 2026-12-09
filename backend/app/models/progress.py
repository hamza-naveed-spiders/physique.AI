from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Date, ForeignKey, func
from app.database import Base


class ProgressEntry(Base):
    __tablename__ = "progress_entries"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    date = Column(Date, nullable=False)
    weight_kg = Column(Float, nullable=True)
    body_fat_pct = Column(Float, nullable=True)
    chest_cm = Column(Float, nullable=True)
    waist_cm = Column(Float, nullable=True)
    arms_cm = Column(Float, nullable=True)
    thighs_cm = Column(Float, nullable=True)
    notes = Column(String, nullable=True)
    photo_path = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())


class WorkoutLog(Base):
    __tablename__ = "workout_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    exercise_name = Column(String, nullable=False)
    sets_completed = Column(Integer, default=0)
    reps_completed = Column(Integer, default=0)
    weight_used = Column(Float, nullable=True)
    date = Column(Date, nullable=False)


class DailyLog(Base):
    __tablename__ = "daily_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    date = Column(Date, nullable=False)
    calories_consumed = Column(Float, default=0)
    protein_consumed = Column(Float, default=0)
    water_consumed = Column(Float, default=0)
    workout_completed = Column(Boolean, default=False)
