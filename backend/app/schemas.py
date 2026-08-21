from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, date

class MedicineBase(BaseModel):
    name: str
    category: str
    unit: str

class MedicineSchema(MedicineBase):
    id: int
    class Config:
        from_attributes = True

class PHCBase(BaseModel):
    name: str
    state: str
    district: str
    latitude: float
    longitude: float
    population_served: int
    tier: str

class PHCSchema(PHCBase):
    id: int
    class Config:
        from_attributes = True

class InventoryBase(BaseModel):
    phc_id: int
    medicine_id: int
    current_stock: float
    daily_consumption: float
    reorder_level: float
    supplier_lead_time: int

class InventorySchema(InventoryBase):
    id: int
    last_updated: datetime
    medicine: MedicineSchema
    phc: PHCSchema
    class Config:
        from_attributes = True

class InventoryCritical(BaseModel):
    inventory: InventorySchema
    days_remaining: float
    status: str

class PatientMetricsBase(BaseModel):
    date: date
    patient_count: int
    disease_cases: int
    emergency_cases: int

class PatientMetricsSchema(PatientMetricsBase):
    id: int
    phc_id: int
    class Config:
        from_attributes = True

class BedsBase(BaseModel):
    total_beds: int
    occupied_beds: int

class BedsSchema(BedsBase):
    id: int
    phc_id: int
    last_updated: datetime
    class Config:
        from_attributes = True

class PersonnelBase(BaseModel):
    doctors_required: int
    doctors_available: int
    nurses_required: int
    nurses_available: int

class PersonnelSchema(PersonnelBase):
    id: int
    phc_id: int
    last_updated: datetime
    class Config:
        from_attributes = True

class AlertBase(BaseModel):
    severity: str
    type: str
    message: str
    details: str
    resolved: bool = False

class AlertSchema(AlertBase):
    id: int
    phc_id: int
    created_at: datetime
    class Config:
        from_attributes = True

class RecommendationBase(BaseModel):
    resource_type: str
    resource_name: str
    quantity: float
    reason: str
    confidence: float
    expected_impact: str
    status: str

class RecommendationSchema(RecommendationBase):
    id: int
    source_phc_id: int
    destination_phc_id: int
    created_at: datetime
    source_phc: PHCSchema
    destination_phc: PHCSchema
    class Config:
        from_attributes = True

class RecommendationApproval(BaseModel):
    status: str

class PHCDetail(PHCSchema):
    risk_score: Optional[float] = None
    risk_category: Optional[str] = None
    beds: Optional[BedsSchema] = None
    personnel: Optional[PersonnelSchema] = None
    inventory_summary: Optional[Dict[str, Any]] = None
    alerts: List[AlertSchema] = []
    class Config:
        from_attributes = True

class DashboardSummary(BaseModel):
    total_phcs: int
    critical_alerts: int
    predicted_shortages: int
    total_beds: int
    available_beds: int
    medicine_availability_pct: float
    staff_availability_pct: float
    phc_by_risk: Dict[str, int]

class EmergencyRequest(BaseModel):
    scenario: str
    affected_states: Optional[List[str]] = None

class EmergencyStatus(BaseModel):
    active: bool
    scenario: Optional[str] = None
    metrics_before: Optional[Dict[str, Any]] = None
    metrics_after: Optional[Dict[str, Any]] = None
    activated_at: Optional[datetime] = None

class FederatedStatus(BaseModel):
    last_run: Optional[datetime] = None
    rounds_completed: int
    metrics: Dict[str, Any]

class ForecastResult(BaseModel):
    predicted_demand: List[float]
    stock_out_date: Optional[str] = None
    stock_out_probability: float
    confidence: float
    historical: List[Dict[str, Any]]
    forecast_series: List[Dict[str, Any]]
    metrics: Dict[str, float]

class SimulationRequest(BaseModel):
    command: str
    params: Optional[Dict[str, Any]] = None
