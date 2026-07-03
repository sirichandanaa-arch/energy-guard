/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import KPICards from './components/KPICards';
import ChartsView from './components/ChartsView';
import LiveMonitoring from './components/LiveMonitoring';
import AnomalyDetection from './components/AnomalyDetection';
import Forecasting from './components/Forecasting';
import AIAssistant from './components/AIAssistant';
import Recommendations from './components/Recommendations';
import Alerts from './components/Alerts';
import Reports from './components/Reports';

import { 
  buildings as initialBuildings, 
  anomalies as initialAnomalies, 
  recommendations as initialRecommendations, 
  alerts as initialAlerts,
  BuildingData,
  Anomaly,
  Recommendation,
  Alert
} from './data/uniconDataset';
import { Sparkles, Sliders, Layout, ShieldCheck, Heart, ArrowUpRight, Check } from 'lucide-react';

export default function App() {
  // Authentication State
  const [role, setRole] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: string } | null>(null);

  // Layout & Navigation State
  const [activePage, setActivePage] = useState<string>('dashboard');

  // Application Data States (Live-synchronizing)
  const [buildings, setBuildings] = useState<BuildingData[]>(initialBuildings);
  const [anomalies, setAnomalies] = useState<Anomaly[]>(initialAnomalies);
  const [recommendations, setRecommendations] = useState<Recommendation[]>(initialRecommendations);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);

  // Live Telemetry Stream State
  const [simulationActive, setSimulationActive] = useState<boolean>(true);

  // Deep-linking AI Chat Prompt
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string>('');

  // Mobile Navigation Drawer & Profile Dropdown states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // 1. Live Telemetry Simulation Engine
  useEffect(() => {
    if (!simulationActive) return;

    const timer = setInterval(() => {
      setBuildings(prevBuildings => {
        return prevBuildings.map(b => {
          // Calculate slight fluctuation (-1.2 to +1.2 kW)
          const fluctuation = (Math.random() * 2.4) - 1.2;
          let newUsage = Math.max(10, b.currentUsage + fluctuation);

          // Bound within realistic range of their average
          const minBound = (b.dailyAverage / 24) * 0.5;
          const maxBound = b.peakDemand * 1.15;
          newUsage = Math.min(Math.max(newUsage, minBound), maxBound);

          // Re-evaluate status based on current drawing limits
          let newStatus: 'Normal' | 'High Usage' | 'Critical' = 'Normal';
          if (newUsage >= b.energyLimit) {
            newStatus = 'Critical';
          } else if (newUsage >= b.energyLimit * 0.85) {
            newStatus = 'High Usage';
          }

          // Trigger automatic system notification if state changed to Critical
          if (newStatus === 'Critical' && b.status !== 'Critical') {
            dispatchSystemAlert(b.name, newUsage);
          }

          return {
            ...b,
            currentUsage: parseFloat(newUsage.toFixed(1)),
            status: newStatus
          };
        });
      });
    }, 4000);

    return () => clearInterval(timer);
  }, [simulationActive]);

  // System alert generator for live critical occurrences
  const dispatchSystemAlert = (buildingName: string, usage: number) => {
    const newAlert: Alert = {
      id: `alert-auto-${Date.now()}`,
      type: 'critical',
      title: 'Sudden Substation Stress Trigger',
      message: `${buildingName} energy draw surged to ${usage.toFixed(1)} kW, exceeding designated breaker threshold bounds.`,
      timestamp: 'Just now',
      building: buildingName,
      acknowledged: false
    };

    setAlerts(prev => [newAlert, ...prev]);
  };

  // Login handler
  const handleLogin = (selectedRole: string, email?: string, name?: string) => {
    setRole(selectedRole);
    if (email) {
      setCurrentUser({
        name: name || email.split('@')[0],
        email: email,
        role: selectedRole
      });
    } else {
      const defaultNames: Record<string, string> = {
        'Facility Manager': 'Eng. David K.',
        'Hostel Warden': 'Warden Joseph M.',
        'Electrical Maintenance Team': 'Chief Mark T.',
        'Sustainability Committee': 'Dr. Sarah Chen',
        'University Administration': 'Dean Elizabeth R.'
      };
      setCurrentUser({
        name: defaultNames[selectedRole] || 'User',
        email: 'admin@university.edu',
        role: selectedRole
      });
    }
    setActivePage('dashboard');
  };

  // Logout handler
  const handleLogout = () => {
    setRole(null);
    setCurrentUser(null);
  };

  // Triggered manual event from Live Monitoring overrides
  const handleTriggerEvent = (buildingId: string, eventType: string) => {
    setBuildings(prev => {
      return prev.map(b => {
        if (b.id !== buildingId) return b;

        let newUsage = b.currentUsage;
        let newStatus = b.status;

        if (eventType === 'spike') {
          newUsage = b.energyLimit * 1.2; // 20% past breaker limit
          newStatus = 'Critical';
          dispatchSystemAlert(b.name, newUsage);
        } else if (eventType === 'ecoshutdown') {
          newUsage = b.energyLimit * 0.5; // low eco state
          newStatus = 'Normal';
        } else if (eventType === 'reset') {
          newUsage = b.dailyAverage / 24; // reset to nominal average
          newStatus = 'Normal';
        }

        return {
          ...b,
          currentUsage: parseFloat(newUsage.toFixed(1)),
          status: newStatus
        };
      });
    });
  };

  // Resolve specific anomaly
  const handleResolveAnomaly = (id: string) => {
    setAnomalies(prev => {
      return prev.map(anom => {
        if (anom.id !== id) return anom;
        return {
          ...anom,
          status: 'Resolved'
        };
      });
    });
  };

  // Navigate to Gemini AI Assistant with loaded prompt
  const handleNavigateToChat = (prompt: string) => {
    setChatInitialPrompt(prompt);
    setActivePage('ai-assistant');
  };

  // Toggle implemented recommendations (credits dashboard with savings)
  const handleToggleImplement = (id: string) => {
    setRecommendations(prev => {
      return prev.map(rec => {
        if (rec.id !== id) return rec;
        return {
          ...rec,
          implemented: !rec.implemented
        };
      });
    });
  };

  // Acknowledge specific alert
  const handleAcknowledgeAlert = (id: string) => {
    setAlerts(prev => {
      return prev.map(al => {
        if (al.id !== id) return al;
        return { ...al, acknowledged: true };
      });
    });
  };

  // Clear or Acknowledge all alerts
  const handleClearAllAlerts = () => {
    setAlerts(prev => prev.map(al => ({ ...al, acknowledged: true })));
  };

  // Calculate dynamic aggregated KPIs for the dashboard based on live data
  const liveTotalEnergyToday = buildings.reduce((sum, b) => {
    // Current live daily estimate
    return sum + (b.currentUsage * 24);
  }, 0);

  const implementedSavingsMultiplier = recommendations
    .filter(r => r.implemented)
    .reduce((sum, r) => sum + r.estimatedSavings, 0);

  // Accrued real savings today
  const liveSavingsToday = (implementedSavingsMultiplier * 24) / 30; // scaled daily

  // Current accrued cost
  const liveTotalCostToday = (liveTotalEnergyToday - liveSavingsToday) * 0.12;

  const livePeakDemand = Math.max(...buildings.map(b => b.currentUsage));

  // Switch to Login screen if not authenticated
  if (!role) {
    return <Login onLogin={handleLogin} />;
  }

  // Active View router
  const renderActivePageContent = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <KPICards
              totalEnergyToday={liveTotalEnergyToday}
              totalCost={liveTotalCostToday}
              peakDemand={livePeakDemand}
              buildingsCount={buildings.length}
              savingsAchieved={Math.round(liveSavingsToday)}
              activeAlertsCount={alerts.filter(a => !a.acknowledged).length}
              role={role}
            />
            <ChartsView onNavigate={setActivePage} />
          </div>
        );
      case 'live':
        return (
          <LiveMonitoring
            buildings={buildings}
            onTriggerEvent={handleTriggerEvent}
            simulationActive={simulationActive}
          />
        );
      case 'anomaly':
        return (
          <AnomalyDetection
            anomalies={anomalies}
            onResolveAnomaly={handleResolveAnomaly}
            onNavigateToChat={handleNavigateToChat}
          />
        );
      case 'forecasting':
        return <Forecasting />;
      case 'ai-assistant':
        return (
          <AIAssistant
            initialPrompt={chatInitialPrompt}
            onClearInitialPrompt={() => setChatInitialPrompt('')}
          />
        );
      case 'recommendations':
        return (
          <Recommendations
            recommendations={recommendations}
            onToggleImplement={handleToggleImplement}
          />
        );
      case 'alerts':
        return (
          <Alerts
            alerts={alerts}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onClearAllAlerts={handleClearAllAlerts}
          />
        );
      case 'reports':
        return <Reports />;
      case 'settings':
        // Interactive settings page
        return (
          <div id="settings-page" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 animate-fade-in font-sans">
            <div>
              <h3 className="text-base font-display font-bold text-slate-900 tracking-tight">
                System Configurations
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Maintain regional baseline limits, security parameters, and regional tariffs
              </p>
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-5">
              
              {/* Tariff Config */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Electricity Tariff Rate ($/kWh)</label>
                  <input type="text" defaultValue="0.12" disabled className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 font-mono" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Baseline Carbon Index</label>
                  <input type="text" defaultValue="0.85 kg/kWh" disabled className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 font-mono" />
                </div>
              </div>

              {/* Substation Relay Setting */}
              <div className="p-4 bg-sky-50 border border-sky-100 rounded-2xl flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] font-bold text-sky-950 block">Audit Connection Active</span>
                  <p className="text-[10px] text-sky-800 leading-normal mt-0.5">
                    Campus micro-grids are connected and report telemetry securely on port 3000. Data feeds are automatically mapped from the UNICON Campus Dataset.
                  </p>
                </div>
              </div>

              {/* General Admin Profile */}
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-2">
                <span className="text-xs font-bold text-slate-800 block">Active Administration Parameters:</span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  The current user role is evaluated as <strong>{role}</strong>. In-platform thresholds and highlighted metrics have been adjusted dynamically.
                </p>
              </div>

            </div>
          </div>
        );
      default:
        return <div>Page not found</div>;
    }
  };

  return (
    <div id="app-viewport-root" className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Platform Left Sidebar Panel */}
      <Sidebar
        activePage={activePage}
        setActivePage={(page) => {
          setActivePage(page);
          setSidebarOpen(false); // Close sidebar drawer on mobile page select
        }}
        role={role}
        setRole={setRole}
        onLogout={handleLogout}
        alertCount={alerts.filter(a => !a.acknowledged).length}
        criticalCount={alerts.filter(a => a.type === 'critical' && !a.acknowledged).length}
        simulationActive={simulationActive}
        toggleSimulation={() => setSimulationActive(!simulationActive)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Console Workspace */}
      <main className="flex-1 flex flex-col overflow-hidden h-full">
        
        {/* Top Operational Status Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 select-none">
          <div className="flex items-center gap-3">
            {/* Hamburger Menu Toggle on Mobile */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors cursor-pointer"
              title="Open Navigation"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-950 leading-tight">
                  Campus Intelligence Center
                </h2>
                <span className="text-[10px] sm:text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium font-mono shrink-0">
                  {activePage.replace('-', ' ').toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Transforming energy data into intelligent decisions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <button 
              onClick={() => setActivePage('alerts')}
              className="relative p-1.5 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              title="View Alerts"
            >
              {alerts.some(a => !a.acknowledged) && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              )}
              <svg className="w-5 h-5 text-slate-400 hover:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>

            {/* Responsive and Interactive User Profile Section */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-3 border-l pl-3 sm:pl-6 border-slate-200 hover:opacity-85 transition-all cursor-pointer focus:outline-none"
              >
                <div className="text-right hidden md:block select-none">
                  <p className="text-xs font-bold text-slate-900 leading-tight">
                    {currentUser?.name || (role === 'Facility Manager' ? 'Eng. David K.' :
                     role === 'Hostel Warden' ? 'Warden Joseph M.' :
                     role === 'Electrical Maintenance Team' ? 'Chief Mark T.' :
                     role === 'Sustainability Committee' ? 'Dr. Sarah Chen' :
                     'Dean Elizabeth R.')}
                  </p>
                  <p className="text-[10px] text-slate-500 leading-none mt-0.5">{role}</p>
                </div>
                
                <div className="w-8 h-8 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 flex items-center justify-center text-xs font-bold relative border border-blue-200/50 hover:scale-105 transition-all">
                  {currentUser?.name ? 
                    currentUser.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 
                    (role === 'Facility Manager' ? 'DK' :
                     role === 'Hostel Warden' ? 'JM' :
                     role === 'Electrical Maintenance Team' ? 'MT' :
                     role === 'Sustainability Committee' ? 'SC' :
                     'ER')}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white"></span>
                </div>
              </button>

              {/* Profile Dropdown Overlay and Card */}
              {profileDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setProfileDropdownOpen(false)}
                  />
                  
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-3 z-20 animate-fade-in text-slate-800">
                    <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold border border-blue-200/50 shrink-0">
                        {currentUser?.name ? 
                          currentUser.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 
                          (role === 'Facility Manager' ? 'DK' :
                           role === 'Hostel Warden' ? 'JM' :
                           role === 'Electrical Maintenance Team' ? 'MT' :
                           role === 'Sustainability Committee' ? 'SC' :
                           'ER')}
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {currentUser?.name || (role === 'Facility Manager' ? 'Eng. David K.' :
                           role === 'Hostel Warden' ? 'Warden Joseph M.' :
                           role === 'Electrical Maintenance Team' ? 'Chief Mark T.' :
                           role === 'Sustainability Committee' ? 'Dr. Sarah Chen' :
                           'Dean Elizabeth R.')}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate mt-0.5">{role}</p>
                      </div>
                    </div>

                    {/* Quick Profile Role Switcher */}
                    <div className="px-4 py-3 border-b border-slate-100">
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
                        Active Role Perspective
                      </label>
                      <select
                        value={role || ''}
                        onChange={(e) => {
                          setRole(e.target.value);
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        {[
                          'Facility Manager',
                          'Hostel Warden',
                          'Electrical Maintenance Team',
                          'Sustainability Committee',
                          'University Administration'
                        ].map(r => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="px-2 pt-1.5">
                      <button
                        onClick={() => {
                          setActivePage('settings');
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>Console Settings</span>
                      </button>
                      <button
                        onClick={() => {
                          handleLogout();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer text-left font-semibold"
                      >
                        <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span>Sign Out Session</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Auditing Page Workspace Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8 bg-slate-50 max-w-[1600px] w-full mx-auto">
          {renderActivePageContent()}
        </div>

      </main>

    </div>
  );
}
