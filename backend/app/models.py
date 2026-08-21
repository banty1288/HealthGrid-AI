from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, Date, Text
from sqlalchemy.orm import relationship
from .database import Base
from datetime import datetime

class PHC(Base):
    __tablename__ = "phcs"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    state = Column(String, index=True)
    district = Column(String, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    population_served = Column(Integer)
    tier = Column(String, default="PHC")

    inventories = relationship("Inventory", back_populates="phc")
    patient_metrics = relationship("PatientMetrics", back_populates="phc")
    beds = relationship("Beds", back_populates="phc", uselist=False)
    personnel = relationship("Personnel", back_populates="phc", uselist=False)
    alerts = relationship("Alert", back_populates="phc")


class Medicine(Base):
    __tablename__ = "medicines"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    category = Column(String, index=True)
    unit = Column(String)

    inventories = relationship("Inventory", back_populates="medicine")


class Inventory(Base):
    __tablename__ = "inventories"

    id = Column(Integer, primary_key=True, index=True)
    phc_id = Column(Integer, ForeignKey("phcs.id"))
    medicine_id = Column(Integer, ForeignKey("medicines.id"))
    current_stock = Column(Float)
    daily_consumption = Column(Float)
    reorder_level = Column(Float)
    supplier_lead_time = Column(Integer)
    last_updated = Column(DateTime, default=datetime.utcnow)

    phc = relationship("PHC", back_populates="inventories")
    medicine = relationship("Medicine", back_populates="inventories")


class PatientMetrics(Base):
    __tablename__ = "patient_metrics"

    id = Column(Integer, primary_key=True, index=True)
    phc_id = Column(Integer, ForeignKey("phcs.id"))
    date = Column(Date)
    patient_count = Column(Integer)
    disease_cases = Column(Integer)
    emergency_cases = Column(Integer)

    phc = relationship("PHC", back_populates="patient_metrics")


class Beds(Base):
    __tablename__ = "beds"

    id = Column(Integer, primary_key=True, index=True)
    phc_id = Column(Integer, ForeignKey("phcs.id"), unique=True)
    total_beds = Column(Integer)
    occupied_beds = Column(Integer)
    last_updated = Column(DateTime, default=datetime.utcnow)

    phc = relationship("PHC", back_populates="beds")


class Personnel(Base):
    __tablename__ = "personnel"

    id = Column(Integer, primary_key=True, index=True)
    phc_id = Column(Integer, ForeignKey("phcs.id"), unique=True)
    doctors_required = Column(Integer)
    doctors_available = Column(Integer)
    nurses_required = Column(Integer)
    nurses_available = Column(Integer)
    last_updated = Column(DateTime, default=datetime.utcnow)

    phc = relationship("PHC", back_populates="personnel")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    phc_id = Column(Integer, ForeignKey("phcs.id"))
    severity = Column(String)
    type = Column(String)
    message = Column(String)
    details = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved = Column(Boolean, default=False)

    phc = relationship("PHC", back_populates="alerts")


class RedistributionRecommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    source_phc_id = Column(Integer, ForeignKey("phcs.id"))
    destination_phc_id = Column(Integer, ForeignKey("phcs.id"))
    resource_type = Column(String)
    resource_name = Column(String)
    quantity = Column(Float)
    reason = Column(Text)
    confidence = Column(Float)
    expected_impact = Column(Text)
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)

    source_phc = relationship("PHC", foreign_keys=[source_phc_id])
    destination_phc = relationship("PHC", foreign_keys=[destination_phc_id])


class EmergencyEvent(Base):
    __tablename__ = "emergency_events"

    id = Column(Integer, primary_key=True, index=True)
    scenario = Column(String)
    affected_states = Column(Text) # JSON string
    demand_multiplier = Column(Float)
    active = Column(Boolean, default=True)
    activated_at = Column(DateTime, default=datetime.utcnow)
    metrics_before = Column(Text) # JSON string
    metrics_after = Column(Text) # JSON string
