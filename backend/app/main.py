from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy import text

from app.config import settings
from app.database import engine, Base, SessionLocal
from app.seed import seed_demo_user
from app.models import (  # noqa: F401 - ensure all models are registered
    User,
    BodyScan,
    BodyScanImage,
    MuscleAnalysis,
    WorkoutPlan,
    WorkoutDay,
    WorkoutExercise,
    NutritionPlan,
    MealPlan,
    ProgressEntry,
    WorkoutLog,
    DailyLog,
)
from app.routers import (
    auth,
    users,
    body_scan,
    workout,
    nutrition,
    progress,
    calories,
    chatbot,
)

# Ensure uploads directory exists
upload_path = Path(settings.UPLOAD_DIR)
upload_path.mkdir(parents=True, exist_ok=True)

app = FastAPI(
    title="PhysiqueAI API",
    description="AI-Powered Body Analysis & Personal Fitness Coach API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    # Multiple Vercel instances can start at once. Serialize schema creation
    # so PostgreSQL does not receive concurrent CREATE TABLE statements.
    with engine.begin() as connection:
        if engine.dialect.name == "postgresql":
            connection.execute(
                text("SELECT pg_advisory_xact_lock(:lock_id)"),
                {"lock_id": 8675309},
            )
        Base.metadata.create_all(bind=connection)

    db = SessionLocal()
    try:
        if settings.SEED_DEMO_DATA:
            seed_demo_user(db)
    finally:
        db.close()


# Static file serving for uploaded physique and progress images
app.mount("/uploads", StaticFiles(directory=str(upload_path)), name="uploads")

# Include API routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(body_scan.router)
app.include_router(workout.router)
app.include_router(nutrition.router)
app.include_router(progress.router)
app.include_router(calories.router)
app.include_router(chatbot.router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "PhysiqueAI API",
        "ai_configured": bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip()),
    }


# Serve built React frontend in production if frontend/dist exists
frontend_dist = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if frontend_dist.exists():
    assets_dir = frontend_dist / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        candidate = frontend_dist / full_path
        if full_path and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(frontend_dist / "index.html"))
