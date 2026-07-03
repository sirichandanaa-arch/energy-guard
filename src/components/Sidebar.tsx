/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  ShieldAlert, 
  TrendingUp, 
  MessageSquareCode, 
  ThumbsUp, 
  Bell, 
  FileSpreadsheet, 
  Sliders, 
  LogOut, 
  Zap, 
  User, 
  RefreshCw 
} from 'lucide-react';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  role: string;
  setRole: (role: string) => void;
  onLogout: () => void;
  alertCount: number;
  criticalCount: number;
  simulationActive: boolean;
  toggleSimulation: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({
  activePage,
  setActivePage,
  role,
  setRole,
  onLogout,
  alertCount,
  criticalCount,
  simulationActive,
  toggleSimulation,
  isOpen = false,
  onClose
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'live', label: 'Live Monitoring', icon: Activity },
    { id: 'anomaly', label: 'Anomaly Detection', icon: ShieldAlert, badge: criticalCount > 0 ? `${criticalCount} Spike` : undefined },
    { id: 'forecasting', label: 'Forecasting', icon: TrendingUp },
    { id: 'ai-assistant', label: 'AI Assistant', icon: MessageSquareCode, highlight: true },
    { id: 'recommendations', label: 'Recommendations', icon: ThumbsUp },
    { id: 'alerts', label: 'Alerts', icon: Bell, badgeCount: alertCount },
    { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
    { id: 'settings', label: 'Settings', icon: Sliders }
  ];

  const roles = [
    'Facility Manager',
    'Hostel Warden',
    'Electrical Maintenance Team',
    'Sustainability Committee',
    'University Administration'
  ];

  return (
    <aside 
      id="app-sidebar" 
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col justify-between h-screen font-sans select-none shrink-0 transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      
      {/* Top Brand Block */}
      <div className="p-6 border-b border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">Energy Guard</h1>
              <p className="text-[9px] text-blue-400 tracking-wider uppercase font-mono leading-none">
                UNICON Analytics Engine
              </p>
            </div>
          </div>
          {onClose && (
            <button 
              onClick={onClose}
              className="lg:hidden p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Close Navigation"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <p className="text-[10px] text-slate-500 leading-tight">
          Transforming energy data into intelligent decisions.
        </p>
      </div>

      {/* User Administrative Identity Card */}
      <div className="px-4 py-3 bg-slate-950/40 border-b border-slate-800">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-7 h-7 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
            <User className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="overflow-hidden">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">
              Active Profile
            </span>
            <span className="block text-xs font-semibold text-white truncate mt-0.5">
              {role}
            </span>
          </div>
        </div>
        
        {/* Quick Role Switcher */}
        <div className="mt-1">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-medium text-slate-400 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            {roles.map(r => (
              <option key={r} value={r} className="bg-slate-900 text-slate-300">
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Menu List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group cursor-pointer ${
                isActive 
                  ? 'bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 font-semibold' 
                  : item.highlight
                    ? 'text-sky-400 hover:bg-slate-800 hover:text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-4.5 w-4.5 transition-transform duration-150 group-hover:scale-105 ${
                  isActive ? 'text-blue-400' : item.highlight ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                <span>{item.label}</span>
              </div>

              {/* Badges and Counts */}
              {item.badge && (
                <span className="px-1.5 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-[9px] font-mono font-bold uppercase animate-pulse">
                  {item.badge}
                </span>
              )}
              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                <span className={`h-5 min-w-5 px-1 rounded-full flex items-center justify-center text-[10px] font-mono font-bold leading-none border ${
                  isActive 
                    ? 'bg-blue-500 text-white border-blue-500' 
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}>
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Live Simulation Control Dashboard */}
      <div className="p-4 bg-slate-950/60 border-t border-slate-800 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className={`h-2 w-2 rounded-full ${simulationActive ? 'bg-emerald-500 animate-ping' : 'bg-slate-500'}`} />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Live Feed
            </span>
          </div>
          <button 
            onClick={toggleSimulation}
            className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-sky-400 transition-colors cursor-pointer"
            title="Toggle Live Telemetry Simulation"
          >
            <RefreshCw className={`h-3 w-3 ${simulationActive ? 'animate-spin' : ''}`} />
          </button>
        </div>
        
        <div className="text-[11px] text-slate-500 leading-normal bg-slate-900 p-2 rounded border border-slate-800">
          <span className="block font-mono text-slate-400">UNICON Grid State</span>
          <p className="text-[10px] mt-0.5">
            {simulationActive 
              ? 'Telemetry active: updates occurring in real-time.' 
              : 'Telemetry paused: showing frozen UNICON baseline.'}
          </p>
        </div>
      </div>

      {/* Logout Footer Section */}
      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 p-3 rounded-lg flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest leading-none font-semibold mb-1">
              Data Source
            </span>
            <span className="text-xs text-slate-300 font-medium leading-none">
              UNICON Dataset
            </span>
          </div>
          <button
            onClick={onLogout}
            className="p-1.5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 border border-transparent hover:border-red-500/20 rounded-lg transition-all cursor-pointer"
            title="Sign Out of Session"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

    </aside>
  );
}
