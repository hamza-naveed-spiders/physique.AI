from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, func
from sqlalchemy.orm import relationship
from app.database import Base


class NutritionPlan(Base):
    __tablename__ = "nutrition_plans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    daily_calories = Column(Float, nullable=False)
    protein_g = Column(Float, nullable=False)
    carbs_g = Column(Float, nullable=False)
    fats_g = Column(Float, nullable=False)
    water_liters = Column(Float, default=3.0)
    created_at = Column(DateTime, server_default=func.now())

    meals = relationship("MealPlan", back_populates="nutrition_plan", cascade="all, delete-orphan")


class MealPlan(Base):
    __tablename__ = "meal_plans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nutrition_plan_id = Column(Integer, ForeignKey("nutrition_plans.id"), nullable=False, index=True)
    meal_type = Column(String, nullable=False)  # breakfast / lunch / pre_workout / post_workout / dinner / snack
    meal_name = Column(String, nullable=False)
    foods = Column(Text, nullable=True)  # JSON string
    calories = Column(Float, default=0)
    protein_g = Column(Float, default=0)
    carbs_g = Column(Float, default=0)
    fats_g = Column(Float, default=0)

    nutrition_plan = relationship("NutritionPlan", back_populates="meals")
