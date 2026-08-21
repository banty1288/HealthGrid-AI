class RiskEngine:
    def __init__(self):
        self.weights = {
            'stock_risk': 0.25,
            'demand_risk': 0.20,
            'patient_pressure': 0.15,
            'bed_pressure': 0.15,
            'staff_shortage': 0.15,
            'emergency_factor': 0.10
        }

    def calculate_phc_risk(self, phc_data):
        score = 0.0
        factors = {}
        
        # Stock risk (0-100)
        inventories = phc_data.get('inventories', [])
        if inventories:
            crit_count = sum(1 for i in inventories if i['current_stock'] < i['reorder_level'])
            stock_val = (crit_count / len(inventories)) * 100
        else:
            stock_val = 0
        factors['stock_risk'] = stock_val
        score += stock_val * self.weights['stock_risk']

        # Demand risk (simplified)
        metrics = phc_data.get('metrics', [])
        if len(metrics) >= 2:
            recent = metrics[-1]['patient_count']
            prev = metrics[-2]['patient_count']
            growth = max(0, (recent - prev) / prev if prev > 0 else 0)
            demand_val = min(100, growth * 200)
        else:
            demand_val = 0
        factors['demand_risk'] = demand_val
        score += demand_val * self.weights['demand_risk']

        # Patient pressure
        cap = phc_data.get('capacity', 100)
        curr = metrics[-1]['patient_count'] if metrics else 0
        patient_val = min(100, (curr / cap) * 100) if cap > 0 else 0
        factors['patient_pressure'] = patient_val
        score += patient_val * self.weights['patient_pressure']

        # Bed pressure
        beds = phc_data.get('beds', {})
        if beds and beds.get('total_beds', 0) > 0:
            bed_val = (beds['occupied_beds'] / beds['total_beds']) * 100
        else:
            bed_val = 0
        factors['bed_pressure'] = bed_val
        score += bed_val * self.weights['bed_pressure']

        # Staff shortage
        staff = phc_data.get('personnel', {})
        if staff:
            dr_ratio = staff['doctors_available'] / staff['doctors_required'] if staff['doctors_required'] > 0 else 1
            nr_ratio = staff['nurses_available'] / staff['nurses_required'] if staff['nurses_required'] > 0 else 1
            staff_val = 100 - (min(dr_ratio, nr_ratio) * 100)
        else:
            staff_val = 0
        factors['staff_shortage'] = staff_val
        score += staff_val * self.weights['staff_shortage']

        # Emergency
        emerg_val = 100 if phc_data.get('emergency_active', False) else 0
        factors['emergency_factor'] = emerg_val
        score += emerg_val * self.weights['emergency_factor']

        category = "NORMAL"
        if score > 80:
            category = "CRITICAL"
        elif score > 60:
            category = "HIGH"
        elif score > 30:
            category = "WATCH"

        return {
            "score": round(score, 2),
            "category": category,
            "factors": factors
        }

    def get_explanation(self, risk_result):
        cat = risk_result['category']
        factors = sorted(risk_result['factors'].items(), key=lambda x: x[1], reverse=True)
        top_factor = factors[0][0].replace('_', ' ')
        return f"Risk is {cat} (Score: {risk_result['score']}). Primary driver is {top_factor}."
