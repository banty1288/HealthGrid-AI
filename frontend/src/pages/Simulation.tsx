import React, { useState } from 'react';
import { runSimulation } from '../api/client';
import { Play, RotateCcw, TrendingUp, AlertTriangle, Users, Package, Zap, Calendar } from 'lucide-react';

const COMMANDS = [
  { label: 'Generate New Day', cmd: 'generate_day', icon: Calendar, color: 'bg-blue-600 hover:bg-blue-700', desc: 'Advance simulation by one day, consuming inventory' },
  { label: 'Run AI Forecast', cmd: 'run_forecast', icon: TrendingUp, color: 'bg-purple-600 hover:bg-purple-700', desc: 'Run demand forecasting for all PHCs' },
  { label: 'Run Optimizer', cmd: 'run_optimizer', icon: Zap, color: 'bg-teal-600 hover:bg-teal-700', desc: 'Generate redistribution recommendations' },
  { label: 'Reduce Inventory', cmd: 'reduce_inventory', icon: Package, color: 'bg-orange-600 hover:bg-orange-700', desc: 'Randomly reduce inventory at some PHCs' },
  { label: 'Reduce Staff', cmd: 'reduce_staff', icon: Users, color: 'bg-yellow-600 hover:bg-yellow-700', desc: 'Simulate staff shortage at some PHCs' },
  { label: 'Trigger Outbreak', cmd: 'trigger_outbreak', icon: AlertTriangle, color: 'bg-red-600 hover:bg-red-700', desc: 'Simulate a disease outbreak' },
];

export const Simulation: React.FC = () => {
  const [logs, setLogs] = useState<{ time: string; message: string; type: 'info' | 'success' | 'error' }[]>([]);
  const [running, setRunning] = useState(false);

  const executeCommand = async (command: string, label: string) => {
    setRunning(true);
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [{ time, message: `Executing: ${label}...`, type: 'info' }, ...prev]);
    try {
      const res = await runSimulation(command);
      setLogs(prev => [{ time: new Date().toLocaleTimeString(), message: `${label}: ${res.status || JSON.stringify(res)}`, type: 'success' }, ...prev]);
    } catch (e: any) {
      setLogs(prev => [{ time: new Date().toLocaleTimeString(), message: `${label} failed: ${e.message}`, type: 'error' }, ...prev]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-100">Simulation Controls</h2>
      <p className="text-sm text-gray-500">Control the simulation state. Each action modifies the backend database and affects all dashboards.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {COMMANDS.map(c => (
          <button key={c.cmd} onClick={() => executeCommand(c.cmd, c.label)} disabled={running}
            className={`${c.color} disabled:opacity-50 text-white font-semibold py-4 px-5 rounded-xl shadow transition-all text-left flex items-start gap-3`}>
            <c.icon size={20} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">{c.label}</p>
              <p className="text-xs opacity-75 mt-0.5">{c.desc}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 p-5 rounded-xl">
        <h3 className="text-sm text-gray-500 uppercase tracking-wider mb-4 font-semibold">Execution Log</h3>
        <div className="font-mono text-sm space-y-2 max-h-96 overflow-y-auto">
          {logs.map((log, i) => (
            <div key={i} className={`flex gap-3 ${log.type === 'success' ? 'text-green-400' : log.type === 'error' ? 'text-red-400' : 'text-gray-400'}`}>
              <span className="text-gray-600 shrink-0">[{log.time}]</span>
              <span>{log.type === 'success' ? '✓' : log.type === 'error' ? '✗' : '▶'} {log.message}</span>
            </div>
          ))}
          {logs.length === 0 && <div className="text-gray-600 italic">No commands executed yet. Click a button above to start.</div>}
        </div>
      </div>
    </div>
  );
};
