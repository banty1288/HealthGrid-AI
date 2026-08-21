from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from .. import models, schemas
from ml.forecasting import DemandForecaster

router = APIRouter()

@router.get("/{phc_id}", response_model=schemas.ForecastResult)
def get_forecast(
    phc_id: int, 
    medicine_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    phc = db.query(models.PHC).filter(models.PHC.id == phc_id).first()
    if not phc:
        raise HTTPException(status_code=404, detail="PHC not found")
        
    metrics = db.query(models.PatientMetrics).filter(
        models.PatientMetrics.phc_id == phc_id
    ).order_by(models.PatientMetrics.date).all()
    
    # Get inventory to forecast
    if not medicine_id:
        # get most critical
        inv = db.query(models.Inventory).filter(
            models.Inventory.phc_id == phc_id
        ).order_by(models.Inventory.current_stock / models.Inventory.daily_consumption).first()
    else:
        inv = db.query(models.Inventory).filter(
            models.Inventory.phc_id == phc_id,
            models.Inventory.medicine_id == medicine_id
        ).first()
        
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")

    hist_data = []
    for m in metrics:
        hist_data.append({
            "date": m.date.strftime('%Y-%m-%d'),
            "patient_count": m.patient_count,
            "disease_cases": m.disease_cases,
            "consumption": inv.daily_consumption * (m.patient_count / phc.population_served * 1000) # synthetic history
        })
        
    forecaster = DemandForecaster()
    forecaster.train(hist_data)
    
    preds = forecaster.predict(7)
    date, prob, days = forecaster.predict_stockout(inv.current_stock, preds)
    
    fc_series = []
    import datetime
    today = datetime.date.today()
    for i, p in enumerate(preds):
        fc_series.append({
            "date": (today + datetime.timedelta(days=i+1)).strftime('%Y-%m-%d'),
            "predicted": p
        })

    return {
        "predicted_demand": preds,
        "stock_out_date": date,
        "stock_out_probability": prob,
        "confidence": 0.85 if forecaster.is_trained else 0.4,
        "historical": hist_data[-14:], # last 14 days
        "forecast_series": fc_series,
        "metrics": forecaster.get_metrics()
    }
