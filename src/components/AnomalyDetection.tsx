/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  AlertOctagon, 
  HelpCircle, 
  Search, 
  SlidersHorizontal, 
  CheckCircle2, 
  Cpu, 
  ArrowUpRight, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { Anomaly } from '../data/uniconDataset';

interface AnomalyDetectionProps {
  anomalies: Anomaly[];
  onResolveAnomaly: (id: string) => void;
  onNavigateToChat: (initialPrompt: string) => void;
}

export default function AnomalyDetection({
  anomalies,
  onResolveAnomaly,
  onNavigateToChat
}: AnomalyDetectionProps) {
  const [filterType, setFilterType] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredAnomalies = anomalies.filter(anom => {
    const matchesType = filterType === 'All' || anom.status === filterType || anom.type === filterType;
    const matchesSearch = anom.building.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          anom.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getStatusBadge = (status: 'Critical' | 'Warning' | 'Resolved') => {
    switch (status) {
      case 'Critical':
        return (
          <span className="px-2.5 py-1 bg-red-100 text-red-700 border border-red-200 rounded-full text-[10px] font-mono font-bold uppercase shrink-0">
            Critical
          </span>
        );
      case 'Warning':
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-700 border border-amber-200 rounded-full text-[10px] font-mono font-bold uppercase shrink-0">
            Warning
          </span>
        );
      case 'Resolved':
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-mono font-bold uppercase shrink-0">
            Resolved
          </span>
        );
    }
  };

  const aiInsights = [
    {
      title: "Hostel B: 45% Weekly Average Override",
      desc: "Building B consumed 45% more energy than its weekly average during overnight hours. Water geysers are running concurrently at 02:00 without thermal setbacks active.",
      action: "Ask AI warden geyser setback controls",
      prompt: "Why is Hostel B showing a 45% weekly average energy spike, and how can geyser timers help?"
    },
    {
      title: "Laboratory Block: Material Sciences Standby load",
      desc: "Laboratory Block showed abnormal overnight power consumption. HVAC compressor units in the Material Sciences wing remained active at 100% duty cycle past midnight.",
      action: "Ask AI how to configure lab cooling scheduler",
      prompt: "How can we optimize the abnormal overnight energy usage in the Laboratory Block?"
    },
    {
      title: "Library Block: Off-Hours Schedule Override",
      desc: "Library energy usage remained high after operational hours. Static overrides on primary mechanical ventilation systems are blocking typical night setback eco-saving modes.",
      action: "Ask AI about library night ventilation protocols",
      prompt: "Why did library energy usage stay high after operational hours, and what are the HVAC schedules?"
    }
  ];

  return (
    <div id="anomaly-detection-container" className="space-y-6 font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900 tracking-tight">
            AI-Powered Energy Anomaly Detection
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Statistical regression models analyzing current load profiles against historical UNICON baselines
          </p>
        </div>
      </div>

      {/* Grid: AI Insights Panel & Summary Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: AI Insights Panel */}
        <div className="lg:col-span-8 bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />
          
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="p-2 bg-sky-500/10 border border-sky-400/20 rounded-xl text-sky-400">
                <Cpu className="h-5 w-5 animate-spin [animation-duration:15s]" />
              </div>
              <div>
                <h3 className="text-sm font-display font-bold text-white tracking-wide">
                  Energy Guard AI Insights Engine
                </h3>
                <span className="text-[10px] text-sky-400 tracking-wider font-mono">
                  Real-Time Neural Pattern Matching
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {aiInsights.map((insight, idx) => (
                <div key={idx} className="bg-slate-800/60 border border-slate-700/50 p-4 rounded-xl flex flex-col justify-between hover:border-sky-500/30 transition-all group">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-sky-400">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{insight.title}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                      {insight.desc}
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigateToChat(insight.prompt)}
                    className="flex items-center gap-1.5 text-[11px] font-mono text-sky-300 hover:text-white transition-colors mt-3 pt-2.5 border-t border-slate-700/30 w-full text-left font-bold cursor-pointer"
                  >
                    <span>{insight.action}</span>
                    <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-5 text-[10px] text-slate-500 font-mono text-center pt-3 border-t border-slate-800">
            UNICON Deep Anomalies classification verified against model: gemini-3.5-flash
          </div>
        </div>

        {/* Right: Summary KPIs for anomalies */}
        <div className="lg:col-span-4 space-y-4">
          
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Active Unresolved
            </span>
            <span className="text-3xl font-display font-bold text-red-600 mt-1 block">
              {anomalies.filter(a => a.status !== 'Resolved').length}
            </span>
            <p className="text-[10px] text-slate-400 font-mono mt-1.5">
              Urgent triggers requiring inspection
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Anomaly Classifications
            </span>
            <div className="mt-3.5 space-y-2 text-xs font-mono text-slate-600">
              <div className="flex justify-between items-center">
                <span>Overnight Spikes</span>
                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {anomalies.filter(a => a.type === 'Overnight').length} Active
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Load Spikes</span>
                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {anomalies.filter(a => a.type === 'Spike').length} Active
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Sudden Drops</span>
                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {anomalies.filter(a => a.type === 'Drop').length} Active
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Anomalies Log Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)] overflow-hidden">
        
        {/* Table Filters */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-sm font-display font-bold text-slate-800">
            Anomaly Telemetry Log
          </h3>
          <div className="flex items-center gap-3 shrink-0">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/10 focus:border-sky-500 text-slate-700"
              />
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
            
            {/* Filter Toggle Buttons */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              {['All', 'Critical', 'Warning', 'Resolved'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilterType(tab)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                    filterType === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 border-collapse">
            <thead className="bg-slate-50 font-mono uppercase font-bold text-[10px] text-slate-500 border-b border-slate-100">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Building Zone</th>
                <th className="p-4">Actual Usage</th>
                <th className="p-4">Expected Usage</th>
                <th className="p-4">Trigger Classification</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredAnomalies.length > 0 ? (
                filteredAnomalies.map((anom) => (
                  <tr key={anom.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono font-medium text-slate-800 whitespace-nowrap">
                      {anom.timestamp}
                    </td>
                    <td className="p-4 font-semibold text-slate-950">
                      {anom.building}
                    </td>
                    <td className="p-4 font-mono text-red-600 font-bold whitespace-nowrap">
                      {anom.actualUsage.toFixed(1)} kW
                    </td>
                    <td className="p-4 font-mono text-slate-400 whitespace-nowrap">
                      {anom.expectedUsage.toFixed(1)} kW
                    </td>
                    <td className="p-4">
                      <div className="space-y-1 max-w-[280px]">
                        <span className="text-[10px] font-mono font-bold uppercase bg-slate-100 border border-slate-200 text-slate-600 px-2 py-0.5 rounded">
                          {anom.type}
                        </span>
                        <p className="text-[10px] text-slate-500 leading-normal mt-1">
                          {anom.description}
                        </p>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {getStatusBadge(anom.status)}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      {anom.status !== 'Resolved' ? (
                        <button
                          onClick={() => onResolveAnomaly(anom.id)}
                          className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-bold tracking-wide uppercase cursor-pointer"
                        >
                          Resolve
                        </button>
                      ) : (
                        <div className="flex items-center justify-end gap-1 text-emerald-600 font-semibold text-[10px]">
                          <CheckCircle2 className="h-4.5 w-4.5" />
                          <span>Cleared</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400 font-mono">
                    No anomalies found matching current filter scope. All systems reporting nominal.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
