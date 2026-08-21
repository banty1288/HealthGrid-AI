from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from ..database import get_db
from .. import models

router = APIRouter()

@router.get("")
def get_workforce(db: Session = Depends(get_db)):
    personnel = db.query(models.Personnel).all()
    
    results = []
    for p in personnel:
        doc_gap = p.doctors_required - p.doctors_available
        nurse_gap = p.nurses_required - p.nurses_available
        
        recs = []
        if doc_gap > 0:
            recs.append(f"Request {doc_gap} temporary doctors from district pool.")
        if nurse_gap > 0:
            recs.append(f"Deploy {nurse_gap} additional nurses immediately.")
            
        results.append({
            "phc_id": p.phc_id,
            "phc_name": p.phc.name,
            "doctors": {
                "required": p.doctors_required,
                "available": p.doctors_available,
                "gap": max(0, doc_gap)
            },
            "nurses": {
                "required": p.nurses_required,
                "available": p.nurses_available,
                "gap": max(0, nurse_gap)
            },
            "status": "CRITICAL" if (doc_gap > 0 or nurse_gap > 0) else "NORMAL",
            "recommendations": recs
        })
        
    return results
