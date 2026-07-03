/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  Sparkles, 
  DollarSign, 
  CalendarRange, 
  Sliders, 
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { forecastData } from '../data/uniconDataset';

export default function Forecasting() {
  const [weatherFactor, setWeatherFactor] = useState<number>(0); // -10% to +10%
  const [occupancyFactor, setOccupancyFactor] = useState<number>(100); // 50% to 120%

  // Recalculate forecast data based on user configuration sliders (Super interactive!)
  const adjustedForecast = forecastData.map(d => {
    const scale = (occupancyFactor / 100) * (1 + weatherFactor / 100);
    const predicted = Math.round(d.predicted * scale);
    const lowInterval = Math.round(d.lowInterval * scale);
    const highInterval = Math.round(d.highInterval * scale);
    const estimatedCost = parseFloat((d.estimatedCost * scale).toFixed(2));
    
    return {
      ...d,
      predicted,
      lowInterval,
      highInterval,
      estimatedCost
    };
  });

  const tomorrowData = adjustedForecast[0];
  const weeklySum = adjustedForecast.reduce((acc, d) => acc + d.predicted, 0);
  const weeklyCost = adjustedForecast.reduce((acc, d) => acc + d.estimatedCost, 0);

  return (
    <div id="forecasting-container" className="space-y-6 font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900 tracking-tight">
            AI Demand Forecasting
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Predictive neural networks utilizing climate forecasts and academic schedules to anticipate grid loads
          </p>
        </div>
      </div>

      {/* Forecasting Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Tomorrow's Demand (kWh)
          </span>
          <span className="text-2xl font-display font-bold text-slate-900 mt-1 block">
            {tomorrowData.predicted.toLocaleString()} kWh
          </span>
          <p className="text-[10px] text-slate-400 font-mono mt-1.5 flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
            Confidence Bound: {tomorrowData.lowInterval} - {tomorrowData.highInterval}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Tomorrow's Cost
          </span>
          <span className="text-2xl font-display font-bold text-blue-600 mt-1 block">
            ${tomorrowData.estimatedCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <p className="text-[10px] text-slate-400 font-mono mt-1.5">
            Computed daily rate at $0.12/kWh
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Tomorrow's Peak Hour
          </span>
          <span className="text-2xl font-display font-bold text-amber-600 mt-1 block">
            {tomorrowData.peakHour}
          </span>
          <p className="text-[10px] text-slate-400 font-mono mt-1.5">
            Maximum expected grid loading point
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Next 7 Days Forecast Sum
          </span>
          <span className="text-2xl font-display font-bold text-slate-900 mt-1 block">
            {weeklySum.toLocaleString()} kWh
          </span>
          <p className="text-[10px] text-slate-400 font-mono mt-1.5 flex justify-between">
            <span>Estimated Cost:</span>
            <span className="font-bold text-slate-700">${weeklyCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </p>
        </div>

      </div>

      {/* Grid Content: Chart vs Configuration Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Forecast Line Chart with Confidence Interval (Area Chart) */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingUp className="h-4.5 w-4.5 text-sky-600" />
              <h3 className="text-sm font-display font-bold text-slate-800">
                Predicted Weekly Consumption Curve & Bounds
              </h3>
            </div>
            <p className="text-[11px] text-slate-400">
              Double-band rendering: Actual prediction vs neural model 95% Confidence Bounds
            </p>
          </div>

          <div className="h-72 w-full text-xs mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={adjustedForecast} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" tickLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} unit=" kWh" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#f8fafc' }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: 10, fontSize: '10px' }} />
                
                {/* Confidence Bound Area */}
                <Area type="monotone" dataKey="highInterval" name="High Conf Interval" stroke="transparent" fill="#93c5fd" fillOpacity={0.15} />
                <Area type="monotone" dataKey="lowInterval" name="Low Conf Interval" stroke="transparent" fill="#93c5fd" fillOpacity={0.25} />
                
                {/* Actual Forecast Prediction curve */}
                <Area type="monotone" dataKey="predicted" name="Predicted kWh" stroke="#3b82f6" strokeWidth={2.5} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="border-t border-slate-50 pt-3 mt-4 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Confidence Bounds: 95% Probability Interval</span>
            <span>Regression Model: UNICON_LSTM_V4</span>
          </div>
        </div>

        {/* Sidebar Controls for Forecast Adjustments */}
        <div className="lg:col-span-4 bg-slate-50 border border-slate-200/60 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sliders className="h-4 w-4 text-slate-700" />
              <h3 className="text-sm font-display font-bold text-slate-800">
                Weather & Loading Sim overrides
              </h3>
            </div>
            
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Override forecast regression triggers in real-time. Adjusting temperature indices or students count recalculates bounds immediately.
            </p>

            <div className="space-y-6">
              
              {/* Climate Modifier */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Ambient Temp Factor</span>
                  <span className="font-mono text-sky-600 font-bold">
                    {weatherFactor > 0 ? `+${weatherFactor}%` : `${weatherFactor}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-10"
                  max="10"
                  value={weatherFactor}
                  onChange={(e) => setWeatherFactor(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600 focus:outline-none"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                  <span>-10% (Cool Weather)</span>
                  <span>+10% (Heat Wave)</span>
                </div>
              </div>

              {/* Student Occupancy Modifier */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Hostel Occupancy Index</span>
                  <span className="font-mono text-emerald-600 font-bold">
                    {occupancyFactor}%
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="120"
                  value={occupancyFactor}
                  onChange={(e) => setOccupancyFactor(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                  <span>50% (Term Break)</span>
                  <span>120% (Exam Week Peak)</span>
                </div>
              </div>

            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 mt-6">
            <div className="p-3 bg-amber-50 border border-amber-200/50 rounded-xl flex items-start gap-2.5 text-amber-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <div className="text-[10px] leading-relaxed">
                <span className="font-bold">Grid Warning:</span> If Hostel Occupancy exceeds 110% alongside high weather modifiers, tomorrow's predicted peak exceeds 450 kW. Check Hostel B thermostat setbacks!
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
