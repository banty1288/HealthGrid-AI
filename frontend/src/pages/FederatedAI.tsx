import React, { useEffect, useState } from 'react';
import { fetchFederatedStatus, runFederated } from '../api/client';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Play, CheckCircle, ArrowDown, Brain, Server } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export const FederatedAI: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  useEffect(() => { loadStatus(); }, []);

  const loadStatus = () => {
    fetchFederatedStatus()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = await runFederated();
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setRunning(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const rounds = data?.rounds || [];
  const nodeNames = data?.node_names || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-100">Federated AI Learning</h2>
        <button onClick={handleRun} disabled={running}
          className="flex items-center gap-2 px-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-700 text-white rounded-lg font-semibold transition-colors">
          {running ? 'Training...' : <><Play size={16} /> Run Federated Training</>}
        </button>
      </div>

      <div className="bg-yellow-900/20 border border-yellow-900/50 p-4 rounded-xl text-yellow-200 text-sm">
        ⚠️ <strong>Simulation Disclaimer:</strong> This demonstrates the federated learning concept. Local models train on synthetic data at each PHC node, 
        and only model parameter updates (not raw data) are shared. No real privacy-preserving cryptographic protocols are implemented.
      </div>

      {/* Architecture Visualization */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-200 mb-6 text-center">Federated Learning Architecture</h3>
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-4">
            {nodeNames.map((name: string, i: number) => (
              <div key={i} className="bg-gray-800 border border-teal-800/50 rounded-xl p-4 text-center min-w-[120px]">
                <Server className="w-8 h-8 text-teal-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-200">{name}</p>
                <p className="text-xs text-gray-500">Local Model</p>
                {rounds.length > 0 && <CheckCircle className="w-4 h-4 text-green-400 mx-auto mt-2" />}
              </div>
            ))}
          </div>
          <ArrowDown className="w-6 h-6 text-teal-400" />
          <div className="bg-teal-900/30 border border-teal-700 rounded-xl p-4 text-center max-w-xs">
            <p className="text-sm font-semibold text-teal-300">Secure Parameter Updates</p>
            <p className="text-xs text-gray-400">Only model weights shared — no raw patient data</p>
          </div>
          <ArrowDown className="w-6 h-6 text-teal-400" />
          <div className="bg-gray-800 border-2 border-teal-500 rounded-xl p-4 text-center min-w-[200px]">
            <Brain className="w-10 h-10 text-teal-400 mx-auto mb-2" />
            <p className="text-lg font-bold text-gray-100">Global Model</p>
            <p className="text-xs text-gray-400">FedAvg Aggregation</p>
            {rounds.length > 0 && (
              <p className="text-sm text-teal-400 mt-2 font-semibold">
                Loss: {data.final_metrics?.avg_global_loss?.toFixed(4) || 'N/A'}
              </p>
            )}
          </div>
          <ArrowDown className="w-6 h-6 text-teal-400" />
          <div className="bg-teal-900/30 border border-teal-700 rounded-xl p-4 text-center max-w-xs">
            <p className="text-sm font-semibold text-teal-300">Updated Local Models</p>
            <p className="text-xs text-gray-400">Global model distributed back to all nodes</p>
          </div>
        </div>
      </div>

      {/* Training Results */}
      {rounds.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-sm text-gray-400 mb-1">Rounds Completed</p>
              <p className="text-3xl font-bold text-teal-400">{data.rounds_completed}</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-sm text-gray-400 mb-1">Avg Local Loss</p>
              <p className="text-3xl font-bold text-yellow-400">{data.final_metrics?.avg_local_loss?.toFixed(4)}</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-sm text-gray-400 mb-1">Avg Global Loss</p>
              <p className="text-3xl font-bold text-green-400">{data.final_metrics?.avg_global_loss?.toFixed(4)}</p>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Model Performance Across Rounds</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={rounds}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="round" label={{ value: 'Round', position: 'insideBottomRight', offset: -5, fill: '#9ca3af' }} tick={{ fill: '#9ca3af' }} />
                <YAxis tick={{ fill: '#9ca3af' }} label={{ value: 'Loss (MSE)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }} />
                <Legend />
                <Line type="monotone" dataKey="avg_local_loss" stroke="#f59e0b" strokeWidth={2} name="Avg Local Loss" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="avg_global_loss" stroke="#14b8a6" strokeWidth={2} name="Avg Global Loss" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Training Rounds Detail</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-700">
                  <th className="text-left p-3 text-gray-400">Round</th>
                  <th className="text-right p-3 text-gray-400">Avg Local Loss</th>
                  <th className="text-right p-3 text-gray-400">Avg Global Loss</th>
                  <th className="text-right p-3 text-gray-400">Improvement</th>
                </tr></thead>
                <tbody>
                  {rounds.map((r: any) => (
                    <tr key={r.round} className="border-b border-gray-800 hover:bg-gray-800/50">
                      <td className="p-3 text-gray-200 font-medium">Round {r.round}</td>
                      <td className="p-3 text-right text-yellow-400">{r.avg_local_loss?.toFixed(4)}</td>
                      <td className="p-3 text-right text-teal-400">{r.avg_global_loss?.toFixed(4)}</td>
                      <td className="p-3 text-right">
                        <span className={r.improvement > 0 ? 'text-green-400' : 'text-red-400'}>
                          {r.improvement > 0 ? '+' : ''}{r.improvement?.toFixed(4)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
