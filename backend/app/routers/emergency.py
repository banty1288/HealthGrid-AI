from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas
from simulation.emergency import EmergencySimulator
import json

router = APIRouter()
simulator = EmergencySimulator()

@router.post("/activate")
def activate_emergency(req: schemas.EmergencyRequest, db: Session = Depends(get_db)):
    try:
        res = simulator.activate(req.scenario, db, req.affected_states)
        if not res:
            raise HTTPException(status_code=400, detail="Could not activate")
        return {"status": "activated", "metrics": res}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/deactivate")
def deactivate_emergency(db: Session = Depends(get_db)):
    simulator.deactivate(db)
    return {"status": "deactivated"}

@router.get("/status", response_model=schemas.EmergencyStatus)
def get_emergency_status(db: Session = Depends(get_db)):
    event = db.query(models.EmergencyEvent).filter(
        models.EmergencyEvent.active == True
    ).order_by(models.EmergencyEvent.activated_at.desc()).first()
    
    if not event:
        return {"active": False}
        
    return {
        "active": True,
        "scenario": event.scenario,
        "metrics_before": json.loads(event.metrics_before),
        "metrics_after": json.loads(event.metrics_after),
        "activated_at": event.activated_at
    }
