# PhysiqueAI – AI-Powered Body Analysis & Personal Fitness Coach

PhysiqueAI is a full-stack bodybuilding and personal fitness coaching web application with a **Red & Black** dark theme. It guides users through profile onboarding, 7-pose physique photography, AI Vision muscle analysis (with automatic demo fallback when no API key is configured), adaptive Push/Pull/Legs workout generation, interactive 3D exercise demonstrations, Pakistani-food-friendly nutrition planning, calorie burn calculations, progress tracking, and an AI fitness coach chatbot.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Recharts, Three.js (`@react-three/fiber`, `@react-three/drei`), Lucide Icons, Axios
- **Backend:** Python FastAPI, SQLAlchemy, SQLite (`physique_ai.db`), JWT Authentication (`python-jose` + `bcrypt`), Pydantic v2
- **AI Integration:** Google Gemini 2.0 Flash Vision & Text API via REST (`httpx`), with transparent Demo Mode fallback when `GEMINI_API_KEY` is omitted

## Project Structure

```text
F:\AI Project\
├── backend\
│   ├── .env.example
│   ├── requirements.txt
│   ├── uploads\                 # Uploaded pose & progress images
│   └── app\
│       ├── main.py              # FastAPI app, CORS, static /uploads, startup DB seed
│       ├── config.py            # Environment settings
│       ├── database.py          # SQLAlchemy SQLite setup
│       ├── seed.py              # Demo account & progress seed
│       ├── models\              # User, BodyScan, WorkoutPlan, NutritionPlan, Progress
│       ├── schemas\             # Pydantic request/response schemas
│       ├── routers\             # auth, users, body_scan, workout, nutrition, progress, calories, chatbot
│       ├── services\            # ai_service.py (Gemini + Demo), fitness_calculator.py
│       └── utils\               # auth.py (JWT & bcrypt)
└── frontend\
    ├── package.json
    ├── vite.config.js           # Proxies /api and /uploads to :8000
    ├── tailwind.config.js
    └── src\
        ├── App.jsx
        ├── contexts\AuthContext.jsx
        ├── services\api.js
        ├── components\          # Layout, Navbar, MuscleMap, ExerciseAnimation (3D), StatsCard
        └── pages\               # Landing, Login, Signup, Onboarding, Dashboard, BodyScan,
                                 # Analysis, WorkoutPlan, ExerciseLibrary, Nutrition,
                                 # CalorieCalculator, ProgressTracker, Chatbot, Profile
```

## Setup & Running Locally

### 1. Backend Setup

```powershell
cd "F:\AI Project\backend"
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Optionally edit .env and add your GEMINI_API_KEY
uvicorn app.main:app --reload --port 8000
```

Backend API runs at `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`).

### 2. Frontend Setup

```powershell
cd "F:\AI Project\frontend"
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Android and iOS Apps

The mobile projects use Capacitor and reuse the React frontend with the existing FastAPI backend.

1. Install Node.js 22 or newer. Android builds also need Android Studio and an Android SDK. Building or signing the iOS app requires macOS and Xcode.
2. Deploy the backend and copy `frontend/.env.mobile.example` to `frontend/.env.mobile`. Set `VITE_API_URL` to the HTTPS backend API URL ending in `/api` (for example, `https://your-service.onrender.com/api`). The `.env.mobile` file is ignored by Git.
3. From `frontend`, run `npm install` and then `npm run mobile:build` to build the web bundle and sync it into the native projects.
4. Run `npm run mobile:android` to open Android Studio. On a Mac, run `npm run mobile:ios` to open the Xcode project.

The Android and iOS platform folders are generated with Capacitor. If you need to recreate one, run `npx cap add android` or `npx cap add ios` from `frontend` after installing dependencies.

## Demo Account

A seeded demo account is created automatically on backend startup:

- **Email:** `demo@physiqueai.com`
- **Password:** `Demo@1234`

## Safety & Accuracy Notice

PhysiqueAI provides visual physique observations and general fitness guidance. Photographs cannot directly measure muscle strength, muscle activation, or exact body fat percentage, and the app is not a medical diagnostic tool.
