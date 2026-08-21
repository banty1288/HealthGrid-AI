import json
from datetime import datetime

class EmergencySimulator:
    SCENARIOS = {
        "dengue": {
            "affects_medicines": ["Paracetamol", "ORS Packets", "Chloroquine"],
            "demand_mult": 1.4,
            "bed_mult": 1.5,
            "patient_mult": 1.45
        },
        "flood": {
            "affects_medicines": ["ORS Packets", "Chloroquine", "Paracetamol", "Amoxicillin"],
            "demand_mult": 1.6,
            "bed_mult": 1.7,
            "patient_mult": 1.5
        },
        "heatwave": {
            "affects_medicines": ["ORS Packets", "Paracetamol"],
            "demand_mult": 1.3,
            "bed_mult": 1.3,
            "patient_mult": 1.35
        },
        "respiratory": {
            "affects_medicines": ["Azithromycin", "Amoxicillin", "Paracetamol"],
            "demand_mult": 1.5,
            "bed_mult": 1.6,
            "patient_mult": 1.5
        },
        "epidemic": {
            "affects_medicines": [], # All
            "demand_mult": 1.8,
            "bed_mult": 1.9,
            "patient_mult": 1.7
        }
    }

    def activate(self, scenario, db_session, affected_states=None):
        from backend.app import models
        
        if scenario not in self.SCENARIOS:
            raise ValueError(f"Unknown scenario {scenario}")
            
        params = self.SCENARIOS[scenario]
        
        # Build query for PHCs
        q = db_session.query(models.PHC)
        if affected_states:
            q = q.filter(models.PHC.state.in_(affected_states))
        phcs = q.all()
        
        if not phcs:
            return None
            
        phc_ids = [p.id for p in phcs]
        
        # Capture before metrics
        beds_before = db_session.query(models.Beds).filter(models.Beds.phc_id.in_(phc_ids)).all()
        total_occ_before = sum(b.occupied_beds for b in beds_before)
        
        # Apply multipliers
        for bed in beds_before:
            new_occ = int(bed.occupied_beds * params["bed_mult"])
            bed.occupied_beds = min(bed.total_beds, new_occ)
            
        inventories = db_session.query(models.Inventory).filter(models.Inventory.phc_id.in_(phc_ids)).all()
        medicines = db_session.query(models.Medicine).all()
        med_dict = {m.id: m.name for m in medicines}
        
        affected_med_names = params["affects_medicines"]
        total_cons_before = sum(i.daily_consumption for i in inventories)
        
        for inv in inventories:
            med_name = med_dict.get(inv.medicine_id)
            if not affected_med_names or med_name in affected_med_names:
                inv.daily_consumption *= params["demand_mult"]
                
        total_occ_after = sum(b.occupied_beds for b in beds_before)
        total_cons_after = sum(i.daily_consumption for i in inventories)
        
        metrics_before = {"occupied_beds": total_occ_before, "daily_consumption": total_cons_before}
        metrics_after = {"occupied_beds": total_occ_after, "daily_consumption": total_cons_after}
        
        event = models.EmergencyEvent(
            scenario=scenario,
            affected_states=json.dumps(affected_states) if affected_states else "[]",
            demand_multiplier=params["demand_mult"],
            active=True,
            metrics_before=json.dumps(metrics_before),
            metrics_after=json.dumps(metrics_after)
        )
        db_session.add(event)
        db_session.commit()
        
        return {
            "before": metrics_before,
            "after": metrics_after
        }

    def deactivate(self, db_session):
        from backend.app import models
        
        events = db_session.query(models.EmergencyEvent).filter(models.EmergencyEvent.active == True).all()
        for e in events:
            e.active = False
            
            # Revert multipliers (simplified)
            mult = e.demand_multiplier
            params = self.SCENARIOS.get(e.scenario, {})
            bed_mult = params.get("bed_mult", 1.0)
            
            states = json.loads(e.affected_states)
            q = db_session.query(models.PHC)
            if states:
                q = q.filter(models.PHC.state.in_(states))
            phc_ids = [p.id for p in q.all()]
            
            beds = db_session.query(models.Beds).filter(models.Beds.phc_id.in_(phc_ids)).all()
            for b in beds:
                b.occupied_beds = int(b.occupied_beds / bed_mult)
                
            invs = db_session.query(models.Inventory).filter(models.Inventory.phc_id.in_(phc_ids)).all()
            meds = db_session.query(models.Medicine).all()
            med_dict = {m.id: m.name for m in meds}
            aff_meds = params.get("affects_medicines", [])
            
            for inv in invs:
                if not aff_meds or med_dict.get(inv.medicine_id) in aff_meds:
                    inv.daily_consumption = inv.daily_consumption / mult
                    
        db_session.commit()
        return True
