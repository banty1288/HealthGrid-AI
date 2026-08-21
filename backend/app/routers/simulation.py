from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas
from ml.optimizer import RedistributionOptimizer
from ml.forecasting import DemandForecaster
from ml.stockout import StockoutPredictor
import random
from datetime import datetime, date, timedelta

router = APIRouter()
optimizer = RedistributionOptimizer()

@router.post("/run")
def run_simulation(req: schemas.SimulationRequest, db: Session = Depends(get_db)):
    cmd = req.command
    
    if cmd == "run_optimizer":
        inventories = db.query(models.Inventory).all()
        phcs = db.query(models.PHC).all()
        
        inv_data = [{"phc_id": i.phc_id, "medicine_id": i.medicine_id, "current_stock": i.current_stock, "reorder_level": i.reorder_level} for i in inventories]
        phc_data = [{"id": p.id, "name": p.name, "latitude": p.latitude, "longitude": p.longitude} for p in phcs]
            
        recs = optimizer.find_recommendations(inv_data, phc_data)
        
        # Map medicine IDs to names
        medicines = {m.id: m.name for m in db.query(models.Medicine).all()}
        
        count = 0
        for r in recs:
            # Replace medicine_id with medicine name in resource_name
            if r["resource_name"].isdigit():
                r["resource_name"] = medicines.get(int(r["resource_name"]), r["resource_name"])
            
            existing = db.query(models.RedistributionRecommendation).filter(
                models.RedistributionRecommendation.source_phc_id == r["source_phc_id"],
                models.RedistributionRecommendation.destination_phc_id == r["destination_phc_id"],
                models.RedistributionRecommendation.resource_name == r["resource_name"],
                models.RedistributionRecommendation.status == "pending"
            ).first()
            
            if not existing:
                db.add(models.RedistributionRecommendation(**r))
                count += 1
                
        db.commit()
        return {"status": f"Generated {count} new redistribution recommendations"}
        
    elif cmd == "generate_day":
        invs = db.query(models.Inventory).all()
        for inv in invs:
            inv.current_stock = max(0, inv.current_stock - inv.daily_consumption)
            
            if inv.current_stock < inv.reorder_level * 0.5:
                existing = db.query(models.Alert).filter(
                    models.Alert.phc_id == inv.phc_id,
                    models.Alert.type == "INVENTORY",
                    models.Alert.resolved == False
                ).first()
                if not existing:
                    med = db.query(models.Medicine).filter(models.Medicine.id == inv.medicine_id).first()
                    db.add(models.Alert(
                        phc_id=inv.phc_id,
                        severity="CRITICAL",
                        type="INVENTORY",
                        message=f"Stock critically low: {med.name if med else 'Unknown'}",
                        details=f"Current stock: {inv.current_stock:.0f} units, daily consumption: {inv.daily_consumption:.1f}"
                    ))
        db.commit()
        return {"status": "Simulated one day passing. Inventory consumed across all PHCs."}

    elif cmd == "reduce_inventory":
        random.seed()
        invs = db.query(models.Inventory).all()
        affected = random.sample(invs, min(50, len(invs)))
        for inv in affected:
            inv.current_stock = max(0, inv.current_stock * random.uniform(0.2, 0.6))
        db.commit()
        return {"status": f"Reduced inventory at {len(affected)} locations"}

    elif cmd == "reduce_staff":
        random.seed()
        personnel = db.query(models.Personnel).all()
        affected = random.sample(personnel, min(20, len(personnel)))
        for p in affected:
            p.doctors_available = max(0, p.doctors_available - random.randint(1, 2))
            p.nurses_available = max(0, p.nurses_available - random.randint(1, 3))
        db.commit()
        return {"status": f"Reduced staff at {len(affected)} PHCs"}

    elif cmd == "trigger_outbreak":
        random.seed()
        invs = db.query(models.Inventory).all()
        meds = db.query(models.Medicine).all()
        outbreak_meds = [m.id for m in meds if m.name in ["Paracetamol", "ORS Packets", "Amoxicillin", "Chloroquine"]]
        
        affected = [i for i in invs if i.medicine_id in outbreak_meds]
        for inv in affected:
            inv.daily_consumption *= 1.5
            inv.current_stock = max(0, inv.current_stock - inv.daily_consumption * 3)
        
        db.commit()
        return {"status": f"Triggered outbreak scenario — increased demand for {len(affected)} medicine stocks"}

    elif cmd == "run_forecast":
        # Run forecasting for a sample of PHCs and generate alerts
        phcs = db.query(models.PHC).limit(20).all()
        alert_count = 0
        for phc in phcs:
            metrics = db.query(models.PatientMetrics).filter(
                models.PatientMetrics.phc_id == phc.id
            ).order_by(models.PatientMetrics.date).all()
            
            invs = db.query(models.Inventory).filter(models.Inventory.phc_id == phc.id).all()
            for inv in invs:
                if inv.daily_consumption > 0:
                    days_left = inv.current_stock / inv.daily_consumption
                    if days_left < 7:
                        med = db.query(models.Medicine).filter(models.Medicine.id == inv.medicine_id).first()
                        existing = db.query(models.Alert).filter(
                            models.Alert.phc_id == phc.id,
                            models.Alert.message.contains(med.name if med else ""),
                            models.Alert.resolved == False
                        ).first()
                        if not existing:
                            severity = "CRITICAL" if days_left < 3 else "HIGH"
                            db.add(models.Alert(
                                phc_id=phc.id,
                                severity=severity,
                                type="FORECAST",
                                message=f"Stock-out predicted: {med.name if med else 'Unknown'}",
                                details=f"Estimated {days_left:.0f} days remaining at current consumption rate of {inv.daily_consumption:.1f}/day"
                            ))
                            alert_count += 1
        db.commit()
        return {"status": f"Forecast complete. Generated {alert_count} new stock-out alerts."}

    elif cmd == "reset":
        # Delete all data and re-seed
        from ..seed import initialize_database
        db.query(models.Alert).delete()
        db.query(models.RedistributionRecommendation).delete()
        db.query(models.EmergencyEvent).delete()
        db.query(models.PatientMetrics).delete()
        db.query(models.Inventory).delete()
        db.query(models.Beds).delete()
        db.query(models.Personnel).delete()
        db.query(models.PHC).delete()
        db.query(models.Medicine).delete()
        db.commit()
        initialize_database()
        return {"status": "System reset complete. Fresh synthetic data generated."}
        
    else:
        return {"status": f"Unknown command: {cmd}"}
