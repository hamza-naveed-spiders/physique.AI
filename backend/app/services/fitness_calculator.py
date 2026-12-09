from typing import Optional


def calculate_bmi(weight_kg: float, height_cm: float) -> float:
    """BMI = weight / (height_m)^2"""
    if height_cm <= 0:
        return 0.0
    height_m = height_cm / 100.0
    return round(weight_kg / (height_m ** 2), 1)


def calculate_bmr(weight_kg: float, height_cm: float, age: int, gender: str) -> float:
    """
    Mifflin-St Jeor equation:
    Male:   10 * weight + 6.25 * height - 5 * age + 5
    Female: 10 * weight + 6.25 * height - 5 * age - 161
    """
    base = 10 * weight_kg + 6.25 * height_cm - 5 * age
    if gender and gender.lower() == "female":
        return round(base - 161, 1)
    return round(base + 5, 1)


def calculate_tdee(bmr: float, activity_level: str) -> float:
    """TDEE = BMR * activity multiplier"""
    multipliers = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "very active": 1.9,
    }
    multiplier = multipliers.get(activity_level.lower() if activity_level else "sedentary", 1.2)
    return round(bmr * multiplier, 1)


def calculate_calories_burned(activity_type: str, duration_minutes: float, body_weight_kg: float, intensity: str = "moderate") -> dict:
    """
    Calories burned = MET * weight_kg * duration_hours
    MET values: Walking 3.5, Running 8.0, Cycling 6.0, Swimming 7.0,
                Weightlifting 5.0, HIIT 8.0, Sports 6.0
    """
    met_values = {
        "walking": 3.5,
        "running": 8.0,
        "cycling": 6.0,
        "swimming": 7.0,
        "weightlifting": 5.0,
        "hiit": 8.0,
        "sports": 6.0,
    }
    base_met = met_values.get(activity_type.lower(), 5.0)

    # Adjust MET based on intensity
    intensity_multipliers = {
        "low": 0.8,
        "moderate": 1.0,
        "high": 1.3,
    }
    intensity_mult = intensity_multipliers.get(intensity.lower(), 1.0)
    final_met = base_met * intensity_mult

    duration_hours = duration_minutes / 60.0
    calories = final_met * body_weight_kg * duration_hours
    return {
        "calories_burned": round(calories, 1),
        "met_value": round(final_met, 2),
    }


def calculate_macros(tdee: float, goal: str) -> dict:
    """
    Calculate macronutrient split based on fitness goal.
    Returns daily_calories, protein_g, carbs_g, fats_g
    """
    if not goal:
        goal = "muscle gain"

    goal_lower = goal.lower()

    if "fat loss" in goal_lower:
        calories = tdee - 500  # 500 calorie deficit
        protein_pct = 0.35
        carbs_pct = 0.35
        fats_pct = 0.30
    elif "muscle gain" in goal_lower:
        calories = tdee + 300  # 300 calorie surplus
        protein_pct = 0.30
        carbs_pct = 0.45
        fats_pct = 0.25
    elif "recomposition" in goal_lower or "body recomposition" in goal_lower:
        calories = tdee  # maintenance
        protein_pct = 0.35
        carbs_pct = 0.35
        fats_pct = 0.30
    elif "strength" in goal_lower:
        calories = tdee + 200  # slight surplus
        protein_pct = 0.30
        carbs_pct = 0.45
        fats_pct = 0.25
    else:
        calories = tdee
        protein_pct = 0.30
        carbs_pct = 0.40
        fats_pct = 0.30

    protein_g = round((calories * protein_pct) / 4, 1)  # 4 cal/g protein
    carbs_g = round((calories * carbs_pct) / 4, 1)  # 4 cal/g carbs
    fats_g = round((calories * fats_pct) / 9, 1)  # 9 cal/g fat

    return {
        "daily_calories": round(calories, 1),
        "protein_g": protein_g,
        "carbs_g": carbs_g,
        "fats_g": fats_g,
    }
