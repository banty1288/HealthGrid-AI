import React, { useEffect, useState } from 'react';
import { fetchDashboard, fetchPHCs, fetchAlerts } from '../api/client';
import type { DashboardSummary, PHCDetail, Alert } from '../types';
import { StatCard } from '../components/StatCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Building2, AlertTriangle, TrendingDown, Bed, Package, Users } from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [phcs, setPhcs] = useState<PHCDetail[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchDashboard(), fetchPHCs(), fetchAlerts()])
      .then(([summaryData, phcData, alertData]) => {
        setSummary(summaryData);
        setPhcs(phcData);
        setAlerts(alertData.slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!summary) return <div className="text-red-400 text-center p-8">Failed to load dashboard data</div>;

  const riskData = [
    { name: 'Normal', value: summary.phc_by_risk.NORMAL || 0, color: '#16a34a' },
    { name: 'Watch', value: summary.phc_by_risk.WATCH || 0, color: '#f59e0b' },
    { name: 'High', value: summary.phc_by_risk.HIGH || 0, color: '#ea580c' },
    { name: 'Critical', value: summary.phc_by_risk.CRITICAL || 0, color: '#dc2626' },
  ].filter(d => d.value > 0);

  const getRiskColor = (cat?: string) => {
    switch (cat?.toUpperCase()) {
      case 'CRITICAL': return '#dc2626';
      case 'HIGH': return '#ea580c';
      case 'WATCH': return '#f59e0b';
      default: return '#16a34a';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-100">National Healthcare Resilience Command Center</h2>
        <p className="text-sm text-gray-500 mt-1">⚠️ Prototype using synthetic data — not connected to real healthcare infrastructure</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="PHCs Monitored" value={summary.total_phcs} icon={Building2} colorClass="text-teal-400" />
        <StatCard title="Critical Alerts" value={summary.critical_alerts} icon={AlertTriangle} colorClass="text-red-500" />
        <StatCard title="Predicted Shortages" value={summary.predicted_shortages} icon={TrendingDown} colorClass="text-yellow-500" />
        <StatCard title="Available Beds" value={summary.available_beds} icon={Bed} colorClass="text-blue-400" />
        <StatCard title="Medicine Avail." value={`${summary.medicine_availability_pct.toFixed(1)}%`} icon={Package} colorClass="text-purple-400" />
        <StatCard title="Staff Avail." value={`${summary.staff_availability_pct.toFixed(1)}%`} icon={Users} colorClass="text-green-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col" style={{ height: '500px' }}>
          <h3 className="text-lg font-semibold mb-4 text-gray-200">National Health Map</h3>
          <div className="flex-1 rounded-lg overflow-hidden border border-gray-800">
            <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
              {phcs.map(phc => (
                <CircleMarker
                  key={phc.id}
                  center={[phc.latitude, phc.longitude]}
                  radius={6}
                  pathOptions={{
                    color: getRiskColor(phc.risk_category),
                    fillColor: getRiskColor(phc.risk_category),
                    fillOpacity: 0.7
                  }}
                >
                  <Popup>
                    <div className="text-gray-900 font-sans">
                      <strong className="block text-lg mb-1">{phc.name}</strong>
                      <p>State: {phc.state}</p>
                      <p>Risk: <span style={{ color: getRiskColor(phc.risk_category) }}>{phc.risk_category} ({phc.risk_score?.toFixed(1)})</span></p>
                      <Link to={`/phc/${phc.id}`} className="text-teal-600 underline text-sm mt-2 block">View Details →</Link>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4" style={{ height: '240px' }}>
            <h3 className="text-lg font-semibold mb-2 text-gray-200">Risk Distribution</h3>
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie data={riskData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                  {riskData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }} itemStyle={{ color: '#f3f4f6' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-200">Recent Alerts</h3>
            <div className="space-y-3 max-h-56 overflow-y-auto">
              {alerts.length === 0 ? <p className="text-gray-500">No recent alerts</p> : alerts.map(alert => (
                <div key={alert.id} className={`p-3 bg-gray-800/50 rounded-lg border-l-4 ${alert.severity === 'CRITICAL' ? 'border-red-500' : alert.severity === 'HIGH' ? 'border-orange-500' : 'border-yellow-500'}`}>
                  <div className="flex justify-between items-start">
                    <span className={`text-xs px-2 py-0.5 rounded font-semibold ${alert.severity === 'CRITICAL' ? 'bg-red-900/50 text-red-300' : 'bg-orange-900/50 text-orange-300'}`}>{alert.severity}</span>
                    <span className="text-xs text-gray-500">{new Date(alert.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-gray-300 mt-1 font-medium">{alert.message}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{alert.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
