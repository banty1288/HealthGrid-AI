import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from datetime import datetime, timedelta

class DemandForecaster:
    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.metrics = {}
        self.is_trained = False
        self.last_dates = []
        self.last_values = []

    def _prepare_features(self, df):
        df['date'] = pd.to_datetime(df['date'])
        df = df.sort_values('date')
        df['day_of_week'] = df['date'].dt.dayofweek
        df['day_of_month'] = df['date'].dt.day
        df['month'] = df['date'].dt.month
        df['lag_1'] = df['consumption'].shift(1)
        df['lag_3'] = df['consumption'].shift(3)
        df['rolling_mean_7'] = df['consumption'].rolling(window=7).mean()
        return df.dropna()

    def train(self, historical_data):
        if not historical_data or len(historical_data) < 10:
            self.is_trained = False
            return

        df = pd.DataFrame(historical_data)
        if 'consumption' not in df.columns:
            # Synthetic consumption if missing, tied to patient count
            df['consumption'] = df['patient_count'] * 0.5 + np.random.normal(0, 2, len(df))

        self.last_dates = df['date'].tolist()
        self.last_values = df['consumption'].tolist()
        
        df = self._prepare_features(df)
        if len(df) < 5:
            self.is_trained = False
            return

        features = ['day_of_week', 'day_of_month', 'month', 'patient_count', 'disease_cases', 'lag_1', 'lag_3', 'rolling_mean_7']
        X = df[features]
        y = df['consumption']

        # Simple train/test split
        split_idx = int(len(X) * 0.8)
        X_train, X_test = X[:split_idx], X[split_idx:]
        y_train, y_test = y[:split_idx], y[split_idx:]

        self.model.fit(X_train, y_train)
        
        if len(X_test) > 0:
            preds = self.model.predict(X_test)
            self.metrics = {
                'mae': mean_absolute_error(y_test, preds),
                'rmse': np.sqrt(mean_squared_error(y_test, preds)),
                'r2': r2_score(y_test, preds)
            }
        else:
            self.metrics = {'mae': 0, 'rmse': 0, 'r2': 0}
            
        self.is_trained = True

    def predict(self, days_ahead=7):
        if not self.is_trained:
            # Fallback to simple moving average
            avg = np.mean(self.last_values[-7:]) if self.last_values else 10.0
            return [avg] * days_ahead

        predictions = []
        current_date = pd.to_datetime(self.last_dates[-1])
        current_patient_count = np.mean([d['patient_count'] for d in self.last_values[-7:]]) if isinstance(self.last_values[0], dict) else 50
        current_disease = current_patient_count * 0.1
        
        hist_vals = self.last_values[-7:]
        
        for i in range(days_ahead):
            next_date = current_date + timedelta(days=i+1)
            
            features = pd.DataFrame({
                'day_of_week': [next_date.dayofweek],
                'day_of_month': [next_date.day],
                'month': [next_date.month],
                'patient_count': [current_patient_count],
                'disease_cases': [current_disease],
                'lag_1': [hist_vals[-1]],
                'lag_3': [hist_vals[-3]],
                'rolling_mean_7': [np.mean(hist_vals[-7:])]
            })
            
            pred = self.model.predict(features)[0]
            predictions.append(pred)
            hist_vals.append(pred)

        return predictions

    def get_metrics(self):
        return self.metrics

    def predict_stockout(self, current_stock, predictions):
        stock = current_stock
        for idx, p in enumerate(predictions):
            stock -= p
            if stock <= 0:
                date = (datetime.now() + timedelta(days=idx+1)).strftime('%Y-%m-%d')
                return date, 0.9, idx + 1
        
        avg_p = np.mean(predictions) if predictions else 1
        days_rem = current_stock / avg_p if avg_p > 0 else 999
        return None, max(0, 1 - (days_rem / 30)), days_rem
