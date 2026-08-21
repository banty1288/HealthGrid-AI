import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPHCDetail, fetchInventory, fetchForecast } from '../api/client';
import type { PHCDetail as PHCDetailType, InventoryItem } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatCard } from '../components/StatCard';
import { RiskBadge } from '../components/RiskBadge';
import { Users, Bed, Activity, ShieldAlert, MapPin, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export const PHCDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [phc, setPhc] = useState<PHCDetailType | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      Promise.all([
        fetchPHCDetail(id),
        fetchInventory({ phc_id: id })
      ])
        .then(([phcData, invData]) => {
          setPhc(phcData);
          setInventory(invData);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!phc) return <div className="text-red-400 text-center p-8">PHC not found</div>;

  const riskScoreColor = (phc.risk_score || 0) > 80 ? 'text-red-400' : (phc.risk_score || 0) > 60 ? 'text-orange-400' : (phc.risk_score || 0) > 30 ? 'text-yellow-400' : 'text-green-400';

  // Risk factor bars
  const riskFactors = [
    { name: 'Stock Risk', value: phc.inventory_summary?.critical_items ? (phc.inventory_summary.critical_items / (phc.inventory_summary.total_items || 1)) * 100 : 0 },
    { name: 'Bed Pressure', value: phc.beds ? (phc.beds.occupied_beds / phc.beds.total_beds) * 100 : 0 },
    { name: 'Doctor Gap', value: phc.personnel ? (1 - phc.personnel.doctors_available / phc.personnel.doctors_required) * 100 : 0 },
    { name: 'Nurse Gap', value: phc.personnel ? (1 - phc.personnel.nurses_available / phc.personnel.nurses_required) * 100 : 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-100 flex items-center gap-3">
            {phc.name}
            <RiskBadge level={phc.risk_category || 'NORMAL'} score={phc.risk_score} />
          </h2>
          <div className="flex items-center gap-2 text-gray-400 mt-1">
            <MapPin size={14} /> {phc.district}, {phc.state} • Serves {phc.population_served.toLocaleString()} people
          </div>
        </div>
        <Link to={`/forecast?phc=${phc.id}`} className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors">
          <TrendingUp size={16} /> View Forecast
        </Link>
      </div>

      {/* Risk Score */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center gap-8">
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-1">Risk Score</p>
            <p className={`text-5xl font-bold ${riskScoreColor}`}>{phc.risk_score?.toFixed(1)}</p>
            <p className={`text-sm font-semibold ${riskScoreColor}`}>{phc.risk_category}</p>
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-400 mb-3">Risk Factor Breakdown</p>
            <div className="space-y-2">
              {riskFactors.map(f => (
                <div key={f.name} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-24">{f.name}</span>
                  <div className="flex-1 bg-gray-800 rounded-full h-3">
                    <div className={`h-3 rounded-full ${f.value > 70 ? 'bg-red-500' : f.value > 40 ? 'bg-yellow-500' : 'bg-green-500'}`}
                      style={{ width: `${Math.max(0, Math.min(100, f.value))}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 w-10 text-right">{f.value.toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Beds" value={phc.beds ? `${phc.beds.occupied_beds}/${phc.beds.total_beds}` : 'N/A'} icon={Bed} colorClass="text-blue-400" />
        <StatCard title="Doctors" value={phc.personnel ? `${phc.personnel.doctors_available}/${phc.personnel.doctors_required}` : 'N/A'} icon={Users} colorClass="text-teal-400" />
        <StatCard title="Nurses" value={phc.personnel ? `${phc.personnel.nurses_available}/${phc.personnel.nurses_required}` : 'N/A'} icon={Users} colorClass="text-purple-400" />
        <StatCard title="Active Alerts" value={phc.alerts?.filter(a => !a.resolved).length || 0} icon={ShieldAlert} colorClass="text-red-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h3 className="text-lg font-semibold mb-4 text-gray-200">Medicine Inventory</h3>
          <div className="overflow-y-auto max-h-80">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-gray-800"><tr>
                <th className="text-left px-3 py-2 text-gray-400">Medicine</th>
                <th className="text-right px-3 py-2 text-gray-400">Stock</th>
                <th className="text-right px-3 py-2 text-gray-400">Daily Use</th>
                <th className="text-right px-3 py-2 text-gray-400">Days Left</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-800">
                {inventory.map(item => {
                  const daysLeft = item.daily_consumption > 0 ? item.current_stock / item.daily_consumption : 999;
                  const isCritical = item.current_stock < item.reorder_level;
                  return (
                    <tr key={item.id} className={`hover:bg-gray-800/50 ${isCritical ? 'bg-red-900/10' : ''}`}>
                      <td className="px-3 py-2 text-gray-200">{item.medicine?.name}</td>
                      <td className={`px-3 py-2 text-right ${isCritical ? 'text-red-400 font-semibold' : 'text-gray-300'}`}>{item.current_stock.toFixed(0)}</td>
                      <td className="px-3 py-2 text-right text-gray-400">{item.daily_consumption.toFixed(1)}</td>
                      <td className="px-3 py-2 text-right">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${daysLeft < 5 ? 'bg-red-900/50 text-red-400' : daysLeft < 15 ? 'bg-yellow-900/50 text-yellow-400' : 'bg-green-900/50 text-green-400'}`}>
                          {daysLeft.toFixed(0)}d
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h3 className="text-lg font-semibold mb-4 text-gray-200">Active Alerts</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {(!phc.alerts || phc.alerts.length === 0) ? (
              <p className="text-gray-500">No active alerts</p>
            ) : phc.alerts.filter(a => !a.resolved).map(alert => (
              <div key={alert.id} className={`p-3 bg-gray-800/50 rounded-lg border-l-4 ${
                alert.severity === 'CRITICAL' ? 'border-red-500' : alert.severity === 'HIGH' ? 'border-orange-500' : 'border-yellow-500'
              }`}>
                <div className="flex justify-between items-start">
                  <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                    alert.severity === 'CRITICAL' ? 'bg-red-900/50 text-red-300' : 'bg-orange-900/50 text-orange-300'
                  }`}>{alert.severity}</span>
                </div>
                <p className="text-sm text-gray-300 mt-1">{alert.message}</p>
                <p className="text-xs text-gray-500 mt-0.5">{alert.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
