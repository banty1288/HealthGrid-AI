import React, { useEffect, useState } from 'react';
import { fetchEmergencyStatus, activateEmergency, deactivateEmergency, runSimulation } from '../api/client';
import type { EmergencyStatus } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const SCENARIOS = [
  { value: 'dengue', label: 'Dengue Outbreak' },
  { value: 'flood', label: 'Flood Disaster' },
  { value: 'heatwave', label: 'Heatwave' },
  { value: 'respiratory', label: 'Respiratory Outbreak' },
  { value: 'epidemic', label: 'Generic Epidemic' },
];

export const Emergency: React.FC = () => {
  const [status, setStatus] = useState<EmergencyStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [scenario, setScenario] = useState('dengue');

  useEffect(() => { loadStatus(); }, []);

  const loadStatus = () => {
    setLoading(true);
    fetchEmergencyStatus()
      .then(setStatus)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleActivate = async () => {
    if (!confirm('Are you sure you want to activate emergency mode? This will modify simulation state.')) return;
    setActivating(true);
    try {
      await activateEmergency(scenario);
      loadStatus();
    } catch (e) {
      console.error(e);
    } finally {
      setActivating(false);
    }
  };

  const handleDeactivate = async () => {
    await deactivateEmergency();
    loadStatus();
  };

  const handleRunOptimizer = async () => {
    await runSimulation('run_optimizer');
    alert('Optimizer has generated new redistribution recommendations');
  };

  if (loading) return <LoadingSpinner />;

  const isActive = status?.active;
  const before = status?.metrics_before;
  const after = status?.metrics_after;

  const comparisonData = before && after ? [
    { metric: 'Bed Occupancy', Before: before.occupied_beds || 0, After: after.occupied_beds || 0 },
    { metric: 'Daily Consumption', Before: Math.round(before.daily_consumption || 0), After: Math.round(after.daily_consumption || 0) },
  ] : [];

  const pctChange = (b: number, a: number) => b > 0 ? `+${(((a - b) / b) * 100).toFixed(0)}%` : 'N/A';

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-100">Emergency Mode</h2>

      <div className={`p-8 rounded-2xl border-2 text-center transition-colors ${
        isActive ? 'bg-red-950/50 border-red-500' : 'bg-green-950/30 border-green-700'
      }`}>
        {isActive ? (
          <>
            <AlertTriangle className="w-20 h-20 text-red-500 mx-auto mb-4 animate-pulse" />
            <h1 className="text-4xl font-bold text-red-400 mb-2">EMERGENCY ACTIVE</h1>
            <p className="text-xl text-red-200 mb-6">Scenario: {SCENARIOS.find(s => s.value === status?.scenario)?.label || status?.scenario}</p>
            <div className="flex gap-4 justify-center">
              <button onClick={handleDeactivate}
                className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-lg transition-colors">
                DEACTIVATE EMERGENCY
              </button>
              <button onClick={handleRunOptimizer}
                className="px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-lg transition-colors">
                <Zap className="inline w-5 h-5 mr-2" />RUN AI OPTIMIZER
              </button>
            </div>
          </>
        ) : (
          <>
            <ShieldCheck className="w-20 h-20 text-green-500 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-green-400 mb-6">NORMAL OPERATIONS</h1>
            <div className="max-w-md mx-auto space-y-4">
              <select className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-gray-200"
                value={scenario} onChange={e => setScenario(e.target.value)}>
                {SCENARIOS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <button onClick={handleActivate} disabled={activating}
                className="w-full px-8 py-3 bg-red-600/20 hover:bg-red-600 border border-red-600 text-red-100 hover:text-white rounded-xl font-bold text-lg transition-colors disabled:opacity-50">
                {activating ? 'ACTIVATING...' : 'ACTIVATE EMERGENCY PROTOCOL'}
              </button>
            </div>
          </>
        )}
      </div>

      {isActive && before && after && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-900 p-5 rounded-xl border border-gray-800">
              <p className="text-sm text-gray-400 mb-1">Bed Occupancy Change</p>
              <p className="text-2xl font-bold text-red-400">{pctChange(before.occupied_beds, after.occupied_beds)}</p>
              <p className="text-xs text-gray-500">{before.occupied_beds} → {after.occupied_beds}</p>
            </div>
            <div className="bg-gray-900 p-5 rounded-xl border border-gray-800">
              <p className="text-sm text-gray-400 mb-1">Medicine Demand Change</p>
              <p className="text-2xl font-bold text-red-400">{pctChange(before.daily_consumption, after.daily_consumption)}</p>
              <p className="text-xs text-gray-500">{Math.round(before.daily_consumption)} → {Math.round(after.daily_consumption)}</p>
            </div>
            <div className="bg-gray-900 p-5 rounded-xl border border-gray-800">
              <p className="text-sm text-gray-400 mb-1">Scenario Type</p>
              <p className="text-2xl font-bold text-orange-400">{status?.scenario?.toUpperCase()}</p>
            </div>
            <div className="bg-gray-900 p-5 rounded-xl border border-gray-800">
              <p className="text-sm text-gray-400 mb-1">Demand Multiplier</p>
              <p className="text-2xl font-bold text-yellow-400">{status?.demand_multiplier}x</p>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Before vs After Comparison</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="metric" tick={{ fill: '#9ca3af' }} />
                <YAxis tick={{ fill: '#9ca3af' }} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }} />
                <Legend />
                <Bar dataKey="Before" fill="#3b82f6" />
                <Bar dataKey="After" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
};
