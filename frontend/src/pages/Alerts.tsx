import React, { useEffect, useState } from 'react';
import { fetchAlerts, resolveAlert } from '../api/client';
import type { Alert } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { CheckCircle } from 'lucide-react';

export const Alerts: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('');

  useEffect(() => { loadAlerts(); }, []);

  const loadAlerts = () => {
    setLoading(true);
    fetchAlerts()
      .then(setAlerts)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleResolve = async (id: number) => {
    try {
      await resolveAlert(id);
      loadAlerts();
    } catch (e) { console.error(e); }
  };

  if (loading) return <LoadingSpinner />;

  const filtered = severityFilter ? alerts.filter(a => a.severity === severityFilter) : alerts;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-100">Alert Center</h2>
        <div className="flex gap-2">
          {['', 'CRITICAL', 'HIGH', 'MEDIUM'].map(s => (
            <button key={s} onClick={() => setSeverityFilter(s)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                severityFilter === s ? (s === 'CRITICAL' ? 'bg-red-900/50 text-red-400' : s === 'HIGH' ? 'bg-orange-900/50 text-orange-400' : 'bg-teal-900/50 text-teal-400') : 'text-gray-400 hover:text-gray-200'
              }`}>{s || 'All'}</button>
          ))}
        </div>
      </div>

      <p className="text-sm text-gray-500">{filtered.length} alert(s) found</p>

      <div className="space-y-3">
        {filtered.map(alert => (
          <div key={alert.id} className={`bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-start gap-4 border-l-4 ${
            alert.severity === 'CRITICAL' ? 'border-l-red-500' :
            alert.severity === 'HIGH' ? 'border-l-orange-500' :
            alert.severity === 'MEDIUM' ? 'border-l-yellow-500' : 'border-l-blue-500'
          }`}>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    alert.severity === 'CRITICAL' ? 'bg-red-900/50 text-red-400' :
                    alert.severity === 'HIGH' ? 'bg-orange-900/50 text-orange-400' :
                    'bg-yellow-900/50 text-yellow-400'
                  }`}>{alert.severity}</span>
                  <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">{alert.type}</span>
                </div>
                <span className="text-gray-500 text-xs">{new Date(alert.created_at).toLocaleString()}</span>
              </div>
              <h3 className="text-base font-medium text-gray-200">{alert.message}</h3>
              {alert.details && <p className="text-sm text-gray-400 mt-1">{alert.details}</p>}
            </div>
            {!alert.resolved && (
              <button onClick={() => handleResolve(alert.id)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors text-sm">
                <CheckCircle size={16} className="text-teal-500" /> Resolve
              </button>
            )}
          </div>
        ))}
        {filtered.length === 0 && <p className="text-gray-400 text-center py-8">No alerts found.</p>}
      </div>
    </div>
  );
};
