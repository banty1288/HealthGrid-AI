import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Building2, Package, TrendingUp, AlertTriangle, 
  ArrowLeftRight, Users, Zap, Brain, Settings, Menu, X 
} from 'lucide-react';
import { fetchEmergencyStatus } from '../api/client';
import { EmergencyStatus } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [emergency, setEmergency] = useState<EmergencyStatus | null>(null);

  useEffect(() => {
    fetchEmergencyStatus().then(setEmergency).catch(() => {});
  }, []);

  const navItems = [
    { name: 'Overview', path: '/', icon: LayoutDashboard },
    { name: 'PHC Network', path: '/phcs', icon: Building2 },
    { name: 'Inventory', path: '/inventory', icon: Package },
    { name: 'Forecasting', path: '/forecast', icon: TrendingUp },
    { name: 'Alerts', path: '/alerts', icon: AlertTriangle },
    { name: 'Redistribution', path: '/redistribution', icon: ArrowLeftRight },
    { name: 'Workforce', path: '/workforce', icon: Users },
    { name: 'Emergency Mode', path: '/emergency', icon: Zap },
    { name: 'Federated AI', path: '/federated', icon: Brain },
    { name: 'Simulation', path: '/simulation', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-gray-800 transition-transform transform ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:inset-0`}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-800">
          <div>
            <h1 className="text-xl font-bold text-teal-500">HEALTHGRID AI</h1>
            <p className="text-xs text-gray-400">Command Center</p>
          </div>
          <button className="md:hidden" onClick={() => setMobileOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center px-3 py-2 rounded-md transition-colors ${isActive ? 'bg-teal-900/50 text-teal-400' : 'hover:bg-gray-800 text-gray-300'}`
              }
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 border-b border-gray-800 bg-gray-900 shadow-sm z-10">
          <button className="md:hidden mr-4" onClick={() => setMobileOpen(true)}>
            <Menu size={24} />
          </button>
          <div className="flex-1 flex items-center">
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <span className="text-sm font-medium text-gray-300">System Operational</span>
            </div>
          </div>
        </header>

        {emergency?.active && (
          <div className="bg-red-900/50 border-b border-red-700 p-2 text-center text-red-200 animate-pulse font-semibold">
            EMERGENCY ACTIVE: {emergency.scenario}
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gray-950">
          {children}
        </main>
      </div>
    </div>
  );
};
