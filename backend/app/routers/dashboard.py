from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Dict, Any
from ..database import get_db
from .. import models, schemas
from ml.risk_engine import RiskEngine

router = APIRouter()
risk_engine = RiskEngine()

@router.get("", response_model=schemas.DashboardSummary)
def get_dashboard(db: Session = Depends(get_db)):
    phcs = db.query(models.PHC).all()
    alerts = db.query(models.Alert).filter(models.Alert.resolved == False).all()
    inventories = db.query(models.Inventory).all()
    beds = db.query(models.Beds).all()
    personnel = db.query(models.Personnel).all()

    crit_alerts = sum(1 for a in alerts if a.severity == "CRITICAL")
    pred_shortages = sum(1 for i in inventories if i.current_stock < i.reorder_level)
    
    total_beds = sum(b.total_beds for b in beds)
    occ_beds = sum(b.occupied_beds for b in beds)
    avail_beds = total_beds - occ_beds

    total_meds = len(inventories)
    med_avail = ((total_meds - pred_shortages) / total_meds * 100) if total_meds > 0 else 0

    total_doc_req = sum(p.doctors_required for p in personnel)
    total_doc_avail = sum(p.doctors_available for p in personnel)
    total_nurse_req = sum(p.nurses_required for p in personnel)
    total_nurse_avail = sum(p.nurses_available for p in personnel)
    
    staff_req = total_doc_req + total_nurse_req
    staff_avail = total_doc_avail + total_nurse_avail
    staff_pct = (staff_avail / staff_req * 100) if staff_req > 0 else 0

    risk_cats = {"NORMAL": 0, "WATCH": 0, "HIGH": 0, "CRITICAL": 0}
    
    # Calculate risk for each PHC (simplified for dashboard)
    for p in phcs:
        p_inv = [i for i in inventories if i.phc_id == p.id]
        inv_data = [{"current_stock": i.current_stock, "reorder_level": i.reorder_level} for i in p_inv]
        
        # very simplified risk calc for dashboard
        risk_res = risk_engine.calculate_phc_risk({"inventories": inv_data})
        risk_cats[risk_res["category"]] += 1

    return {
        "total_phcs": len(phcs),
        "critical_alerts": crit_alerts,
        "predicted_shortages": pred_shortages,
        "total_beds": total_beds,
        "available_beds": avail_beds,
        "medicine_availability_pct": med_avail,
        "staff_availability_pct": staff_pct,
        "phc_by_risk": risk_cats
    }
