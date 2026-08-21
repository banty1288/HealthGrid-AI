from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import models, schemas

router = APIRouter()

@router.get("", response_model=List[schemas.RecommendationSchema])
def get_recommendations(db: Session = Depends(get_db)):
    return db.query(models.RedistributionRecommendation).filter(
        models.RedistributionRecommendation.status == "pending"
    ).all()

@router.post("/{id}/approve")
def approve_recommendation(id: int, db: Session = Depends(get_db)):
    rec = db.query(models.RedistributionRecommendation).filter(
        models.RedistributionRecommendation.id == id
    ).first()
    
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
        
    if rec.status != "pending":
        raise HTTPException(status_code=400, detail="Recommendation already processed")
        
    if rec.resource_type == "MEDICINE":
        med_id = int(rec.resource_name)
        src_inv = db.query(models.Inventory).filter(
            models.Inventory.phc_id == rec.source_phc_id,
            models.Inventory.medicine_id == med_id
        ).first()
        dest_inv = db.query(models.Inventory).filter(
            models.Inventory.phc_id == rec.destination_phc_id,
            models.Inventory.medicine_id == med_id
        ).first()
        
        if src_inv and dest_inv and src_inv.current_stock >= rec.quantity:
            src_inv.current_stock -= rec.quantity
            dest_inv.current_stock += rec.quantity
            rec.status = "approved"
            
            # Create audit alert
            alert = models.Alert(
                phc_id=rec.destination_phc_id,
                severity="WATCH",
                type="SYSTEM",
                message="Resource Transfer Completed",
                details=f"Received {rec.quantity} units from PHC {rec.source_phc_id}"
            )
            db.add(alert)
            db.commit()
            return {"status": "approved"}
        else:
            raise HTTPException(status_code=400, detail="Insufficient stock at source")
            
    return {"status": "error"}

@router.post("/{id}/reject")
def reject_recommendation(id: int, db: Session = Depends(get_db)):
    rec = db.query(models.RedistributionRecommendation).filter(
        models.RedistributionRecommendation.id == id
    ).first()
    
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
        
    rec.status = "rejected"
    db.commit()
    return {"status": "rejected"}
