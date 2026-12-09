from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    age = Column(Integer, nullable=True)
    gender = Column(String, nullable=True)  # Male / Female
    height_cm = Column(Float, nullable=True)
    weight_kg = Column(Float, nullable=True)
    fitness_experience = Column(String, nullable=True)  # Beginner / Intermediate / Advanced
    primary_goal = Column(String, nullable=True)  # Muscle Gain / Fat Loss / Body Recomposition / Strength
    workout_location = Column(String, nullable=True)  # Gym / Home
    workout_days_per_week = Column(Integer, nullable=True)
    dietary_preference = Column(String, nullable=True)
    activity_level = Column(String, nullable=True)  # Sedentary / Light / Moderate / Active / Very Active
    bmi = Column(Float, nullable=True)
    bmr = Column(Float, nullable=True)
    tdee = Column(Float, nullable=True)
    profile_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
