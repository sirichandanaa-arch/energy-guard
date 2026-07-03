/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Flame, 
  DollarSign, 
  TrendingUp, 
  Building2, 
  Leaf, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

interface KPICardsProps {
  totalEnergyToday: number; // in kWh
  totalCost: number; // in USD
  peakDemand: number; // in kW
  buildingsCount: number;
  savingsAchieved: number; // in kWh
  activeAlertsCount: number;
  role: string;
}

export default function KPICards({
  totalEnergyToday,
  totalCost,
  peakDemand,
  buildingsCount,
  savingsAchieved,
  activeAlertsCount,
  role
}: KPICardsProps) {

  // Visual highlights depending on role
  const getRoleFocusBorder = (cardName: string) => {
    if (role === 'Hostel Warden' && cardName === 'alerts') {
      return 'ring-2 ring-red-500/50 ring-offset-2';
    }
    if (role === 'Sustainability Committee' && cardName === 'savings') {
      return 'ring-2 ring-emerald-500/50 ring-offset-2';
    }
    if (role === 'Electrical Maintenance Team' && cardName === 'peak') {
      return 'ring-2 ring-amber-500/50 ring-offset-2';
    }
    if (role === 'University Administration' && cardName === 'cost') {
      return 'ring-2 ring-sky-500/50 ring-offset-2';
    }
    return '';
  };

  const cards = [
    {
      id: 'consumption',
      title: 'Energy Today',
      value: `${totalEnergyToday.toLocaleString(undefined, { maximumFractionDigits: 1 })} kWh`,
      subtext: 'UNICON real-time daily sum',
      icon: Flame,
      color: 'text-sky-600 bg-sky-50 border-sky-100',
      trend: { label: '+3.4% vs baseline', type: 'up', val: '+3.4%' },
      sparkline: [25, 40, 35, 50, 45, 60, 55, 75, 70, 85, 80, 78],
      sparkColor: '#0284c7'
    },
    {
      id: 'cost',
      title: 'Total Energy Cost',
      value: `$${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: 'Calculated at local rate $0.12/kWh',
      icon: DollarSign,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
      trend: { label: 'Aligned with tariff schedule', type: 'neutral', val: 'Tariff 2B' },
      sparkline: [3.0, 4.8, 4.2, 6.0, 5.4, 7.2, 6.6, 9.0, 8.4, 10.2, 9.6, 9.3],
      sparkColor: '#2563eb',
      roleFocus: getRoleFocusBorder('cost')
    },
    {
      id: 'peak',
      title: 'Peak Demand Today',
      value: `${peakDemand.toFixed(1)} kW`,
      subtext: 'Observed at peak interval 14:00',
      icon: TrendingUp,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
      trend: { label: '接近 410 kW baseline limit', type: 'up', val: '95.2% Max' },
      sparkline: [120, 140, 130, 270, 370, 390, 410, 396, 422, 415, 391, 362],
      sparkColor: '#d97706',
      roleFocus: getRoleFocusBorder('peak')
    },
    {
      id: 'buildings',
      title: 'Buildings Monitored',
      value: `${buildingsCount}`,
      subtext: 'Active grid meters reporting',
      icon: Building2,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
      trend: { label: 'All connections stable', type: 'neutral', val: '100% Online' },
      sparkline: [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
      sparkColor: '#4f46e5'
    },
    {
      id: 'savings',
      title: 'Energy Savings',
      value: `${savingsAchieved} kWh`,
      subtext: 'Achieved through AI optimization',
      icon: Leaf,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      trend: { label: 'Equivalent to 0.42 tons CO2', type: 'down', val: '-12.4% Off' },
      sparkline: [100, 150, 200, 180, 220, 250, 300, 280, 350, 380, 410, 450],
      sparkColor: '#10b981',
      roleFocus: getRoleFocusBorder('savings')
    },
    {
      id: 'alerts',
      title: 'Active Alerts',
      value: `${activeAlertsCount}`,
      subtext: 'System alerts requiring review',
      icon: AlertTriangle,
      color: activeAlertsCount > 0 ? 'text-red-600 bg-red-50 border-red-100' : 'text-slate-500 bg-slate-50 border-slate-100',
      trend: { 
        label: activeAlertsCount > 0 ? 'Urgent action required in Hostel B' : 'All systems operating within bounds', 
        type: activeAlertsCount > 0 ? 'up' : 'neutral',
        val: activeAlertsCount > 0 ? 'Critical Spike' : 'Nominal' 
      },
      sparkline: activeAlertsCount > 0 ? [0, 1, 0, 0, 1, 2, 1, 0, 2, 1, 3, 2] : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      sparkColor: activeAlertsCount > 0 ? '#ef4444' : '#64748b',
      roleFocus: getRoleFocusBorder('alerts')
    }
  ];

  return (
    <div id="kpi-grid" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 font-sans">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSavings = card.id === 'savings';
        
        // Build sparkline path coordinates dynamically
        const maxVal = Math.max(...card.sparkline) || 1;
        const minVal = Math.min(...card.sparkline) || 0;
        const range = maxVal - minVal || 1;
        const points = card.sparkline
          .map((val, idx) => {
            const x = (idx / (card.sparkline.length - 1)) * 90 + 5;
            const y = 35 - ((val - minVal) / range) * 25;
            return `${x},${y}`;
          })
          .join(' ');

        return (
          <div
            key={card.id}
            id={`kpi-${card.id}`}
            className={`rounded-xl p-4 relative overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
              isSavings 
                ? 'bg-green-600 text-white border border-transparent shadow-sm' 
                : 'bg-white text-slate-800 border border-slate-200 shadow-sm'
            } ${card.roleFocus || ''}`}
          >
            {/* Sparkline overlay */}
            <div className={`absolute right-3 bottom-12 w-20 h-8 pointer-events-none ${isSavings ? 'opacity-20' : 'opacity-30'}`}>
              <svg className="w-full h-full" viewBox="0 0 100 40">
                <polyline
                  fill="none"
                  stroke={isSavings ? '#ffffff' : card.sparkColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
              </svg>
            </div>

            <div className="flex items-start justify-between">
              <div>
                <span className={`text-[11px] font-semibold uppercase tracking-wider block ${isSavings ? 'text-green-100/85' : 'text-slate-500'}`}>
                  {card.title}
                </span>
                <span className={`text-xl font-bold mt-1 block tracking-tight ${isSavings ? 'text-white' : 'text-slate-900'}`}>
                  {card.value}
                </span>
              </div>
              <div className={`p-1.5 rounded-lg shrink-0 ${
                isSavings 
                  ? 'bg-white/15 text-white' 
                  : `border ${card.color}`
              }`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className={`border-t mt-3 pt-2.5 flex items-center justify-between text-[10px] font-mono ${
              isSavings 
                ? 'border-white/10 text-green-100' 
                : 'border-slate-100 text-slate-500'
            }`}>
              <span className="truncate pr-1">{card.subtext}</span>
              <div className="flex items-center gap-0.5 shrink-0 font-bold">
                {card.trend.type === 'up' && (
                  <ArrowUpRight className={`h-3 w-3 ${
                    isSavings 
                      ? 'text-white' 
                      : card.id === 'alerts' || card.id === 'peak' ? 'text-red-500' : 'text-emerald-500'
                  }`} />
                )}
                {card.trend.type === 'down' && (
                  <ArrowDownRight className={`h-3 w-3 ${
                    isSavings ? 'text-white' : 'text-emerald-500'
                  }`} />
                )}
                <span className={
                  isSavings 
                    ? 'text-white' 
                    : card.trend.type === 'up' 
                      ? card.id === 'alerts' || card.id === 'peak' ? 'text-red-600' : 'text-emerald-600'
                      : card.trend.type === 'down' ? 'text-emerald-600' : 'text-slate-500'
                }>
                  {card.trend.val}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
