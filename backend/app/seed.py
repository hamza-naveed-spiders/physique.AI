from datetime import date, timedelta
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.progress import ProgressEntry, DailyLog
from app.utils.auth import hash_password
from app.services.fitness_calculator import calculate_bmi, calculate_bmr, calculate_tdee


def seed_demo_user(db: Session) -> None:
    """Create a sample demo user with progress data if it doesn't already exist."""
    demo_email = "demo@physiqueai.com"
    existing = db.query(User).filter(User.email == demo_email).first()
    if existing:
        return

    weight = 74.0
    height = 176.0
    age = 23
    gender = "Male"
    activity = "Moderate"

    bmi = calculate_bmi(weight, height)
    bmr = calculate_bmr(weight, height, age, gender)
    tdee = calculate_tdee(bmr, activity)

    demo_user = User(
        email=demo_email,
        password_hash=hash_password("Demo@1234"),
        full_name="Hamza Khan (Demo)",
        age=age,
        gender=gender,
        height_cm=height,
        weight_kg=weight,
        fitness_experience="Intermediate",
        primary_goal="Muscle Gain",
        workout_location="Gym",
        workout_days_per_week=6,
        dietary_preference="No Restrictions (Halal / Pakistani)",
        activity_level=activity,
        bmi=bmi,
        bmr=bmr,
        tdee=tdee,
        profile_completed=True,
    )
    db.add(demo_user)
    db.commit()
    db.refresh(demo_user)

    # Seed 4 weeks of sample progress entries
    today = date.today()
    sample_weights = [72.4, 72.9, 73.5, 74.0]
    for i, w in enumerate(sample_weights):
        entry_date = today - timedelta(days=(3 - i) * 7)
        db.add(
            ProgressEntry(
                user_id=demo_user.id,
                date=entry_date,
                weight_kg=w,
                chest_cm=100 + i * 0.5,
                waist_cm=80.5 - i * 0.2,
                arms_cm=36.0 + i * 0.3,
                thighs_cm=57.0 + i * 0.4,
                notes=f"Week {i + 1} check-in: consistent progressive overload.",
            )
        )
        db.add(
            DailyLog(
                user_id=demo_user.id,
                date=entry_date,
                calories_consumed=2850,
                protein_consumed=165,
                water_consumed=3.5,
                workout_completed=True,
            )
        )
    db.commit()
