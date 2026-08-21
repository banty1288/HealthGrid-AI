import React, { useEffect, useState } from 'react';
import { fetchPHCs } from '../api/client';
import { PHC } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { RiskBadge } from '../components/RiskBadge';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export const PHCNetwork: React.FC = () => {
  const [phcs, setPhcs] = useState<PHC[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');

  useEffect(() => {
    fetchPHCs()
      .then(setPhcs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const filtered = phcs.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) && 
    (riskFilter === 'ALL' || p.risk_category === riskFilter)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-100">PHC Network</h2>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input 
            type="text" 
            placeholder="Search PHC..." 
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-10 pr-4 py-2 text-gray-200 focus:outline-none focus:border-teal-500"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select 
          className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:border-teal-500"
          value={riskFilter}
          onChange={e => setRiskFilter(e.target.value)}
        >
          <option value="ALL">All Risks</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="WATCH">Watch</option>
          <option value="NORMAL">Normal</option>
        </select>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-800 text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Location</th>
                <th className="px-6 py-4 font-medium">Tier</th>
                <th className="px-6 py-4 font-medium">Population</th>
                <th className="px-6 py-4 font-medium">Risk Status</th>
                <th className="px-6 py-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.map(phc => (
                <tr key={phc.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-200">{phc.name}</td>
                  <td className="px-6 py-4 text-gray-400">{phc.district}, {phc.state}</td>
                  <td className="px-6 py-4 text-gray-400">{phc.tier}</td>
                  <td className="px-6 py-4 text-gray-400">{phc.population_served.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <RiskBadge level={phc.risk_category || 'NORMAL'} score={phc.risk_score} />
                  </td>
                  <td className="px-6 py-4">
                    <Link to={`/phc/${phc.id}`} className="text-teal-400 hover:text-teal-300 font-medium">
                      Details
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No PHCs found matching criteria</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
