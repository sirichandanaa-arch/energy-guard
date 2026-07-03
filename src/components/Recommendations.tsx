/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  CheckCircle, 
  Leaf, 
  Trash2, 
  Sparkles, 
  HelpCircle, 
  Check, 
  Flame, 
  X,
  TrendingDown,
  Info
} from 'lucide-react';
import { Recommendation } from '../data/uniconDataset';

interface RecommendationsProps {
  recommendations: Recommendation[];
  onToggleImplement: (id: string) => void;
}

export default function Recommendations({
  recommendations,
  onToggleImplement
}: RecommendationsProps) {

  const getPriorityStyle = (priority: 'High' | 'Medium' | 'Low') => {
    switch (priority) {
      case 'High':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Low':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'HVAC':
        return 'bg-sky-100 text-sky-700';
      case 'Lighting':
        return 'bg-yellow-100 text-yellow-800';
      case 'Equipment':
        return 'bg-indigo-100 text-indigo-700';
      case 'Load Shifting':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const totalPossibleSavings = recommendations.reduce((acc, rec) => acc + (rec.implemented ? 0 : rec.estimatedSavings), 0);
  const implementedSavings = recommendations.reduce((acc, rec) => acc + (rec.implemented ? rec.estimatedSavings : 0), 0);

  return (
    <div id="recommendations-container" className="space-y-6 font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900 tracking-tight">
            AI Optimization recommendations
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Prescriptive efficiency directives based on structural UNICON baseline regression
          </p>
        </div>
      </div>

      {/* Saving Analytics Overview Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)] flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Savings Achieved This Month
            </span>
            <span className="text-3xl font-display font-bold text-emerald-600 mt-1 block">
              ${implementedSavings}
            </span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-3">
            Equivalent to {Math.round(implementedSavings * 8.3)} kWh saved
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)] flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Unrealized Potential Savings
            </span>
            <span className="text-3xl font-display font-bold text-slate-800 mt-1 block">
              ${totalPossibleSavings}
            </span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-3">
            Awaiting executive administrative override
          </div>
        </div>

        <div className="bg-emerald-900 text-emerald-100 rounded-2xl p-5 border border-emerald-800 flex items-start gap-3">
          <Leaf className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-white uppercase tracking-wider block">
              Eco Stewardship Target
            </span>
            <p className="text-[10px] leading-relaxed">
              Implementing all high-priority cards decreases overall campus carbon footprint by 1.8 tons CO₂ weekly, supporting the university's 2030 Net Zero pledge.
            </p>
          </div>
        </div>

      </div>

      {/* Recommendations Cards List */}
      <div className="space-y-4">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            id={`rec-card-${rec.id}`}
            className={`bg-white rounded-2xl p-5 border shadow-[0_1px_4px_rgba(0,0,0,0.01)] flex flex-col md:flex-row md:items-center justify-between gap-5 transition-all ${
              rec.implemented 
                ? 'border-emerald-200 bg-emerald-50/20' 
                : 'border-slate-100 hover:shadow-md'
            }`}
          >
            {/* Left Content Column */}
            <div className="space-y-3 flex-1">
              
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-0.5 border text-[9px] font-mono font-bold uppercase rounded ${getPriorityStyle(rec.priority)}`}>
                  {rec.priority} Priority
                </span>
                
                <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded ${getCategoryColor(rec.category)}`}>
                  {rec.category}
                </span>

                <span className="text-slate-400 font-mono text-[10px]">
                  Affected Building: <strong className="text-slate-700 font-sans">{rec.buildingAffected}</strong>
                </span>
              </div>

              {/* Rationale and suggested action */}
              <div className="space-y-1">
                <h4 className="text-sm font-display font-bold text-slate-900 leading-tight">
                  {rec.suggestedAction}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed max-w-4xl">
                  {rec.rationale}
                </p>
              </div>

            </div>

            {/* Right Action Column */}
            <div className="flex items-center gap-6 self-start md:self-center shrink-0">
              
              {/* Estimated Savings Tag */}
              <div className="text-right">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block leading-none">
                  Estimated Savings
                </span>
                <span className="text-xl font-display font-bold text-emerald-600 mt-1 block leading-none">
                  ${rec.estimatedSavings} <span className="text-xs text-slate-400 font-sans font-normal">/mo</span>
                </span>
              </div>

              {/* Implement action toggle button */}
              <button
                onClick={() => onToggleImplement(rec.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border cursor-pointer transition-all flex items-center gap-1.5 ${
                  rec.implemented 
                    ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700' 
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {rec.implemented ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Implemented</span>
                  </>
                ) : (
                  <span>Apply Measure</span>
                )}
              </button>

            </div>

          </div>
        ))}
      </div>

      <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-2.5 text-xs text-slate-500 font-sans">
        <Info className="h-4.5 w-4.5 text-slate-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          The prescriptive recommendation list leverages dynamic thresholds based on daily occupancy indices. Applying a measure automatically credits the <strong>Energy Savings Achieved</strong> tally on the Dashboard today.
        </p>
      </div>

    </div>
  );
}
