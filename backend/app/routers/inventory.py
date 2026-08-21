from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import models, schemas

router = APIRouter()

@router.get("", response_model=List[schemas.InventorySchema])
def get_inventory(
    db: Session = Depends(get_db),
    phc_id: Optional[int] = None,
    medicine_id: Optional[int] = None
):
    q = db.query(models.Inventory)
    if phc_id:
        q = q.filter(models.Inventory.phc_id == phc_id)
    if medicine_id:
        q = q.filter(models.Inventory.medicine_id == medicine_id)
        
    return q.all()

@router.get("/critical", response_model=List[schemas.InventoryCritical])
def get_critical_inventory(db: Session = Depends(get_db)):
    inventories = db.query(models.Inventory).filter(
        models.Inventory.current_stock < models.Inventory.reorder_level
    ).all()
    
    result = []
    for inv in inventories:
        days = inv.current_stock / inv.daily_consumption if inv.daily_consumption > 0 else 999
        status = "CRITICAL" if days < 3 else "HIGH" if days < 7 else "WATCH"
        
        result.append({
            "inventory": inv,
            "days_remaining": days,
            "status": status
        })
        
    return result
