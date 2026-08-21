from datetime import datetime, timedelta
import math

class StockoutPredictor:
    def predict(self, current_stock, daily_consumption, predicted_demand=None, variance=None):
        if not variance:
            variance = daily_consumption * 0.2
            
        avg_demand = daily_consumption
        if predicted_demand and len(predicted_demand) > 0:
            avg_demand = sum(predicted_demand) / len(predicted_demand)
            
        if avg_demand <= 0:
            return 999.0, None, 0.0, "NORMAL"
            
        days_remaining = current_stock / avg_demand
        
        # Calculate probability based on z-score approximation of running out before lead time
        # Simplified for prototype
        if days_remaining <= 0:
            prob = 1.0
        else:
            # Assuming safety stock concepts
            safety_stock = 1.645 * math.sqrt(variance) # 95% service level roughly
            if current_stock <= safety_stock:
                prob = 0.8 + (0.2 * (1 - (current_stock / safety_stock)))
            else:
                prob = max(0.0, 1.0 - (days_remaining / 14.0)) # 14 days lead time assumption
                
        stock_out_date = None
        if days_remaining < 30:
            date_val = datetime.now() + timedelta(days=int(days_remaining))
            stock_out_date = date_val.strftime('%Y-%m-%d')
            
        severity = "NORMAL"
        if prob > 0.8:
            severity = "CRITICAL"
        elif prob > 0.5:
            severity = "HIGH"
        elif prob > 0.2:
            severity = "WATCH"
            
        return days_remaining, stock_out_date, prob, severity

    def generate_alert(self, prediction, phc_name, medicine_name):
        days, date_str, prob, severity = prediction
        if severity == "NORMAL":
            return None
            
        msg = f"Stock-out predicted for {medicine_name}"
        details = f"Probability: {prob*100:.1f}%. Expected in {days:.1f} days."
        
        return {
            "severity": severity,
            "type": "INVENTORY",
            "message": msg,
            "details": details
        }
