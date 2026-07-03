/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Bell, 
  AlertOctagon, 
  AlertTriangle, 
  Info, 
  CheckCheck, 
  Trash2, 
  Sliders, 
  WifiOff,
  Volume2,
  VolumeX,
  MailCheck
} from 'lucide-react';
import { Alert } from '../data/uniconDataset';

interface AlertsProps {
  alerts: Alert[];
  onAcknowledgeAlert: (id: string) => void;
  onClearAllAlerts: () => void;
}

export default function Alerts({
  alerts,
  onAcknowledgeAlert,
  onClearAllAlerts
}: AlertsProps) {
  const [volumeMuted, setVolumeMuted] = useState(false);
  const [criticalLimit, setCriticalLimit] = useState(70); // in kW

  const getAlertIcon = (type: 'critical' | 'warning' | 'info') => {
    switch (type) {
      case 'critical':
        return <AlertOctagon className="h-5 w-5 text-red-600 animate-bounce" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'info':
        return <Info className="h-5 w-5 text-sky-500" />;
    }
  };

  const getAlertCardBg = (type: 'critical' | 'warning' | 'info', acknowledged: boolean) => {
    if (acknowledged) return 'bg-slate-50 border-slate-200 opacity-60';
    switch (type) {
      case 'critical':
        return 'bg-red-50/50 border-red-200 shadow-[0_2px_12px_rgba(239,68,68,0.05)]';
      case 'warning':
        return 'bg-amber-50/50 border-amber-200';
      case 'info':
        return 'bg-sky-50/50 border-sky-100';
    }
  };

  return (
    <div id="alerts-container" className="space-y-6 font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900 tracking-tight">
            Security & Load Alerts
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time grid loading triggers, critical failures, and substation thresholds
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mute toggle */}
          <button
            onClick={() => setVolumeMuted(!volumeMuted)}
            className="p-2 hover:bg-slate-100 text-slate-500 rounded-xl transition-colors cursor-pointer border border-slate-200"
            title={volumeMuted ? "Unmute Alarm" : "Mute Alarm"}
          >
            {volumeMuted ? <VolumeX className="h-4 w-4 text-red-500" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            onClick={onClearAllAlerts}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold tracking-wide flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" />
            <span>Acknowledge All</span>
          </button>
        </div>
      </div>

      {/* Grid: Alert configuration + Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Alert Feeds List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-display font-bold text-slate-800">
              Active Notifications Feed ({alerts.filter(a => !a.acknowledged).length})
            </h3>
            <span className="text-[10px] font-mono text-slate-400">
              Auto-Refresh Rate: Instant
            </span>
          </div>

          <div className="space-y-3.5">
            {alerts.length > 0 ? (
              alerts.map((al) => (
                <div
                  key={al.id}
                  id={`alert-card-${al.id}`}
                  className={`p-5 rounded-2xl border flex items-start justify-between gap-4 transition-all duration-200 ${getAlertCardBg(al.type, al.acknowledged)}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-white border border-slate-100 rounded-xl shrink-0">
                      {getAlertIcon(al.type)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{al.title}</span>
                        <span className="text-[9px] font-mono font-bold bg-slate-200/50 text-slate-600 px-1.5 py-0.5 rounded uppercase">
                          {al.building}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">• {al.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {al.message}
                      </p>
                    </div>
                  </div>

                  {!al.acknowledged && (
                    <button
                      onClick={() => onAcknowledgeAlert(al.id)}
                      className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold tracking-wide uppercase cursor-pointer whitespace-nowrap"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="p-16 border border-dashed border-slate-200 bg-white rounded-2xl text-center text-slate-400 font-mono">
                No alerts logged. All building operations are executing safely within specifications.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Setting limits (Sliders) */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Substation Relay Threshold Controls */}
          <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.01)] space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="h-4.5 w-4.5 text-slate-700" />
              <h3 className="text-sm font-display font-bold text-slate-800">
                Relay Alert Bounds
              </h3>
            </div>
            
            <p className="text-xs text-slate-500 leading-relaxed">
              Set critical breakers warning limits. If live loading surpasses these parameters, visual alerts are triggered immediately on the grid.
            </p>

            {/* Critical Limit Input */}
            <div className="space-y-2 mt-4">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Campus Peak Limit</span>
                <span className="font-mono text-red-600 font-bold">{criticalLimit} kW</span>
              </div>
              <input
                type="range"
                min="40"
                max="100"
                value={criticalLimit}
                onChange={(e) => setCriticalLimit(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>40 kW (Aggressive)</span>
                <span>100 kW (Standard)</span>
              </div>
            </div>
          </div>

          {/* Email dispatch triggers */}
          <div className="bg-slate-900 text-white p-5 border border-slate-800 rounded-2xl shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <MailCheck className="h-4.5 w-4.5 text-sky-400" />
              <h3 className="text-sm font-display font-bold text-white tracking-wide">
                Alert Subscriptions
              </h3>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Automated notifications are dispatched to wardens and maintenance supervisors on critical incidents.
            </p>
            <div className="mt-4 space-y-2 text-xs font-mono text-slate-300">
              <div className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded border-slate-700 text-sky-500 focus:ring-sky-500/20" />
                <span>SMS Alert (Maintenance)</span>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded border-slate-700 text-sky-500 focus:ring-sky-500/20" />
                <span>Weekly Email digest</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
