/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { Info, BarChart3, Clock, Share2, Grid3X3, HelpCircle } from 'lucide-react';
import { hourlyData, dailyTrendData, buildings, heatmapData, daysOfWeek, hoursOfDay } from '../data/uniconDataset';

// Pastel/Corporate colors for building matching
const BUILDING_COLORS: Record<string, string> = {
  "Hostel A": "#0ea5e9",       // sky blue
  "Hostel B": "#ef4444",       // critical red
  "Academic Block": "#3b82f6",  // primary corporate blue
  "Library": "#f59e0b",         // warning orange
  "Cafeteria": "#10b981",       // sustainability green
  "Laboratories": "#6366f1"     // indigo
};

const PIE_COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#0ea5e9", "#6366f1"];

interface ChartsViewProps {
  onNavigate: (page: string) => void;
}

export default function ChartsView({ onNavigate }: ChartsViewProps) {
  const [activeTab, setActiveTab] = useState<'trends' | 'buildings' | 'heatmap'>('trends');

  // Format data for Building Comparison Bar Chart
  const barChartData = buildings.map(b => ({
    name: b.name,
    "Current kW": b.currentUsage,
    "Limit kW": b.energyLimit,
    "Daily Avg kWh": b.dailyAverage / 10 // scaled down for a beautiful double chart
  }));

  // Format data for Pie Chart (Distribution)
  const totalDailyAvgSum = buildings.reduce((acc, b) => acc + b.dailyAverage, 0);
  const pieData = buildings.map(b => ({
    name: b.name,
    value: b.dailyAverage,
    percentage: ((b.dailyAverage / totalDailyAvgSum) * 100).toFixed(1)
  }));

  // Heatmap rendering logic
  const getHeatmapColor = (intensity: number) => {
    if (intensity < 30) return 'bg-sky-50 text-sky-800 border-sky-100/40';
    if (intensity < 60) return 'bg-emerald-50 text-emerald-800 border-emerald-100/40';
    if (intensity < 80) return 'bg-amber-50 text-amber-800 border-amber-100/40';
    return 'bg-red-50 text-red-800 border-red-100/40 animate-pulse';
  };

  const getHeatmapDotColor = (intensity: number) => {
    if (intensity < 30) return 'bg-sky-400';
    if (intensity < 60) return 'bg-emerald-500';
    if (intensity < 80) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div id="charts-main-container" className="space-y-6 font-sans">
      
      {/* Header Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            Advanced Energy Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Historical UNICON dataset visualizations with live overlays
          </p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl self-start shrink-0">
          <button
            onClick={() => setActiveTab('trends')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'trends' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Consumption Trends
          </button>
          <button
            onClick={() => setActiveTab('buildings')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'buildings' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Building Breakdown
          </button>
          <button
            onClick={() => setActiveTab('heatmap')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'heatmap' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Peak Heatmap
          </button>
        </div>
      </div>

      {activeTab === 'trends' && (
        <div className="grid grid-cols-12 gap-6 animate-fade-in">
          
          {/* Chart 1: Daily Energy Trend (Area Chart) - Spans 8 columns in Bento layout */}
          <div className="col-span-12 lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <BarChart3 className="h-4.5 w-4.5 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Daily Energy Trend (Last 14 Days)
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Overall campus loading curves with cost analysis
                </p>
              </div>
              <span className="text-[10px] font-mono bg-slate-50 text-slate-500 px-2 py-0.5 rounded border border-slate-200">
                UNICON Aggregated
              </span>
            </div>

            <div className="h-72 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} />
                  <YAxis stroke="#94a3b8" tickLine={false} unit=" kWh" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#f8fafc' }}
                    labelStyle={{ fontWeight: 'bold', color: '#38bdf8' }}
                  />
                  <Area type="monotone" dataKey="total" name="Total kWh" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTotal)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            <div className="border-t border-slate-100 pt-3 mt-4 flex items-center gap-2 text-[11px] text-slate-500">
              <Info className="h-3.5 w-3.5 text-sky-500 shrink-0" />
              <span>Weekends (e.g. 06/21, 06/28) show typical base cooling loads with academic triggers sleeping.</span>
            </div>
          </div>

          {/* Chart 2: Campus Energy Distribution (Pie Chart) - Spans 4 columns in Bento layout */}
          <div className="col-span-12 lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Campus Energy Distribution
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Share of total electricity consumed by building sector
              </p>
            </div>

            <div className="h-64 w-full text-xs relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#f8fafc' }} />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Overlay */}
              <div className="absolute text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Sum</span>
                <span className="block text-base font-bold text-slate-800 mt-0.5">8.33 MWh</span>
              </div>
            </div>

            {/* Custom List Legend with percentages */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-600 font-mono">
              {pieData.map((d, index) => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="h-2 w-2 rounded-full inline-block" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                    <span className="truncate">{d.name}</span>
                  </div>
                  <span className="font-bold text-slate-900 shrink-0">{d.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insights & Alerts Bento Cards Row (Spans 12 columns) */}
          <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6 mt-2">
            
            {/* Card 1: AI Anomaly Insight */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between min-h-[175px] relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-purple-500/0 rounded-full blur-xl group-hover:scale-125 transition-transform" />
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-blue-400 font-bold block">
                  AI Anomaly Insight
                </span>
                <p className="text-sm font-semibold mt-3 leading-snug">
                  Hostel B peak demand spike detected around 20:00 (draw: 432 kW). Baseline exceedance observed over multiple cycles.
                </p>
              </div>
              <button 
                onClick={() => onNavigate('anomaly')}
                className="text-xs text-blue-400 font-bold hover:text-blue-300 flex items-center gap-1 cursor-pointer mt-4 self-start"
              >
                Investigate Anomaly →
              </button>
            </div>

            {/* Card 2: Critical Breaker Alert */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between min-h-[175px] shadow-sm relative overflow-hidden group">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-red-500 font-bold block">
                  Substation Alert
                </span>
                <p className="text-sm text-slate-700 font-semibold mt-3 leading-snug">
                  Library Block is approaching 95% of its designated breaker limit capacity (draw: 312 kW). Overheating risk elevated.
                </p>
              </div>
              <button 
                onClick={() => onNavigate('alerts')}
                className="text-xs text-red-600 font-bold hover:text-red-700 flex items-center gap-1 cursor-pointer mt-4 self-start"
              >
                View Active Alerts →
              </button>
            </div>

            {/* Card 3: Active Eco-Recommendation */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between min-h-[175px] shadow-sm relative overflow-hidden group">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-500 font-bold block">
                  Eco Recommendation
                </span>
                <p className="text-sm text-slate-700 font-semibold mt-3 leading-snug">
                  Academic Block is currently unoccupied. Initiate standard eco-shutdown schedules to reclaim 140 kWh today.
                </p>
              </div>
              <button 
                onClick={() => onNavigate('recommendations')}
                className="text-xs text-emerald-600 font-bold hover:text-emerald-700 flex items-center gap-1 cursor-pointer mt-4 self-start"
              >
                Apply HVAC Optimization →
              </button>
            </div>

          </div>

        </div>
      )}

      {activeTab === 'buildings' && (
        <div className="grid grid-cols-12 gap-6 animate-fade-in">
          
          {/* Chart 3: Building-wise energy vs critical limit (Bar Chart) */}
          <div className="col-span-12 lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Building Load vs Safety Limits
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Active electrical draw compared to designated substation breakers (kW)
                </p>
              </div>
              <span className="text-[10px] font-mono bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100/40">
                Breaker Thresholds
              </span>
            </div>

            <div className="h-72 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} />
                  <YAxis stroke="#94a3b8" tickLine={false} unit="kW" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#f8fafc' }} />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: 10, fontSize: '10px' }} />
                  <Bar dataKey="Current kW" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={18} />
                  <Bar dataKey="Limit kW" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={6} opacity={0.65} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="border-t border-slate-100 pt-3 mt-4 flex items-center gap-2 text-[11px] text-slate-500">
              <Info className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
              <span>Red alert signals represent buildings operating past safety threshold boundaries (e.g., Hostel B).</span>
            </div>
          </div>

          {/* Chart 2: Hourly Building Energy Consumption (Line Chart) */}
          <div className="col-span-12 lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4.5 w-4.5 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Hourly Demand Profiles (24h Cycle)
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Individual building loads parsed hourly across the grid
                </p>
              </div>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded border border-emerald-100/40">
                Hourly kW
              </span>
            </div>

            <div className="h-72 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="hour" stroke="#94a3b8" tickLine={false} tickFormatter={(h) => `${String(h).padStart(2, '0')}:00`} />
                  <YAxis stroke="#94a3b8" tickLine={false} unit="kW" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#f8fafc' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: 10, fontSize: '10px' }} />
                  <Line type="monotone" dataKey="Hostel A" stroke={BUILDING_COLORS["Hostel A"]} strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="Hostel B" stroke={BUILDING_COLORS["Hostel B"]} strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="Academic Block" stroke={BUILDING_COLORS["Academic Block"]} strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="Library" stroke={BUILDING_COLORS["Library"]} strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Laboratories" stroke={BUILDING_COLORS["Laboratories"]} strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse inline-block" />
                Hostel B peaks aggressively around 20:00.
              </span>
              <span className="font-mono text-[9px] text-slate-400">UNICON_SUBSECTION_01</span>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'heatmap' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fade-in flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <Grid3X3 className="h-4.5 w-4.5 text-sky-600" />
                  <h3 className="text-sm font-display font-bold text-slate-800">
                    Campus Peak Usage Heatmap
                  </h3>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Grid loading intensities showing high strain hours across the weekly calendar
                </p>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-sky-100 inline-block" /> Low</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-emerald-100 inline-block" /> Mid</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-amber-100 inline-block" /> High</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-red-100 inline-block" /> Critical</span>
              </div>
            </div>

            {/* Heatmap Grid Desktop Layout */}
            <div className="overflow-x-auto mt-6">
              <div className="min-w-[600px] grid grid-cols-7 gap-3 mb-2 text-center text-xs font-semibold text-slate-500 font-mono">
                {daysOfWeek.map(day => (
                  <div key={day} className="py-1 bg-slate-50 border border-slate-100 rounded-lg">
                    {day}
                  </div>
                ))}
              </div>

              <div className="space-y-3 mt-1">
                {hoursOfDay.map(hour => {
                  return (
                    <div key={hour} className="grid grid-cols-12 items-center gap-3">
                      {/* Left Hour Tag */}
                      <span className="col-span-1 text-center font-mono text-[10px] font-bold text-slate-400">
                        {hour}
                      </span>
                      
                      {/* 7 Days of Grid blocks */}
                      <div className="col-span-11 grid grid-cols-7 gap-3">
                        {daysOfWeek.map(day => {
                          const point = heatmapData.find(pt => pt.day === day && pt.hour === hour) || { intensity: 10, value: 100 };
                          return (
                            <div
                              key={`${day}-${hour}`}
                              className={`p-3 border rounded-xl flex flex-col justify-between text-left transition-all hover:scale-[1.03] shadow-[0_1px_4px_rgba(0,0,0,0.01)] ${getHeatmapColor(point.intensity)}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-semibold uppercase opacity-75">{day}</span>
                                <span className={`h-1.5 w-1.5 rounded-full ${getHeatmapDotColor(point.intensity)}`} />
                              </div>
                              <div className="mt-2">
                                <span className="block text-xs font-display font-bold leading-none">{point.value} kW</span>
                                <span className="block text-[8px] font-mono opacity-60 mt-0.5">{point.intensity}% Intensity</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-50 pt-3 mt-6 flex items-start gap-2 text-[10px] text-slate-500">
            <HelpCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 block">Interpretation Guide:</span>
              <p className="mt-0.5">
                Weekday peak schedules (Mon-Thu 08:00 to 16:00) represent heavy research laboratories drawing upwards of 450 kW combined. Weekend curves show lower overall peaks but high baseline overnight standby loads.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
