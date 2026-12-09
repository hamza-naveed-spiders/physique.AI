from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Date, func
from sqlalchemy.orm import relationship
from app.database import Base


class BodyScan(Base):
    __tablename__ = "body_scans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    scan_date = Column(Date, nullable=True)
    status = Column(String, default="pending")  # pending / analyzing / completed / failed
    is_demo_mode = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())

    images = relationship("BodyScanImage", back_populates="scan", cascade="all, delete-orphan")
    analyses = relationship("MuscleAnalysis", back_populates="scan", cascade="all, delete-orphan")


class BodyScanImage(Base):
    __tablename__ = "body_scan_images"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    scan_id = Column(Integer, ForeignKey("body_scans.id"), nullable=False, index=True)
    pose_type = Column(String, nullable=False)  # front_double_biceps / back_double_biceps / side_chest / side_triceps / front_relaxed / back_relaxed / front_thigh
    image_path = Column(String, nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    scan = relationship("BodyScan", back_populates="images")


class MuscleAnalysis(Base):
    __tablename__ = "muscle_analyses"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    scan_id = Column(Integer, ForeignKey("body_scans.id"), nullable=False, index=True)
    muscle_group = Column(String, nullable=False)
    sub_group = Column(String, nullable=True)
    development_level = Column(String, nullable=False)  # Needs Improvement / Developing / Well Developed
    confidence_level = Column(String, default="Medium")  # Low / Medium / High
    potential_imbalance = Column(String, nullable=True)
    recommendation = Column(String, nullable=True)
    training_priority = Column(Integer, default=3)  # 1-5
    notes = Column(String, nullable=True)

    scan = relationship("BodyScan", back_populates="analyses")
