from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.database import Base


class WorkoutPlan(Base):
    __tablename__ = "workout_plans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    scan_id = Column(Integer, ForeignKey("body_scans.id"), nullable=True)
    plan_type = Column(String, default="PPL")  # PPL / Upper-Lower / Full-Body
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

    days = relationship("WorkoutDay", back_populates="plan", cascade="all, delete-orphan")


class WorkoutDay(Base):
    __tablename__ = "workout_days"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    plan_id = Column(Integer, ForeignKey("workout_plans.id"), nullable=False, index=True)
    day_name = Column(String, nullable=False)
    day_type = Column(String, nullable=False)  # Push / Pull / Legs / Upper / Lower / Rest / Full-Body
    day_number = Column(Integer, nullable=False)

    plan = relationship("WorkoutPlan", back_populates="days")
    exercises = relationship("WorkoutExercise", back_populates="day", cascade="all, delete-orphan")


class WorkoutExercise(Base):
    __tablename__ = "workout_exercises"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    day_id = Column(Integer, ForeignKey("workout_days.id"), nullable=False, index=True)
    exercise_name = Column(String, nullable=False)
    target_muscle = Column(String, nullable=False)
    sets = Column(Integer, default=3)
    reps = Column(String, default="10")  # String to allow "8-12" ranges
    rest_seconds = Column(Integer, default=90)
    order = Column(Integer, default=1)
    priority_muscle = Column(Boolean, default=False)
    technique_notes = Column(String, nullable=True)
    common_mistakes = Column(String, nullable=True)

    day = relationship("WorkoutDay", back_populates="exercises")
