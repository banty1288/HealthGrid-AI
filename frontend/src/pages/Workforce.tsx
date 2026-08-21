import React, { useEffect, useState } from 'react';
import { fetchWorkforce } from '../api/client';
import type { WorkforceItem } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatCard } from '../components/StatCard';
import { Users, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export const Workforce: React.FC = () => {
  const [data, setData] = useState<WorkforceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkforce()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const totalDocRequired = data.reduce((s, d) => s + d.doctors.required, 0);
  const totalDocAvailable = data.reduce((s, d) => s + d.doctors.available, 0);
  const totalNurseRequired = data.reduce((s, d) => s + d.nurses.required, 0);
  const totalNurseAvailable = data.reduce((s, d) => s + d.nurses.available, 0);
  const understaffed = data.filter(d => d.status === 'CRITICAL').length;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-100">Workforce Management</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Doctors" value={`${totalDocAvailable}/${totalDocRequired}`} icon={Users} colorClass="text-teal-400" />
        <StatCard title="Total Nurses" value={`${totalNurseAvailable}/${totalNurseRequired}`} icon={Users} colorClass="text-purple-400" />
        <StatCard title="Doctor Fill Rate" value={`${((totalDocAvailable / totalDocRequired) * 100).toFixed(0)}%`} icon={Users} colorClass="text-blue-400" />
        <StatCard title="Understaffed PHCs" value={understaffed} icon={AlertTriangle} colorClass="text-red-500" />
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-800 text-gray-400">
              <tr>
                <th className="px-4 py-3 font-medium">PHC</th>
                <th className="px-4 py-3 font-medium text-right">Doctors (Avail/Req)</th>
                <th className="px-4 py-3 font-medium text-right">Doctor Gap</th>
                <th className="px-4 py-3 font-medium text-right">Nurses (Avail/Req)</th>
                <th className="px-4 py-3 font-medium text-right">Nurse Gap</th>
                <th className="px-4 py-3 font-medium text-center">Status</th>
                <th className="px-4 py-3 font-medium">AI Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {data.map(item => (
                <tr key={item.phc_id} className={`hover:bg-gray-800/50 ${item.status === 'CRITICAL' ? 'bg-red-900/5' : ''}`}>
                  <td className="px-4 py-3 font-medium text-gray-200">{item.phc_name}</td>
                  <td className={`px-4 py-3 text-right ${item.doctors.gap > 0 ? 'text-red-400' : 'text-gray-300'}`}>
                    {item.doctors.available}/{item.doctors.required}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {item.doctors.gap > 0 ? <span className="text-red-400 font-semibold">-{item.doctors.gap}</span> : <span className="text-green-400">OK</span>}
                  </td>
                  <td className={`px-4 py-3 text-right ${item.nurses.gap > 0 ? 'text-red-400' : 'text-gray-300'}`}>
                    {item.nurses.available}/{item.nurses.required}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {item.nurses.gap > 0 ? <span className="text-red-400 font-semibold">-{item.nurses.gap}</span> : <span className="text-green-400">OK</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${item.status === 'CRITICAL' ? 'bg-red-900/50 text-red-400' : 'bg-green-900/50 text-green-400'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {item.recommendations.length > 0 ? item.recommendations[0] : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
