from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import date
from pathlib import Path
import os
import uuid
from app.database import get_db
from app.models.user import User
from app.models.body_scan import BodyScan, BodyScanImage, MuscleAnalysis
from app.schemas.body_scan import BodyScanResponse, MuscleAnalysisResponse, BodyScanImageResponse
from app.utils.auth import get_current_user
from app.services.ai_service import AIService
from app.config import settings

router = APIRouter(prefix="/api/body-scan", tags=["Body Scan"])

VALID_POSE_TYPES = [
    "front_double_biceps", "back_double_biceps", "side_chest",
    "side_triceps", "front_relaxed", "back_relaxed", "front_thigh"
]


@router.post("/upload")
async def upload_pose_image(
    pose_type: str = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if pose_type not in VALID_POSE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid pose type. Must be one of: {', '.join(VALID_POSE_TYPES)}"
        )

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image"
        )

    # Find or create a pending scan
    scan = db.query(BodyScan).filter(
        BodyScan.user_id == current_user.id,
        BodyScan.status == "pending",
    ).first()

    if not scan:
        scan = BodyScan(
            user_id=current_user.id,
            scan_date=date.today(),
            status="pending",
        )
        db.add(scan)
        db.commit()
        db.refresh(scan)

    # Save the image
    user_upload_dir = Path(settings.UPLOAD_DIR) / str(current_user.id)
    user_upload_dir.mkdir(parents=True, exist_ok=True)

    file_ext = Path(file.filename).suffix if file.filename else ".jpg"
    filename = f"{pose_type}_{uuid.uuid4().hex[:8]}{file_ext}"
    file_path = user_upload_dir / filename

    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    # Normalize relative URL path for static serving
    relative_path = f"uploads/{current_user.id}/{filename}"

    # Check if this pose type already exists for this scan and replace
    existing_image = db.query(BodyScanImage).filter(
        BodyScanImage.scan_id == scan.id,
        BodyScanImage.pose_type == pose_type,
    ).first()

    if existing_image:
        old_path = Path(existing_image.image_path)
        if old_path.exists():
            old_path.unlink()
        existing_image.image_path = relative_path
        db.commit()
        db.refresh(existing_image)
        image_record = existing_image
    else:
        image_record = BodyScanImage(
            scan_id=scan.id,
            pose_type=pose_type,
            image_path=relative_path,
        )
        db.add(image_record)
        db.commit()
        db.refresh(image_record)

    return {
        "message": "Image uploaded successfully",
        "scan_id": scan.id,
        "image": BodyScanImageResponse.model_validate(image_record),
        "total_images": db.query(BodyScanImage).filter(BodyScanImage.scan_id == scan.id).count(),
    }


@router.post("/start")
async def start_analysis(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = db.query(BodyScan).filter(
        BodyScan.user_id == current_user.id,
        BodyScan.status == "pending",
    ).first()

    if not scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No pending scan found. Please upload images first."
        )

    images = db.query(BodyScanImage).filter(BodyScanImage.scan_id == scan.id).all()
    if not images:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No images uploaded for this scan. Please upload at least one pose image."
        )

    scan.status = "analyzing"
    db.commit()

    image_paths = [img.image_path for img in images]
    user_profile = {
        "age": current_user.age,
        "gender": current_user.gender,
        "height_cm": current_user.height_cm,
        "weight_kg": current_user.weight_kg,
        "fitness_experience": current_user.fitness_experience,
        "primary_goal": current_user.primary_goal,
    }

    try:
        result = await AIService.analyze_body_images(image_paths, user_profile)

        # Clear old analyses
        db.query(MuscleAnalysis).filter(MuscleAnalysis.scan_id == scan.id).delete()

        for analysis_data in result.get("analyses", []):
            muscle_analysis = MuscleAnalysis(
                scan_id=scan.id,
                muscle_group=analysis_data.get("muscle_group", "Unknown"),
                sub_group=analysis_data.get("sub_group"),
                development_level=analysis_data.get("development_level", "Developing"),
                confidence_level=analysis_data.get("confidence_level", "Medium"),
                potential_imbalance=analysis_data.get("potential_imbalance"),
                recommendation=analysis_data.get("recommendation"),
                training_priority=analysis_data.get("training_priority", 3),
                notes=analysis_data.get("notes"),
            )
            db.add(muscle_analysis)

        scan.status = "completed"
        scan.is_demo_mode = result.get("is_demo", False)
        db.commit()
        db.refresh(scan)

        return BodyScanResponse.model_validate(scan)

    except Exception as e:
        scan.status = "failed"
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )


@router.get("/results/{scan_id}", response_model=BodyScanResponse)
def get_scan_results(
    scan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = db.query(BodyScan).filter(
        BodyScan.id == scan_id,
        BodyScan.user_id == current_user.id,
    ).first()

    if not scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scan not found"
        )

    return BodyScanResponse.model_validate(scan)


@router.get("/pending")
def get_pending_scan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = db.query(BodyScan).filter(
        BodyScan.user_id == current_user.id,
        BodyScan.status == "pending",
    ).order_by(BodyScan.created_at.desc()).first()

    if not scan:
        return {"scan_id": None, "images": []}

    return BodyScanResponse.model_validate(scan)


@router.get("/latest", response_model=BodyScanResponse)
def get_latest_scan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = db.query(BodyScan).filter(
        BodyScan.user_id == current_user.id,
        BodyScan.status == "completed",
    ).order_by(BodyScan.created_at.desc()).first()

    if not scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No completed scans found"
        )

    return BodyScanResponse.model_validate(scan)


@router.get("/history")
def get_scan_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scans = db.query(BodyScan).filter(
        BodyScan.user_id == current_user.id,
    ).order_by(BodyScan.created_at.desc()).all()

    return [BodyScanResponse.model_validate(scan) for scan in scans]


@router.delete("/image/{image_id}")
def delete_scan_image(
    image_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    image = db.query(BodyScanImage).filter(BodyScanImage.id == image_id).first()
    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Image not found"
        )

    # Verify ownership
    scan = db.query(BodyScan).filter(
        BodyScan.id == image.scan_id,
        BodyScan.user_id == current_user.id,
    ).first()
    if not scan:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this image"
        )

    # Delete file
    file_path = Path(image.image_path)
    if file_path.exists():
        file_path.unlink()

    db.delete(image)
    db.commit()

    return {"message": "Image deleted successfully"}
