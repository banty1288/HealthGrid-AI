from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import models, schemas
from ml.risk_engine import RiskEngine

router = APIRouter()
risk_engine = RiskEngine()

@router.get("", response_model=List[schemas.PHCDetail])
def get_phcs(db: Session = Depends(get_db)):
    phcs = db.query(models.PHC).all()
    result = []
    
    for phc in phcs:
        p_data = {
            "id": phc.id,
            "name": phc.name,
            "state": phc.state,
            "district": phc.district,
            "latitude": phc.latitude,
            "longitude": phc.longitude,
            "population_served": phc.population_served,
            "tier": phc.tier,
            "beds": phc.beds,
            "personnel": phc.personnel,
            "alerts": [a for a in phc.alerts if not a.resolved]
        }
        
        # calculate risk
        inv_data = [{"current_stock": i.current_stock, "reorder_level": i.reorder_level} for i in phc.inventories]
        risk = risk_engine.calculate_phc_risk({"inventories": inv_data})
        p_data["risk_score"] = risk["score"]
        p_data["risk_category"] = risk["category"]
        
        # inv summary
        total_meds = len(phc.inventories)
        crit = sum(1 for i in phc.inventories if i.current_stock < i.reorder_level)
        p_data["inventory_summary"] = {
            "total_items": total_meds,
            "critical_items": crit,
            "status": "CRITICAL" if crit > total_meds*0.2 else "NORMAL"
        }
        
        result.append(p_data)
        
    return result

@router.get("/{id}", response_model=schemas.PHCDetail)
def get_phc(id: int, db: Session = Depends(get_db)):
    phc = db.query(models.PHC).filter(models.PHC.id == id).first()
    if not phc:
        raise HTTPException(status_code=404, detail="PHC not found")
        
    p_data = {
        "id": phc.id,
        "name": phc.name,
        "state": phc.state,
        "district": phc.district,
        "latitude": phc.latitude,
        "longitude": phc.longitude,
        "population_served": phc.population_served,
        "tier": phc.tier,
        "beds": phc.beds,
        "personnel": phc.personnel,
        "alerts": [a for a in phc.alerts if not a.resolved]
    }
    
    inv_data = [{"current_stock": i.current_stock, "reorder_level": i.reorder_level} for i in phc.inventories]
    risk = risk_engine.calculate_phc_risk({"inventories": inv_data})
    p_data["risk_score"] = risk["score"]
    p_data["risk_category"] = risk["category"]
    
    total_meds = len(phc.inventories)
    crit = sum(1 for i in phc.inventories if i.current_stock < i.reorder_level)
    p_data["inventory_summary"] = {
        "total_items": total_meds,
        "critical_items": crit,
        "status": "CRITICAL" if crit > total_meds*0.2 else "NORMAL"
    }
    
    return p_data
