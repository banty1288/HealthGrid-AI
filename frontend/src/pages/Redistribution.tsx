import React, { useEffect, useState } from 'react';
import { fetchRecommendations, approveRecommendation, rejectRecommendation, runSimulation } from '../api/client';
import type { Recommendation } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Check, X, ArrowRight, RefreshCw } from 'lucide-react';

export const Redistribution: React.FC = () => {
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);

  useEffect(() => { loadRecs(); }, []);

  const loadRecs = () => {
    setLoading(true);
    fetchRecommendations()
      .then(setRecs)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    setProcessing(id);
    try {
      if (action === 'approve') await approveRecommendation(id);
      else await rejectRecommendation(id);
      loadRecs();
    } catch (e: any) {
      alert(`Error: ${e.message}`);
    } finally {
      setProcessing(null);
    }
  };

  const handleRunOptimizer = async () => {
    setLoading(true);
    await runSimulation('run_optimizer');
    loadRecs();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-100">AI Resource Redistribution</h2>
        <button onClick={handleRunOptimizer}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors font-semibold">
          <RefreshCw size={16} /> Generate Recommendations
        </button>
      </div>

      {recs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-400 text-lg mb-4">No pending recommendations.</p>
          <p className="text-gray-500">Click "Generate Recommendations" to run the AI optimizer.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {recs.map(rec => (
            <div key={rec.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-sm hover:border-gray-700 transition-colors">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-sm font-medium text-teal-400 bg-teal-900/30 px-2 py-1 rounded">
                      Confidence: {(rec.confidence * 100).toFixed(0)}%
                    </span>
                    <span className={`text-sm font-medium px-2 py-1 rounded ${
                      rec.status === 'pending' ? 'bg-yellow-900/30 text-yellow-400' :
                      rec.status === 'approved' ? 'bg-green-900/30 text-green-400' :
                      'bg-red-900/30 text-red-400'
                    }`}>
                      {rec.status.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-gray-200 text-lg mb-2">
                    <span className="font-semibold">{rec.source_phc?.name || `PHC ${rec.source_phc_id}`}</span>
                    <ArrowRight className="text-teal-500" />
                    <span className="font-semibold">{rec.destination_phc?.name || `PHC ${rec.destination_phc_id}`}</span>
                  </div>
                  
                  <p className="text-gray-300">
                    Transfer <strong className="text-teal-300">{rec.quantity.toFixed(0)} units</strong> of{' '}
                    <strong className="text-teal-300">{rec.resource_name}</strong>
                  </p>
                  <p className="text-sm text-gray-500 mt-1">{rec.reason}</p>
                  {rec.expected_impact && (
                    <p className="text-sm text-green-400 mt-1">Impact: {rec.expected_impact}</p>
                  )}
                </div>

                {rec.status === 'pending' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleAction(rec.id, 'approve')} disabled={processing === rec.id}
                      className="flex items-center gap-2 bg-green-900/40 hover:bg-green-700 text-green-400 hover:text-white px-5 py-2.5 rounded-lg border border-green-800/50 transition-colors font-semibold disabled:opacity-50">
                      <Check size={18} /> Approve
                    </button>
                    <button onClick={() => handleAction(rec.id, 'reject')} disabled={processing === rec.id}
                      className="flex items-center gap-2 bg-red-900/40 hover:bg-red-700 text-red-400 hover:text-white px-5 py-2.5 rounded-lg border border-red-800/50 transition-colors font-semibold disabled:opacity-50">
                      <X size={18} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
