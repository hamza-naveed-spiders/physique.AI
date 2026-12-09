import json
import base64
import httpx
from typing import List, Optional, Dict, Any
from pathlib import Path
from app.config import settings


class AIService:
    GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

    @staticmethod
    def _has_api_key() -> bool:
        return bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip())

    @staticmethod
    async def _call_gemini(contents: list) -> str:
        url = f"{AIService.GEMINI_URL}?key={settings.GEMINI_API_KEY}"
        payload = {
            "contents": [{"parts": contents}],
            "generationConfig": {
                "temperature": 0.7,
                "maxOutputTokens": 8192,
            },
        }
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
            candidates = data.get("candidates", [])
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                if parts:
                    return parts[0].get("text", "")
        return ""

    @staticmethod
    def _extract_json(text: str) -> Any:
        """Extract JSON from text that may contain markdown code blocks."""
        text = text.strip()
        if "```json" in text:
            start = text.index("```json") + 7
            end = text.index("```", start)
            text = text[start:end].strip()
        elif "```" in text:
            start = text.index("```") + 3
            end = text.index("```", start)
            text = text[start:end].strip()
        return json.loads(text)

    @classmethod
    async def analyze_body_images(cls, image_paths: List[str], user_profile: dict) -> dict:
        if not cls._has_api_key():
            return {"is_demo": True, "analyses": cls._demo_muscle_analysis()}

        parts = []
        for img_path in image_paths:
            path = Path(img_path)
            if path.exists():
                with open(path, "rb") as f:
                    img_data = base64.b64encode(f.read()).decode("utf-8")
                suffix = path.suffix.lower()
                mime = "image/jpeg"
                if suffix == ".png":
                    mime = "image/png"
                elif suffix == ".webp":
                    mime = "image/webp"
                parts.append({"inlineData": {"mimeType": mime, "data": img_data}})

        prompt = f"""You are an expert fitness coach and body composition analyst. 
Analyze these bodybuilding pose images and provide a detailed muscle assessment.

User Profile:
- Age: {user_profile.get('age', 'Unknown')}
- Gender: {user_profile.get('gender', 'Unknown')}
- Height: {user_profile.get('height_cm', 'Unknown')} cm
- Weight: {user_profile.get('weight_kg', 'Unknown')} kg
- Experience: {user_profile.get('fitness_experience', 'Unknown')}
- Goal: {user_profile.get('primary_goal', 'Unknown')}

Analyze each visible muscle group and provide results in this EXACT JSON format:
{{
  "analyses": [
    {{
      "muscle_group": "Chest",
      "sub_group": "Upper Chest",
      "development_level": "Developing",
      "confidence_level": "High",
      "potential_imbalance": "Left side slightly less developed",
      "recommendation": "Focus on incline pressing movements",
      "training_priority": 3,
      "notes": "Good overall shape, needs more upper chest work"
    }}
  ]
}}

Analyze these muscle groups: Chest (Upper/Lower/Inner), Back (Lats/Upper Back/Lower Back/Traps), 
Shoulders (Front Delts/Side Delts/Rear Delts), Arms (Biceps/Triceps/Forearms), 
Legs (Quads/Hamstrings/Calves/Glutes), Core (Abs/Obliques).

development_level must be one of: "Needs Improvement", "Developing", "Well Developed"
confidence_level must be one of: "Low", "Medium", "High"
training_priority: 1 (lowest) to 5 (highest priority)

Return ONLY valid JSON."""

        parts.append({"text": prompt})

        try:
            response_text = await cls._call_gemini(parts)
            result = cls._extract_json(response_text)
            return {"is_demo": False, "analyses": result.get("analyses", [])}
        except Exception as e:
            print(f"Gemini API error: {e}")
            return {"is_demo": True, "analyses": cls._demo_muscle_analysis()}

    @classmethod
    async def generate_workout_plan(cls, muscle_analysis: list, user_profile: dict) -> dict:
        if not cls._has_api_key():
            return {"is_demo": True, "plan": cls._demo_workout_plan(user_profile)}

        analysis_text = json.dumps(muscle_analysis, indent=2)
        prompt = f"""You are an expert personal trainer. Based on the muscle analysis and user profile below, 
create a complete Push/Pull/Legs (PPL) workout plan.

Muscle Analysis:
{analysis_text}

User Profile:
- Experience: {user_profile.get('fitness_experience', 'Beginner')}
- Goal: {user_profile.get('primary_goal', 'Muscle Gain')}
- Location: {user_profile.get('workout_location', 'Gym')}
- Days per week: {user_profile.get('workout_days_per_week', 6)}

Create a 6-day PPL split. For muscles that need improvement (high training_priority), 
include extra volume and priority exercises.

Return ONLY valid JSON in this format:
{{
  "plan_type": "PPL",
  "days": [
    {{
      "day_name": "Day 1 - Push",
      "day_type": "Push",
      "day_number": 1,
      "exercises": [
        {{
          "exercise_name": "Barbell Bench Press",
          "target_muscle": "Chest",
          "sets": 4,
          "reps": "8-10",
          "rest_seconds": 120,
          "order": 1,
          "priority_muscle": true,
          "technique_notes": "Keep shoulder blades retracted, arch back slightly",
          "common_mistakes": "Flaring elbows too wide, bouncing bar off chest"
        }}
      ]
    }}
  ]
}}"""

        try:
            response_text = await cls._call_gemini([{"text": prompt}])
            result = cls._extract_json(response_text)
            return {"is_demo": False, "plan": result}
        except Exception as e:
            print(f"Gemini API error: {e}")
            return {"is_demo": True, "plan": cls._demo_workout_plan(user_profile)}

    @classmethod
    async def generate_nutrition_plan(cls, user_profile: dict) -> dict:
        if not cls._has_api_key():
            return {"is_demo": True, "plan": cls._demo_nutrition_plan(user_profile)}

        prompt = f"""You are an expert nutritionist. Create a detailed daily nutrition/meal plan for this user.
Make the plan Pakistani-food-friendly (include desi options alongside international ones).

User Profile:
- Age: {user_profile.get('age', 25)}
- Gender: {user_profile.get('gender', 'Male')}
- Weight: {user_profile.get('weight_kg', 75)} kg
- Height: {user_profile.get('height_cm', 175)} cm
- Goal: {user_profile.get('primary_goal', 'Muscle Gain')}
- Activity Level: {user_profile.get('activity_level', 'Moderate')}
- TDEE: {user_profile.get('tdee', 2500)} calories
- Dietary Preference: {user_profile.get('dietary_preference', 'No restrictions')}

Return ONLY valid JSON in this format:
{{
  "daily_calories": 2800,
  "protein_g": 180,
  "carbs_g": 320,
  "fats_g": 80,
  "water_liters": 3.5,
  "meals": [
    {{
      "meal_type": "breakfast",
      "meal_name": "High Protein Paratha Breakfast",
      "foods": "[{{\\"item\\": \\"Whole wheat paratha\\", \\"quantity\\": \\"2\\", \\"calories\\": 300}}, {{\\"item\\": \\"Eggs\\", \\"quantity\\": \\"3\\", \\"calories\\": 210}}]",
      "calories": 650,
      "protein_g": 40,
      "carbs_g": 60,
      "fats_g": 25
    }}
  ]
}}

Include meals for: breakfast, lunch, pre_workout, post_workout, dinner, snack."""

        try:
            response_text = await cls._call_gemini([{"text": prompt}])
            result = cls._extract_json(response_text)
            return {"is_demo": False, "plan": result}
        except Exception as e:
            print(f"Gemini API error: {e}")
            return {"is_demo": True, "plan": cls._demo_nutrition_plan(user_profile)}

    @classmethod
    async def chat_response(cls, message: str, user_context: dict) -> dict:
        if not cls._has_api_key():
            return {"is_demo": True, "response": cls._demo_chat_response(message)}

        context_text = json.dumps(user_context, indent=2)
        prompt = f"""You are PhysiqueAI, an expert AI fitness coach. You help users with workout plans, 
nutrition advice, body analysis, and general fitness guidance.

User Context:
{context_text}

User Message: {message}

Provide a helpful, encouraging, and knowledgeable response. Be specific with advice.
Keep responses concise but informative. Use a friendly, motivating tone."""

        try:
            response_text = await cls._call_gemini([{"text": prompt}])
            return {"is_demo": False, "response": response_text}
        except Exception as e:
            print(f"Gemini API error: {e}")
            return {"is_demo": True, "response": cls._demo_chat_response(message)}

    @staticmethod
    def _demo_muscle_analysis() -> list:
        return [
            {
                "muscle_group": "Chest",
                "sub_group": "Upper Chest",
                "development_level": "Developing",
                "confidence_level": "High",
                "potential_imbalance": "Slight left-right asymmetry noted",
                "recommendation": "Increase incline pressing volume; add 2 extra sets of incline dumbbell press",
                "training_priority": 4,
                "notes": "[DEMO] Good overall chest development. Upper chest could use more focused work with incline movements."
            },
            {
                "muscle_group": "Chest",
                "sub_group": "Lower Chest",
                "development_level": "Well Developed",
                "confidence_level": "High",
                "potential_imbalance": None,
                "recommendation": "Maintain current volume with flat and decline pressing",
                "training_priority": 2,
                "notes": "[DEMO] Strong lower chest development with good definition."
            },
            {
                "muscle_group": "Chest",
                "sub_group": "Inner Chest",
                "development_level": "Developing",
                "confidence_level": "Medium",
                "potential_imbalance": None,
                "recommendation": "Add cable crossovers and squeeze press variations",
                "training_priority": 3,
                "notes": "[DEMO] Inner chest separation could improve with focused contraction work."
            },
            {
                "muscle_group": "Back",
                "sub_group": "Lats",
                "development_level": "Developing",
                "confidence_level": "High",
                "potential_imbalance": "Right lat slightly more developed",
                "recommendation": "Focus on unilateral lat work; single-arm rows and pulldowns",
                "training_priority": 4,
                "notes": "[DEMO] Lat width is developing well but needs more thickness. V-taper potential is good."
            },
            {
                "muscle_group": "Back",
                "sub_group": "Upper Back",
                "development_level": "Needs Improvement",
                "confidence_level": "Medium",
                "potential_imbalance": None,
                "recommendation": "Add face pulls, reverse flyes, and barbell rows with focus on squeezing",
                "training_priority": 5,
                "notes": "[DEMO] Upper back and rhomboid area needs significant improvement for balanced physique."
            },
            {
                "muscle_group": "Back",
                "sub_group": "Lower Back",
                "development_level": "Developing",
                "confidence_level": "Medium",
                "potential_imbalance": None,
                "recommendation": "Include hyperextensions and good mornings for lower back strength",
                "training_priority": 3,
                "notes": "[DEMO] Adequate lower back development; continue deadlift variations."
            },
            {
                "muscle_group": "Back",
                "sub_group": "Traps",
                "development_level": "Developing",
                "confidence_level": "High",
                "potential_imbalance": None,
                "recommendation": "Add heavy shrugs and farmer's walks for trap development",
                "training_priority": 3,
                "notes": "[DEMO] Traps are proportional but could benefit from additional direct work."
            },
            {
                "muscle_group": "Shoulders",
                "sub_group": "Front Delts",
                "development_level": "Well Developed",
                "confidence_level": "High",
                "potential_imbalance": None,
                "recommendation": "Maintain current volume; front delts get enough work from pressing",
                "training_priority": 1,
                "notes": "[DEMO] Front delts are well developed from pressing movements."
            },
            {
                "muscle_group": "Shoulders",
                "sub_group": "Side Delts",
                "development_level": "Needs Improvement",
                "confidence_level": "High",
                "potential_imbalance": None,
                "recommendation": "Add 4-5 sets of lateral raises daily; use drop sets for intensity",
                "training_priority": 5,
                "notes": "[DEMO] Side delts need significant work for shoulder width and capped look."
            },
            {
                "muscle_group": "Shoulders",
                "sub_group": "Rear Delts",
                "development_level": "Needs Improvement",
                "confidence_level": "Medium",
                "potential_imbalance": "Rear delts lagging behind front delts",
                "recommendation": "Include face pulls and reverse pec deck 3-4x per week",
                "training_priority": 5,
                "notes": "[DEMO] Rear delts are noticeably underdeveloped compared to front delts."
            },
            {
                "muscle_group": "Arms",
                "sub_group": "Biceps",
                "development_level": "Developing",
                "confidence_level": "High",
                "potential_imbalance": "Right bicep peak slightly higher",
                "recommendation": "Focus on incline curls for long head and concentration curls for peak",
                "training_priority": 3,
                "notes": "[DEMO] Biceps show good development. Focus on peak and long head for fuller look."
            },
            {
                "muscle_group": "Arms",
                "sub_group": "Triceps",
                "development_level": "Developing",
                "confidence_level": "High",
                "potential_imbalance": None,
                "recommendation": "Emphasize overhead tricep extensions for long head development",
                "training_priority": 3,
                "notes": "[DEMO] Triceps are proportional. Long head could use more overhead extension work."
            },
            {
                "muscle_group": "Arms",
                "sub_group": "Forearms",
                "development_level": "Needs Improvement",
                "confidence_level": "Medium",
                "potential_imbalance": None,
                "recommendation": "Add wrist curls, reverse curls, and farmer's walks",
                "training_priority": 4,
                "notes": "[DEMO] Forearms are lagging relative to upper arm development."
            },
            {
                "muscle_group": "Legs",
                "sub_group": "Quads",
                "development_level": "Developing",
                "confidence_level": "Medium",
                "potential_imbalance": None,
                "recommendation": "Focus on squat depth and add leg extensions for quad sweep",
                "training_priority": 4,
                "notes": "[DEMO] Quad development is adequate but needs more sweep and teardrop definition."
            },
            {
                "muscle_group": "Legs",
                "sub_group": "Hamstrings",
                "development_level": "Needs Improvement",
                "confidence_level": "Medium",
                "potential_imbalance": "Slight quad-hamstring imbalance",
                "recommendation": "Add Romanian deadlifts and lying leg curls; focus on eccentric control",
                "training_priority": 5,
                "notes": "[DEMO] Hamstrings are underdeveloped relative to quads. Important for injury prevention."
            },
            {
                "muscle_group": "Legs",
                "sub_group": "Calves",
                "development_level": "Needs Improvement",
                "confidence_level": "High",
                "potential_imbalance": None,
                "recommendation": "Train calves daily with high reps (15-20) and full ROM",
                "training_priority": 4,
                "notes": "[DEMO] Calves are a common weak point. Daily training with slow eccentrics recommended."
            },
            {
                "muscle_group": "Legs",
                "sub_group": "Glutes",
                "development_level": "Developing",
                "confidence_level": "Medium",
                "potential_imbalance": None,
                "recommendation": "Include hip thrusts and deep squats for glute activation",
                "training_priority": 3,
                "notes": "[DEMO] Glute development is proportional but could improve with dedicated work."
            },
            {
                "muscle_group": "Core",
                "sub_group": "Abs",
                "development_level": "Developing",
                "confidence_level": "Medium",
                "potential_imbalance": None,
                "recommendation": "Add weighted ab work: cable crunches, hanging leg raises",
                "training_priority": 3,
                "notes": "[DEMO] Abdominal definition present but could improve with lower body fat and direct training."
            },
            {
                "muscle_group": "Core",
                "sub_group": "Obliques",
                "development_level": "Developing",
                "confidence_level": "Low",
                "potential_imbalance": None,
                "recommendation": "Include woodchops and side planks for oblique development",
                "training_priority": 2,
                "notes": "[DEMO] Obliques are adequately developed. Avoid excessive direct work to maintain V-taper."
            },
        ]

    @staticmethod
    def _demo_workout_plan(user_profile: dict) -> dict:
        location = user_profile.get("workout_location", "Gym")
        is_gym = location.lower() == "gym"

        return {
            "plan_type": "PPL",
            "days": [
                {
                    "day_name": "Day 1 - Push (Chest/Shoulders/Triceps)",
                    "day_type": "Push",
                    "day_number": 1,
                    "exercises": [
                        {"exercise_name": "Barbell Bench Press" if is_gym else "Push-Ups (Weighted)", "target_muscle": "Chest", "sets": 4, "reps": "8-10", "rest_seconds": 120, "order": 1, "priority_muscle": True, "technique_notes": "Retract shoulder blades, slight arch in back, feet flat on floor", "common_mistakes": "Flaring elbows past 45 degrees, bouncing bar off chest"},
                        {"exercise_name": "Incline Dumbbell Press" if is_gym else "Incline Push-Ups", "target_muscle": "Upper Chest", "sets": 4, "reps": "10-12", "rest_seconds": 90, "order": 2, "priority_muscle": True, "technique_notes": "30-degree incline, squeeze at the top", "common_mistakes": "Using too steep an incline, turning it into a shoulder press"},
                        {"exercise_name": "Cable Crossovers" if is_gym else "Resistance Band Flyes", "target_muscle": "Inner Chest", "sets": 3, "reps": "12-15", "rest_seconds": 60, "order": 3, "priority_muscle": False, "technique_notes": "Focus on the squeeze at peak contraction", "common_mistakes": "Using too much weight, losing control"},
                        {"exercise_name": "Lateral Raises", "target_muscle": "Side Delts", "sets": 5, "reps": "15-20", "rest_seconds": 45, "order": 4, "priority_muscle": True, "technique_notes": "Lead with elbows, slight forward lean, control the negative", "common_mistakes": "Swinging weights, shrugging traps"},
                        {"exercise_name": "Overhead Press" if is_gym else "Pike Push-Ups", "target_muscle": "Shoulders", "sets": 3, "reps": "8-10", "rest_seconds": 90, "order": 5, "priority_muscle": False, "technique_notes": "Brace core, press in slight arc around face", "common_mistakes": "Excessive back lean, flaring ribs"},
                        {"exercise_name": "Tricep Pushdowns" if is_gym else "Diamond Push-Ups", "target_muscle": "Triceps", "sets": 3, "reps": "12-15", "rest_seconds": 60, "order": 6, "priority_muscle": False, "technique_notes": "Keep elbows pinned to sides, full extension", "common_mistakes": "Using momentum, elbows flaring out"},
                        {"exercise_name": "Overhead Tricep Extension", "target_muscle": "Triceps Long Head", "sets": 3, "reps": "12-15", "rest_seconds": 60, "order": 7, "priority_muscle": False, "technique_notes": "Full stretch at bottom, keep elbows pointing forward", "common_mistakes": "Elbows flaring, cutting range of motion short"},
                    ]
                },
                {
                    "day_name": "Day 2 - Pull (Back/Biceps/Rear Delts)",
                    "day_type": "Pull",
                    "day_number": 2,
                    "exercises": [
                        {"exercise_name": "Barbell Rows" if is_gym else "Inverted Rows", "target_muscle": "Upper Back", "sets": 4, "reps": "8-10", "rest_seconds": 120, "order": 1, "priority_muscle": True, "technique_notes": "Pull to lower chest, squeeze shoulder blades", "common_mistakes": "Using too much momentum, rounding lower back"},
                        {"exercise_name": "Lat Pulldowns" if is_gym else "Pull-Ups", "target_muscle": "Lats", "sets": 4, "reps": "10-12", "rest_seconds": 90, "order": 2, "priority_muscle": True, "technique_notes": "Wide grip, pull to upper chest, lean back slightly", "common_mistakes": "Pulling behind neck, using momentum"},
                        {"exercise_name": "Seated Cable Row" if is_gym else "Resistance Band Rows", "target_muscle": "Mid Back", "sets": 3, "reps": "10-12", "rest_seconds": 90, "order": 3, "priority_muscle": False, "technique_notes": "Squeeze at contraction, control the eccentric", "common_mistakes": "Rounding back, using too much body English"},
                        {"exercise_name": "Face Pulls" if is_gym else "Band Face Pulls", "target_muscle": "Rear Delts", "sets": 4, "reps": "15-20", "rest_seconds": 45, "order": 4, "priority_muscle": True, "technique_notes": "Pull to forehead level, externally rotate at peak", "common_mistakes": "Using too much weight, turning it into a row"},
                        {"exercise_name": "Barbell Curls", "target_muscle": "Biceps", "sets": 3, "reps": "10-12", "rest_seconds": 60, "order": 5, "priority_muscle": False, "technique_notes": "Keep elbows fixed, controlled tempo", "common_mistakes": "Swinging body, cutting ROM short"},
                        {"exercise_name": "Incline Dumbbell Curls" if is_gym else "Concentration Curls", "target_muscle": "Biceps Long Head", "sets": 3, "reps": "12-15", "rest_seconds": 60, "order": 6, "priority_muscle": False, "technique_notes": "Full stretch at bottom, supinate at top", "common_mistakes": "Lifting elbows, using momentum"},
                        {"exercise_name": "Reverse Curls", "target_muscle": "Forearms", "sets": 3, "reps": "15-20", "rest_seconds": 45, "order": 7, "priority_muscle": True, "technique_notes": "Overhand grip, controlled movement throughout", "common_mistakes": "Using wrist momentum, too heavy weight"},
                    ]
                },
                {
                    "day_name": "Day 3 - Legs (Quads/Hams/Calves/Glutes)",
                    "day_type": "Legs",
                    "day_number": 3,
                    "exercises": [
                        {"exercise_name": "Barbell Squats" if is_gym else "Bulgarian Split Squats", "target_muscle": "Quads", "sets": 4, "reps": "8-10", "rest_seconds": 150, "order": 1, "priority_muscle": True, "technique_notes": "Break at hips and knees simultaneously, hit parallel or below", "common_mistakes": "Knees caving in, cutting depth, forward lean"},
                        {"exercise_name": "Romanian Deadlifts", "target_muscle": "Hamstrings", "sets": 4, "reps": "10-12", "rest_seconds": 120, "order": 2, "priority_muscle": True, "technique_notes": "Hinge at hips, keep bar close to legs, feel stretch in hamstrings", "common_mistakes": "Rounding lower back, bending knees too much"},
                        {"exercise_name": "Leg Press" if is_gym else "Goblet Squats", "target_muscle": "Quads/Glutes", "sets": 3, "reps": "12-15", "rest_seconds": 90, "order": 3, "priority_muscle": False, "technique_notes": "Feet shoulder-width, don't lock knees at top", "common_mistakes": "Lifting hips off seat, too narrow foot placement"},
                        {"exercise_name": "Lying Leg Curls" if is_gym else "Nordic Curls", "target_muscle": "Hamstrings", "sets": 4, "reps": "12-15", "rest_seconds": 60, "order": 4, "priority_muscle": True, "technique_notes": "Squeeze at top, slow eccentric (3 seconds)", "common_mistakes": "Using momentum, lifting hips"},
                        {"exercise_name": "Hip Thrusts", "target_muscle": "Glutes", "sets": 3, "reps": "12-15", "rest_seconds": 90, "order": 5, "priority_muscle": False, "technique_notes": "Squeeze glutes hard at top, posterior pelvic tilt", "common_mistakes": "Hyperextending lower back, not squeezing at top"},
                        {"exercise_name": "Standing Calf Raises" if is_gym else "Single-Leg Calf Raises", "target_muscle": "Calves", "sets": 5, "reps": "15-20", "rest_seconds": 45, "order": 6, "priority_muscle": True, "technique_notes": "Full stretch at bottom, pause at top, slow eccentric", "common_mistakes": "Bouncing, cutting range of motion"},
                    ]
                },
                {
                    "day_name": "Day 4 - Push (Volume)",
                    "day_type": "Push",
                    "day_number": 4,
                    "exercises": [
                        {"exercise_name": "Dumbbell Bench Press" if is_gym else "Push-Up Variations", "target_muscle": "Chest", "sets": 4, "reps": "10-12", "rest_seconds": 90, "order": 1, "priority_muscle": True, "technique_notes": "Deep stretch at bottom, squeeze at top", "common_mistakes": "Not going deep enough, uneven pressing"},
                        {"exercise_name": "Incline Cable Flyes" if is_gym else "Incline Resistance Band Flyes", "target_muscle": "Upper Chest", "sets": 4, "reps": "12-15", "rest_seconds": 60, "order": 2, "priority_muscle": True, "technique_notes": "Slight bend in elbows, focus on stretch and squeeze", "common_mistakes": "Straightening arms completely, too heavy"},
                        {"exercise_name": "Machine Lateral Raises" if is_gym else "Resistance Band Lateral Raises", "target_muscle": "Side Delts", "sets": 5, "reps": "15-20", "rest_seconds": 45, "order": 3, "priority_muscle": True, "technique_notes": "Drop sets on last 2 sets for extra intensity", "common_mistakes": "Using traps instead of side delts"},
                        {"exercise_name": "Arnold Press" if is_gym else "Seated Dumbbell Press", "target_muscle": "Shoulders", "sets": 3, "reps": "10-12", "rest_seconds": 90, "order": 4, "priority_muscle": False, "technique_notes": "Rotate from palms facing you to facing forward", "common_mistakes": "Rushing the rotation, excessive back lean"},
                        {"exercise_name": "Skull Crushers" if is_gym else "Close-Grip Push-Ups", "target_muscle": "Triceps", "sets": 3, "reps": "10-12", "rest_seconds": 60, "order": 5, "priority_muscle": False, "technique_notes": "Lower to forehead, keep elbows fixed", "common_mistakes": "Flaring elbows, lowering to wrong position"},
                        {"exercise_name": "Tricep Dips" if is_gym else "Bench Dips", "target_muscle": "Triceps", "sets": 3, "reps": "10-15", "rest_seconds": 60, "order": 6, "priority_muscle": False, "technique_notes": "Upright torso to target triceps, controlled descent", "common_mistakes": "Leaning too far forward, dropping too fast"},
                    ]
                },
                {
                    "day_name": "Day 5 - Pull (Volume)",
                    "day_type": "Pull",
                    "day_number": 5,
                    "exercises": [
                        {"exercise_name": "Deadlifts" if is_gym else "Single-Leg RDLs", "target_muscle": "Back/Posterior Chain", "sets": 4, "reps": "5-6", "rest_seconds": 180, "order": 1, "priority_muscle": True, "technique_notes": "Brace core, push floor away, lockout with glutes", "common_mistakes": "Rounding back, hitching the lockout"},
                        {"exercise_name": "Single-Arm Dumbbell Rows", "target_muscle": "Lats", "sets": 3, "reps": "10-12", "rest_seconds": 60, "order": 2, "priority_muscle": True, "technique_notes": "Pull to hip, full stretch at bottom", "common_mistakes": "Rotating torso, using momentum"},
                        {"exercise_name": "Close-Grip Pulldowns" if is_gym else "Chin-Ups", "target_muscle": "Lats/Biceps", "sets": 3, "reps": "10-12", "rest_seconds": 90, "order": 3, "priority_muscle": False, "technique_notes": "Supinated or neutral grip, squeeze at bottom", "common_mistakes": "Leaning too far back, not full ROM"},
                        {"exercise_name": "Reverse Pec Deck" if is_gym else "Band Pull-Aparts", "target_muscle": "Rear Delts", "sets": 4, "reps": "15-20", "rest_seconds": 45, "order": 4, "priority_muscle": True, "technique_notes": "Lead with elbows, squeeze at peak contraction", "common_mistakes": "Using too much weight, traps taking over"},
                        {"exercise_name": "Hammer Curls", "target_muscle": "Biceps/Brachialis", "sets": 3, "reps": "12-15", "rest_seconds": 60, "order": 5, "priority_muscle": False, "technique_notes": "Neutral grip, slow eccentric", "common_mistakes": "Swinging body, alternating instead of strict"},
                        {"exercise_name": "Farmer's Walks" if is_gym else "Dead Hangs", "target_muscle": "Forearms/Traps", "sets": 3, "reps": "40 seconds", "rest_seconds": 60, "order": 6, "priority_muscle": True, "technique_notes": "Heavy weight, tight grip, stand tall", "common_mistakes": "Letting grip slide, hunching shoulders"},
                    ]
                },
                {
                    "day_name": "Day 6 - Legs (Volume)",
                    "day_type": "Legs",
                    "day_number": 6,
                    "exercises": [
                        {"exercise_name": "Front Squats" if is_gym else "Pistol Squats", "target_muscle": "Quads", "sets": 4, "reps": "8-10", "rest_seconds": 120, "order": 1, "priority_muscle": True, "technique_notes": "Upright torso, elbows high, hit depth", "common_mistakes": "Dropping elbows, forward lean"},
                        {"exercise_name": "Leg Extensions" if is_gym else "Sissy Squats", "target_muscle": "Quads", "sets": 3, "reps": "15-20", "rest_seconds": 60, "order": 2, "priority_muscle": True, "technique_notes": "Squeeze at top for 2 seconds, control the negative", "common_mistakes": "Using momentum, not full extension"},
                        {"exercise_name": "Stiff-Leg Deadlifts", "target_muscle": "Hamstrings", "sets": 3, "reps": "10-12", "rest_seconds": 90, "order": 3, "priority_muscle": True, "technique_notes": "Keep legs nearly straight, feel deep hamstring stretch", "common_mistakes": "Rounding back, bending knees too much"},
                        {"exercise_name": "Walking Lunges", "target_muscle": "Quads/Glutes", "sets": 3, "reps": "12 each leg", "rest_seconds": 90, "order": 4, "priority_muscle": False, "technique_notes": "Long strides for glutes, short for quads", "common_mistakes": "Knee going past toe, losing balance"},
                        {"exercise_name": "Seated Calf Raises" if is_gym else "Elevated Calf Raises", "target_muscle": "Calves (Soleus)", "sets": 4, "reps": "20-25", "rest_seconds": 45, "order": 5, "priority_muscle": True, "technique_notes": "Slow and controlled, full ROM, pause at stretch", "common_mistakes": "Bouncing, partial reps"},
                        {"exercise_name": "Hanging Leg Raises" if is_gym else "Lying Leg Raises", "target_muscle": "Abs", "sets": 3, "reps": "15-20", "rest_seconds": 45, "order": 6, "priority_muscle": False, "technique_notes": "Control the swing, curl pelvis up", "common_mistakes": "Using momentum, hip flexor dominant"},
                    ]
                },
            ]
        }

    @staticmethod
    def _demo_nutrition_plan(user_profile: dict) -> dict:
        tdee = user_profile.get("tdee", 2500)
        goal = user_profile.get("primary_goal", "Muscle Gain")

        if "fat loss" in goal.lower():
            daily_cal = round(tdee - 500)
        elif "muscle gain" in goal.lower():
            daily_cal = round(tdee + 300)
        else:
            daily_cal = round(tdee)

        protein_g = round(daily_cal * 0.30 / 4)
        carbs_g = round(daily_cal * 0.45 / 4)
        fats_g = round(daily_cal * 0.25 / 9)

        return {
            "daily_calories": daily_cal,
            "protein_g": protein_g,
            "carbs_g": carbs_g,
            "fats_g": fats_g,
            "water_liters": 3.5,
            "meals": [
                {
                    "meal_type": "breakfast",
                    "meal_name": "[DEMO] High Protein Paratha Breakfast",
                    "foods": json.dumps([
                        {"item": "Whole Wheat Paratha", "quantity": "2 pieces", "calories": 300},
                        {"item": "Boiled Eggs", "quantity": "3 whole", "calories": 210},
                        {"item": "Lassi (Low Sugar)", "quantity": "1 glass", "calories": 120},
                        {"item": "Mixed Nuts", "quantity": "1 handful", "calories": 100}
                    ]),
                    "calories": round(daily_cal * 0.25),
                    "protein_g": round(protein_g * 0.25),
                    "carbs_g": round(carbs_g * 0.25),
                    "fats_g": round(fats_g * 0.25),
                },
                {
                    "meal_type": "lunch",
                    "meal_name": "[DEMO] Chicken Karahi with Brown Rice",
                    "foods": json.dumps([
                        {"item": "Chicken Karahi (Lean)", "quantity": "200g chicken", "calories": 350},
                        {"item": "Brown Rice", "quantity": "1.5 cups cooked", "calories": 220},
                        {"item": "Raita", "quantity": "1 bowl", "calories": 80},
                        {"item": "Salad (Kachumber)", "quantity": "1 plate", "calories": 50}
                    ]),
                    "calories": round(daily_cal * 0.25),
                    "protein_g": round(protein_g * 0.30),
                    "carbs_g": round(carbs_g * 0.25),
                    "fats_g": round(fats_g * 0.25),
                },
                {
                    "meal_type": "pre_workout",
                    "meal_name": "[DEMO] Energy Boost Snack",
                    "foods": json.dumps([
                        {"item": "Banana", "quantity": "1 large", "calories": 110},
                        {"item": "Peanut Butter", "quantity": "1 tbsp", "calories": 95},
                        {"item": "Whole Wheat Bread", "quantity": "1 slice", "calories": 80},
                        {"item": "Black Coffee", "quantity": "1 cup", "calories": 5}
                    ]),
                    "calories": round(daily_cal * 0.10),
                    "protein_g": round(protein_g * 0.10),
                    "carbs_g": round(carbs_g * 0.15),
                    "fats_g": round(fats_g * 0.10),
                },
                {
                    "meal_type": "post_workout",
                    "meal_name": "[DEMO] Recovery Shake & Dates",
                    "foods": json.dumps([
                        {"item": "Whey Protein Shake", "quantity": "1 scoop with milk", "calories": 250},
                        {"item": "Dates (Khajoor)", "quantity": "3 pieces", "calories": 70},
                        {"item": "Banana", "quantity": "1 medium", "calories": 90}
                    ]),
                    "calories": round(daily_cal * 0.12),
                    "protein_g": round(protein_g * 0.20),
                    "carbs_g": round(carbs_g * 0.15),
                    "fats_g": round(fats_g * 0.05),
                },
                {
                    "meal_type": "dinner",
                    "meal_name": "[DEMO] Beef Nihari with Naan",
                    "foods": json.dumps([
                        {"item": "Beef Nihari (Lean cuts)", "quantity": "200g meat", "calories": 380},
                        {"item": "Whole Wheat Naan", "quantity": "1 piece", "calories": 180},
                        {"item": "Mixed Vegetable Sabzi", "quantity": "1 bowl", "calories": 100},
                        {"item": "Dahi (Yogurt)", "quantity": "1 cup", "calories": 60}
                    ]),
                    "calories": round(daily_cal * 0.23),
                    "protein_g": round(protein_g * 0.25),
                    "carbs_g": round(carbs_g * 0.15),
                    "fats_g": round(fats_g * 0.35),
                },
                {
                    "meal_type": "snack",
                    "meal_name": "[DEMO] Evening Chana Chaat",
                    "foods": json.dumps([
                        {"item": "Chickpea Chaat", "quantity": "1 bowl", "calories": 150},
                        {"item": "Greek Yogurt", "quantity": "100g", "calories": 60},
                        {"item": "Green Tea", "quantity": "1 cup", "calories": 2}
                    ]),
                    "calories": round(daily_cal * 0.05),
                    "protein_g": round(protein_g * 0.10),
                    "carbs_g": round(carbs_g * 0.05),
                    "fats_g": round(fats_g * 0.05),
                },
            ]
        }

    @staticmethod
    def _demo_chat_response(message: str) -> str:
        message_lower = message.lower()

        if any(word in message_lower for word in ["workout", "exercise", "training", "gym"]):
            return (
                "[DEMO MODE - No Gemini API Key configured]\n\n"
                "Great question about training! Here are some general tips:\n\n"
                "1. **Progressive Overload** is key - gradually increase weight, reps, or sets over time.\n"
                "2. **Compound movements** (squats, deadlifts, bench press, rows) should form the foundation of your program.\n"
                "3. **Rest and recovery** are just as important as the workout itself - aim for 7-9 hours of sleep.\n"
                "4. **Consistency** beats perfection - showing up regularly matters more than having the perfect program.\n\n"
                "To get personalized AI-powered advice, add your Gemini API key in the settings!"
            )
        elif any(word in message_lower for word in ["diet", "food", "nutrition", "eat", "meal", "calories", "protein"]):
            return (
                "[DEMO MODE - No Gemini API Key configured]\n\n"
                "Great question about nutrition! Here are some key principles:\n\n"
                "1. **Protein** is essential - aim for 1.6-2.2g per kg of body weight daily.\n"
                "2. **Caloric balance** determines weight change - surplus for muscle gain, deficit for fat loss.\n"
                "3. **Meal timing** around workouts can help - protein + carbs within 2 hours post-workout.\n"
                "4. **Hydration** - drink at least 3-4 liters of water daily, more during training.\n"
                "5. **Desi food** can absolutely support your fitness goals - chicken, dal, eggs, paneer are excellent protein sources!\n\n"
                "To get personalized AI-powered nutrition advice, add your Gemini API key in the settings!"
            )
        elif any(word in message_lower for word in ["body", "muscle", "scan", "analysis", "physique"]):
            return (
                "[DEMO MODE - No Gemini API Key configured]\n\n"
                "Body analysis is a core feature of PhysiqueAI! Here's how it works:\n\n"
                "1. **Upload photos** in standard bodybuilding poses (front/back double biceps, side chest, etc.)\n"
                "2. **AI analyzes** each muscle group for development, imbalances, and priorities\n"
                "3. **Get a personalized** workout plan targeting your weak points\n\n"
                "Common areas that need work for most people:\n"
                "- Rear delts and upper back (from too much pressing)\n"
                "- Hamstrings (from quad-dominant training)\n"
                "- Calves (genetically stubborn for many)\n\n"
                "To enable real AI-powered body analysis, add your Gemini API key in the settings!"
            )
        else:
            return (
                "[DEMO MODE - No Gemini API Key configured]\n\n"
                "Hey there! I'm PhysiqueAI, your personal fitness coach. 💪\n\n"
                "I can help you with:\n"
                "- 🏋️ **Workout plans** tailored to your body analysis\n"
                "- 🍗 **Nutrition advice** with Pakistani-food-friendly options\n"
                "- 📊 **Body analysis** from your physique photos\n"
                "- 📈 **Progress tracking** to keep you motivated\n"
                "- 🔥 **Calorie calculations** for different activities\n\n"
                "Ask me anything about fitness, nutrition, or your training!\n\n"
                "To enable full AI-powered responses, add your Gemini API key in the settings!"
            )
