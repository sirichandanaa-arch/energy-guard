/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Building2, 
  Flame, 
  Activity, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Lightbulb, 
  ToggleLeft, 
  VolumeX, 
  Power,
  TrendingDown
} from 'lucide-react';
import { BuildingData } from '../data/uniconDataset';

interface LiveMonitoringProps {
  buildings: BuildingData[];
  onTriggerEvent: (buildingId: string, eventType: string) => void;
  simulationActive: boolean;
}

export default function LiveMonitoring({
  buildings,
  onTriggerEvent,
  simulationActive
}: LiveMonitoringProps) {

  const getStatusStyle = (status: 'Normal' | 'High Usage' | 'Critical') => {
    switch (status) {
      case 'Normal':
        return {
          bg: 'bg-emerald-50 border-emerald-100',
          text: 'text-emerald-700',
          badge: 'bg-emerald-500 text-white',
          pulse: 'bg-emerald-400'
        };
      case 'High Usage':
        return {
          bg: 'bg-amber-50 border-amber-100',
          text: 'text-amber-700',
          badge: 'bg-amber-500 text-slate-950',
          pulse: 'bg-amber-400'
        };
      case 'Critical':
        return {
          bg: 'bg-red-50 border-red-100',
          text: 'text-red-700',
          badge: 'bg-red-500 text-white',
          pulse: 'bg-red-400'
        };
    }
  };

  return (
    <div id="live-monitoring-container" className="space-y-6 font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900 tracking-tight">
            Real-Time Building Telemetry
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Active electricity draw and operational status feeds per campus breaker zone
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">
            Telemetry Rate: 1 Hz
          </span>
          <span className={`h-2.5 w-2.5 rounded-full ${simulationActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
        </div>
      </div>

      {/* Buildings Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {buildings.map((b) => {
          const style = getStatusStyle(b.status);
          const drawPercentage = (b.currentUsage / b.energyLimit) * 100;
          
          return (
            <div
              key={b.id}
              id={`live-building-${b.id}`}
              className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)] p-5 flex flex-col justify-between hover:shadow-md transition-shadow duration-200"
            >
              <div>
                {/* Building Title & Indicator */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-700">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-display font-bold text-slate-800">
                        {b.name}
                      </h3>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
                        {b.type}
                      </span>
                    </div>
                  </div>
                  
                  {/* Status Indicator Badge */}
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full animate-ping ${style.pulse}`} />
                    <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border shadow-sm ${style.badge}`}>
                      {b.status}
                    </span>
                  </div>
                </div>

                {/* Building Description */}
                <p className="text-[11px] text-slate-500 mt-4 leading-relaxed line-clamp-2 h-8">
                  {b.description}
                </p>

                {/* Current Metrics Row */}
                <div className="grid grid-cols-2 gap-4 mt-5 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                      Active Load
                    </span>
                    <span className="text-lg font-mono font-bold text-slate-900 mt-0.5 block leading-none">
                      {b.currentUsage.toFixed(1)} kW
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                      Daily Average
                    </span>
                    <span className="text-lg font-mono font-bold text-slate-700 mt-0.5 block leading-none">
                      {b.dailyAverage.toLocaleString()} kWh
                    </span>
                  </div>
                </div>

                {/* Meter Usage Bar */}
                <div className="mt-5 space-y-1.5">
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Meter Capacity Ratio</span>
                    <span className="font-bold">{drawPercentage.toFixed(0)}% ({b.energyLimit} kW Limit)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        b.status === 'Critical' 
                          ? 'bg-red-500' 
                          : b.status === 'High Usage' 
                            ? 'bg-amber-500' 
                            : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(drawPercentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Simulation Controls for Testing */}
              <div className="border-t border-slate-100 mt-5 pt-4">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5">
                  Simulation Overrides
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {b.status === 'Critical' || b.status === 'High Usage' ? (
                    <button
                      onClick={() => onTriggerEvent(b.id, 'ecoshutdown')}
                      className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-semibold tracking-wider uppercase border border-emerald-200 transition-colors cursor-pointer"
                    >
                      <Power className="h-3 w-3" />
                      <span>Eco Cut-off</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onTriggerEvent(b.id, 'spike')}
                      className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-[10px] font-semibold tracking-wider uppercase border border-red-200 transition-colors cursor-pointer"
                    >
                      <Activity className="h-3 w-3" />
                      <span>Force Load</span>
                    </button>
                  )}
                  
                  <button
                    onClick={() => onTriggerEvent(b.id, 'reset')}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-semibold tracking-wider uppercase border border-slate-200 transition-colors cursor-pointer"
                  >
                    <Power className="h-3 w-3" />
                    <span>Baseline</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Grid Status Alert Block */}
      <div className="bg-sky-50 border border-sky-100 rounded-2xl p-5 flex items-start gap-4">
        <div className="p-2 bg-sky-100 border border-sky-200 rounded-xl text-sky-700 mt-1 shrink-0">
          <Activity className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-display font-bold text-sky-950">
            Real-time Substation Synchronization
          </h4>
          <p className="text-xs text-sky-800 leading-relaxed">
            The telemetry feed correlates live current draw with safety limits computed using daily UNICON dataset historical limits. Modifying state updates the "Active Alerts" counter in the control sidebar dynamically.
          </p>
        </div>
      </div>

    </div>
  );
}
