import pytest
import pandas as pd
from ml.risk_engine import RiskEngine
from ml.forecasting import DemandForecaster

def test_risk_engine():
    engine = RiskEngine()
    
    # Test high risk scenario
    data_high = {
        "inventories": [{"current_stock": 10, "reorder_level": 50}],
        "metrics": [{"patient_count": 100, "disease_cases": 150, "emergency_cases": 30}, {"patient_count": 150, "disease_cases": 150, "emergency_cases": 30}],
        "beds": {"total_beds": 100, "occupied_beds": 95},
        "personnel": {"doctors_available": 2, "doctors_required": 10, "nurses_available": 5, "nurses_required": 20}
    }
    
    risk = engine.calculate_phc_risk(data_high)
    assert risk["score"] > 70
    assert risk["category"] in ["HIGH", "CRITICAL"]

    # Test low risk scenario
    data_low = {
        "inventories": [{"current_stock": 100, "reorder_level": 20}],
        "metrics": [{"patient_count": 50, "disease_cases": 10, "emergency_cases": 2}, {"patient_count": 55, "disease_cases": 10, "emergency_cases": 2}],
        "beds": {"total_beds": 100, "occupied_beds": 20},
        "personnel": {"doctors_available": 10, "doctors_required": 10, "nurses_available": 20, "nurses_required": 20}
    }
    
    risk2 = engine.calculate_phc_risk(data_low)
    assert risk2["score"] < 40
    assert risk2["category"] in ["NORMAL", "WATCH"]

def test_demand_forecaster():
    forecaster = DemandForecaster()
    
    # Generate some dummy historical data
    dates = pd.date_range(start="2023-01-01", periods=30)
    history = [
        {"date": d.strftime("%Y-%m-%d"), "patient_count": 100, "disease_cases": 20, "consumption": 50}
        for d in dates
    ]
    
    forecaster.train(history)
    predictions = forecaster.predict(days_ahead=7)
    
    assert len(predictions) == 7
    metrics = forecaster.get_metrics()
    assert "mae" in metrics
    assert "rmse" in metrics
    assert "r2" in metrics
