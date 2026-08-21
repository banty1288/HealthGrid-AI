import React, { useEffect, useState } from 'react';
import { fetchForecast, fetchPHCs } from '../api/client';
import type { ForecastResult, PHCDetail } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useSearchParams } from 'react-router-dom';

export const Forecast: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [phcs, setPhcs] = useState<PHCDetail[]>([]);
  const [selectedPhc, setSelectedPhc] = useState<string>(searchParams.get('phc') || '1');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPHCs().then(setPhcs).catch(console.error);
  }, []);

  useEffect(() => {
    loadForecast();
  }, [selectedPhc]);

  const loadForecast = () => {
    setLoading(true);
    setError('');
    fetchForecast(selectedPhc)
      .then(setForecast)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  // Build chart data combining historical and forecast
  const chartData = forecast ? [
    ...forecast.historical.map(h => ({
      date: h.date?.substring(5) || '',
      historical: h.consumption,
      forecast: null as number | null,
    })),
    ...forecast.forecast_series.map(f => ({
      date: f.date?.substring(5) || '',
      historical: null as number | null,
      forecast: f.predicted,
    })),
  ] : [];

  const totalPredicted = forecast?.predicted_demand?.reduce((a, b) => a + b, 0) || 0;
  const avgDaily = forecast?.predicted_demand?.length ? totalPredicted / forecast.predicted_demand.length : 0;
  const phcName = phcs.find(p => String(p.id) === selectedPhc)?.name || `PHC ${selectedPhc}`;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-100">AI Demand Forecasting</h2>

      <div className="flex flex-wrap gap-4">
        <select className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-gray-200 min-w-[200px]"
          value={selectedPhc} onChange={e => setSelectedPhc(e.target.value)}>
          {phcs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          {phcs.length === 0 && <option value="1">PHC 1</option>}
        </select>
      </div>

      {loading ? <LoadingSpinner /> : error ? (
        <div className="bg-red-900/20 border border-red-800 rounded-xl p-4 text-red-300">{error}</div>
      ) : forecast && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h3 className="text-lg font-semibold mb-4 text-gray-200">
              Demand Forecast — {phcName}
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }} itemStyle={{ color: '#f3f4f6' }} />
                  <Legend />
                  <Line type="monotone" dataKey="historical" stroke="#0ea5e9" strokeWidth={2} dot={false} name="Historical Consumption" connectNulls={false} />
                  <Line type="monotone" dataKey="forecast" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} name="Predicted Demand" connectNulls={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="text-lg font-semibold mb-4 text-gray-200">Stock-out Prediction</h3>
              <div className="text-center py-4 space-y-3">
                <div>
                  <p className="text-sm text-gray-400">Stock-out Probability</p>
                  <p className={`text-4xl font-bold ${forecast.stock_out_probability > 0.7 ? 'text-red-500' : forecast.stock_out_probability > 0.4 ? 'text-yellow-500' : 'text-green-500'}`}>
                    {(forecast.stock_out_probability * 100).toFixed(0)}%
                  </p>
                </div>
                {forecast.stock_out_date && (
                  <div>
                    <p className="text-sm text-gray-400">Expected Stock-out Date</p>
                    <p className="text-xl font-bold text-red-400">{forecast.stock_out_date}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-400">Confidence</p>
                  <p className="text-xl font-bold text-teal-400">{(forecast.confidence * 100).toFixed(0)}%</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="text-lg font-semibold mb-3 text-gray-200">Model Metrics</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-400">MAE</span><span className="text-gray-200 font-mono">{forecast.metrics.mae?.toFixed(3) || 'N/A'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">RMSE</span><span className="text-gray-200 font-mono">{forecast.metrics.rmse?.toFixed(3) || 'N/A'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">R²</span><span className="text-gray-200 font-mono">{forecast.metrics.r2?.toFixed(3) || 'N/A'}</span></div>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="text-lg font-semibold mb-3 text-gray-200">Explainable AI</h3>
              <div className="space-y-3 text-sm">
                <div><strong className="text-teal-400">WHAT:</strong> <span className="text-gray-300">Predicted avg daily demand of {avgDaily.toFixed(1)} units over next 7 days.</span></div>
                <div><strong className="text-teal-400">WHY:</strong> <span className="text-gray-300">Based on historical consumption patterns, patient footfall trends, and seasonal factors.</span></div>
                {forecast.stock_out_date && (
                  <div><strong className="text-teal-400">WHEN:</strong> <span className="text-gray-300">Stock-out expected by {forecast.stock_out_date}.</span></div>
                )}
                <div><strong className="text-teal-400">ACTION:</strong> <span className="text-gray-300">
                  {forecast.stock_out_probability > 0.6 ? 'Immediate restock recommended. Check redistribution page for transfer options.' : 'Continue monitoring. Current stock levels are adequate.'}
                </span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
