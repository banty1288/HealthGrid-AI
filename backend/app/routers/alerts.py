from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import models, schemas

router = APIRouter()

@router.get("", response_model=List[schemas.AlertSchema])
def get_alerts(
    db: Session = Depends(get_db),
    phc_id: Optional[int] = None,
    severity: Optional[str] = None
):
    q = db.query(models.Alert).filter(models.Alert.resolved == False)
    if phc_id:
        q = q.filter(models.Alert.phc_id == phc_id)
    if severity:
        q = q.filter(models.Alert.severity == severity)
        
    return q.order_by(models.Alert.created_at.desc()).all()

@router.post("/{id}/resolve")
def resolve_alert(id: int, db: Session = Depends(get_db)):
    alert = db.query(models.Alert).filter(models.Alert.id == id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
        
    alert.resolved = True
    db.commit()
    return {"status": "resolved"}
