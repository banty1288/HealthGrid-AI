import React, { useEffect, useState } from 'react';
import { fetchInventory } from '../api/client';
import type { InventoryItem } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';

export const Inventory: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('');

  useEffect(() => {
    fetchInventory()
      .then(setItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const states = [...new Set(items.map(i => i.phc?.state).filter(Boolean))].sort();

  const enriched = items.map(i => ({
    ...i,
    days_remaining: i.daily_consumption > 0 ? i.current_stock / i.daily_consumption : 999,
    is_critical: i.current_stock < i.reorder_level,
  }));

  const filtered = enriched.filter(i => {
    if (filter === 'CRITICAL' && !i.is_critical) return false;
    if (stateFilter && i.phc?.state !== stateFilter) return false;
    return true;
  });

  // Sort: critical items first
  filtered.sort((a, b) => a.days_remaining - b.days_remaining);

  // Chart data for top critical items
  const criticalChart = filtered.filter(i => i.is_critical).slice(0, 10).map(i => ({
    name: `${i.medicine?.name?.substring(0, 8)} (${i.phc?.name?.substring(0, 12)})`,
    stock: Math.round(i.current_stock),
    reorder: Math.round(i.reorder_level),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-100">National Inventory</h2>
        <div className="flex gap-3">
          <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-gray-200 text-sm"
            value={stateFilter} onChange={e => setStateFilter(e.target.value)}>
            <option value="">All States</option>
            {states.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <div className="flex gap-1 bg-gray-900 rounded-lg p-1">
            <button className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filter === 'ALL' ? 'bg-teal-900/50 text-teal-400' : 'text-gray-400 hover:text-gray-200'}`}
              onClick={() => setFilter('ALL')}>All</button>
            <button className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filter === 'CRITICAL' ? 'bg-red-900/50 text-red-400' : 'text-gray-400 hover:text-gray-200'}`}
              onClick={() => setFilter('CRITICAL')}>Critical Only</button>
          </div>
        </div>
      </div>

      {criticalChart.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h3 className="text-lg font-semibold text-gray-200 mb-4">Critical Stock Levels</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={criticalChart} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis type="number" tick={{ fill: '#9ca3af' }} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#9ca3af', fontSize: 11 }} width={150} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }} />
              <Bar dataKey="stock" fill="#ef4444" name="Current Stock" />
              <Bar dataKey="reorder" fill="#374151" name="Reorder Level" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-800 text-gray-400">
              <tr>
                <th className="px-4 py-3 font-medium">Medicine</th>
                <th className="px-4 py-3 font-medium">PHC</th>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium text-right">Stock</th>
                <th className="px-4 py-3 font-medium text-right">Daily Use</th>
                <th className="px-4 py-3 font-medium text-right">Reorder</th>
                <th className="px-4 py-3 font-medium text-right">Days Left</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.slice(0, 100).map(item => (
                <tr key={item.id} className={`hover:bg-gray-800/50 ${item.is_critical ? 'bg-red-900/5' : ''}`}>
                  <td className="px-4 py-3 font-medium text-gray-200">{item.medicine?.name}</td>
                  <td className="px-4 py-3">
                    <Link to={`/phc/${item.phc_id}`} className="text-teal-400 hover:text-teal-300">{item.phc?.name}</Link>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{item.phc?.state}</td>
                  <td className={`px-4 py-3 text-right ${item.is_critical ? 'text-red-400 font-semibold' : 'text-gray-300'}`}>{item.current_stock.toFixed(0)}</td>
                  <td className="px-4 py-3 text-right text-gray-400">{item.daily_consumption.toFixed(1)}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{item.reorder_level.toFixed(0)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      item.days_remaining < 5 ? 'bg-red-900/50 text-red-400' :
                      item.days_remaining < 14 ? 'bg-yellow-900/50 text-yellow-400' :
                      'bg-green-900/50 text-green-400'
                    }`}>{item.days_remaining.toFixed(0)}d</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length > 100 && <p className="text-center text-gray-500 py-3 text-sm">Showing 100 of {filtered.length} items</p>}
      </div>
    </div>
  );
};
