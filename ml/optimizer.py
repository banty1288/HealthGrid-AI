import math

class RedistributionOptimizer:
    def _haversine(self, lat1, lon1, lat2, lon2):
        R = 6371.0 # Earth radius in km
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c

    def find_recommendations(self, inventories, phc_data):
        recommendations = []
        
        # Group by medicine
        meds = {}
        for inv in inventories:
            med_id = inv['medicine_id']
            if med_id not in meds:
                meds[med_id] = []
            meds[med_id].append(inv)
            
        for med_id, inv_list in meds.items():
            surplus_phcs = []
            deficit_phcs = []
            
            for inv in inv_list:
                phc = next((p for p in phc_data if p['id'] == inv['phc_id']), None)
                if not phc:
                    continue
                    
                stock = inv['current_stock']
                reorder = inv['reorder_level']
                
                # Check for surplus (> 2x reorder)
                if stock > reorder * 2.0:
                    available = stock - (reorder * 1.5) # Leave 1.5x as safety
                    if available > 0:
                        surplus_phcs.append({'inv': inv, 'phc': phc, 'available': available})
                # Check for deficit (< reorder)
                elif stock < reorder:
                    need = reorder - stock
                    deficit_phcs.append({'inv': inv, 'phc': phc, 'need': need})
                    
            # Match
            for dest in deficit_phcs:
                best_source = None
                best_dist = float('inf')
                best_transfer = 0
                
                for src in surplus_phcs:
                    if src['available'] <= 0:
                        continue
                        
                    dist = self._haversine(
                        src['phc']['latitude'], src['phc']['longitude'],
                        dest['phc']['latitude'], dest['phc']['longitude']
                    )
                    
                    if dist < 200 and dist < best_dist: # Max 200km transfer
                        best_dist = dist
                        best_source = src
                        best_transfer = min(src['available'], dest['need'])
                        
                if best_source and best_transfer > 0:
                    best_source['available'] -= best_transfer
                    
                    # Confidence based on distance
                    conf = max(0.5, 1.0 - (best_dist / 200.0))
                    
                    recommendations.append({
                        "source_phc_id": best_source['phc']['id'],
                        "destination_phc_id": dest['phc']['id'],
                        "resource_type": "MEDICINE",
                        "resource_name": str(med_id), # Assuming ID for now, caller can map to name
                        "quantity": best_transfer,
                        "reason": f"Redistribute surplus stock to meet deficit",
                        "confidence": conf,
                        "expected_impact": f"Avert stock-out at {dest['phc']['name']}"
                    })
                    
        return recommendations
