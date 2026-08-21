import random
from datetime import datetime, timedelta, date
from sqlalchemy.orm import Session
from . import models, database

STATES_DISTRICTS = {
    "Maharashtra": ["Pune", "Nagpur", "Nashik"],
    "Karnataka": ["Mysore", "Belagavi", "Tumkur"],
    "Tamil Nadu": ["Madurai", "Salem", "Tirunelveli"],
    "Uttar Pradesh": ["Kanpur", "Agra", "Varanasi"],
    "Bihar": ["Gaya", "Bhagalpur", "Muzaffarpur"],
    "Rajasthan": ["Jodhpur", "Udaipur", "Bikaner"],
    "Gujarat": ["Surat", "Vadodara", "Rajkot"],
    "Madhya Pradesh": ["Indore", "Gwalior", "Jabalpur"],
    "West Bengal": ["Howrah", "Darjeeling", "Malda"],
    "Kerala": ["Kochi", "Kozhikode", "Kannur"]
}

MEDICINES_DATA = [
    {"name": "Amoxicillin", "category": "Antibiotics", "unit": "Tablets"},
    {"name": "Azithromycin", "category": "Antibiotics", "unit": "Tablets"},
    {"name": "Ciprofloxacin", "category": "Antibiotics", "unit": "Tablets"},
    {"name": "Metronidazole", "category": "Antibiotics", "unit": "Tablets"},
    {"name": "Oseltamivir", "category": "Antivirals", "unit": "Tablets"},
    {"name": "Acyclovir", "category": "Antivirals", "unit": "Tablets"},
    {"name": "Metformin", "category": "Chronic Disease", "unit": "Tablets"},
    {"name": "Amlodipine", "category": "Chronic Disease", "unit": "Tablets"},
    {"name": "Atorvastatin", "category": "Chronic Disease", "unit": "Tablets"},
    {"name": "Losartan", "category": "Chronic Disease", "unit": "Tablets"},
    {"name": "Epinephrine", "category": "Emergency", "unit": "Vials"},
    {"name": "Atropine", "category": "Emergency", "unit": "Vials"},
    {"name": "Naloxone", "category": "Emergency", "unit": "Vials"},
    {"name": "Paracetamol", "category": "Pain/Fever", "unit": "Tablets"},
    {"name": "Ibuprofen", "category": "Pain/Fever", "unit": "Tablets"},
    {"name": "Diclofenac", "category": "Pain/Fever", "unit": "Tablets"},
    {"name": "Chloroquine", "category": "Antimalarials", "unit": "Tablets"},
    {"name": "Artemether", "category": "Antimalarials", "unit": "Tablets"},
    {"name": "Insulin", "category": "Vaccines", "unit": "Vials"},
    {"name": "ORS Packets", "category": "Vaccines", "unit": "Packets"}
]

def generate_data(db: Session):
    random.seed(42)

    # Add Medicines
    medicines = []
    for med in MEDICINES_DATA:
        m = models.Medicine(**med)
        db.add(m)
        medicines.append(m)
    db.commit()

    # Add PHCs
    phcs = []
    phc_count = 1
    for state, districts in STATES_DISTRICTS.items():
        for district in districts:
            for i in range(3):
                lat = random.uniform(8.0, 37.0)
                lng = random.uniform(68.0, 97.0)
                pop = random.randint(10000, 80000)
                phc = models.PHC(
                    name=f"{district}-PHC-{phc_count}",
                    state=state,
                    district=district,
                    latitude=lat,
                    longitude=lng,
                    population_served=pop,
                    tier="PHC"
                )
                db.add(phc)
                phcs.append(phc)
                phc_count += 1
    db.commit()

    # Add related data for each PHC
    today = date.today()
    for phc in phcs:
        # Inventory
        for med in medicines:
            consumption = random.uniform(5.0, 50.0) * (phc.population_served / 10000)
            reorder = consumption * 10
            is_critical = random.random() < 0.15
            current_stock = random.uniform(0, reorder * 0.9) if is_critical else random.uniform(reorder * 1.1, reorder * 3.0)
            
            inv = models.Inventory(
                phc_id=phc.id,
                medicine_id=med.id,
                current_stock=current_stock,
                daily_consumption=consumption,
                reorder_level=reorder,
                supplier_lead_time=random.randint(3, 14)
            )
            db.add(inv)

            if is_critical:
                alert = models.Alert(
                    phc_id=phc.id,
                    severity="HIGH",
                    type="INVENTORY",
                    message=f"Critical stock for {med.name}",
                    details=f"Current stock {current_stock:.1f} is below reorder level {reorder:.1f}"
                )
                db.add(alert)

        # Patient Metrics (30 days)
        for i in range(30):
            d = today - timedelta(days=30-i)
            base_count = int((phc.population_served / 10000) * 15)
            # Weekend dip
            if d.weekday() >= 5:
                base_count = int(base_count * 0.7)
            
            p_count = int(random.gauss(base_count, base_count * 0.1))
            d_cases = int(p_count * random.uniform(0.05, 0.15))
            e_cases = int(p_count * random.uniform(0.01, 0.03))
            
            metric = models.PatientMetrics(
                phc_id=phc.id,
                date=d,
                patient_count=p_count,
                disease_cases=d_cases,
                emergency_cases=e_cases
            )
            db.add(metric)

        # Beds
        total_beds = random.randint(10, 50)
        occ_beds = int(total_beds * random.uniform(0.4, 0.95))
        bed = models.Beds(
            phc_id=phc.id,
            total_beds=total_beds,
            occupied_beds=occ_beds
        )
        db.add(bed)

        if occ_beds / total_beds > 0.9:
            alert = models.Alert(
                phc_id=phc.id,
                severity="HIGH",
                type="BEDS",
                message="High bed occupancy",
                details=f"Occupancy is at {(occ_beds/total_beds)*100:.1f}%"
            )
            db.add(alert)

        # Personnel
        doc_req = random.randint(2, 8)
        doc_avail = int(doc_req * random.uniform(0.6, 1.0))
        nurse_req = random.randint(4, 15)
        nurse_avail = int(nurse_req * random.uniform(0.5, 1.0))
        
        personnel = models.Personnel(
            phc_id=phc.id,
            doctors_required=doc_req,
            doctors_available=doc_avail,
            nurses_required=nurse_req,
            nurses_available=nurse_avail
        )
        db.add(personnel)

        if (doc_avail / doc_req < 0.7) or (nurse_avail / nurse_req < 0.7):
            alert = models.Alert(
                phc_id=phc.id,
                severity="CRITICAL",
                type="PERSONNEL",
                message="Critical staff shortage",
                details=f"Doctors: {doc_avail}/{doc_req}, Nurses: {nurse_avail}/{nurse_req}"
            )
            db.add(alert)

    db.commit()

def initialize_database():
    models.Base.metadata.create_all(bind=database.engine)
    db = database.SessionLocal()
    try:
        if db.query(models.PHC).first() is None:
            print("Seeding database...")
            generate_data(db)
            print("Seeding complete.")
        else:
            print("Database already seeded.")
    finally:
        db.close()

if __name__ == "__main__":
    initialize_database()
