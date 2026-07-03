/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Search, 
  Calendar, 
  FileText, 
  Check, 
  Info,
  CalendarDays,
  Sparkles
} from 'lucide-react';
import { buildings, anomalies, dailyTrendData, forecastData } from '../data/uniconDataset';

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState<string>('Daily Energy Report');
  const [exporting, setExporting] = useState<string | null>(null);

  const reportOptions = [
    { name: 'Daily Energy Report', desc: 'Breaks down active hourly consumption for all 6 campus sectors today.', type: 'CSV' },
    { name: 'Weekly Consumption Report', desc: 'Aggregated daily averages, costs, and carbon offsets for last 14 days.', type: 'CSV' },
    { name: 'Building Comparison Report', desc: 'Sector comparisons aligning Hostel A, B, Academic, Library, Cafe, and Labs.', type: 'PDF' },
    { name: 'Anomaly Detection Report', desc: 'Comprehensive log of all abnormal overnight spikes and resolution markers.', type: 'CSV' },
    { name: 'Forecast Report', desc: 'Predicted loading demands and confidence probability bounds for next week.', type: 'PDF' }
  ];

  const handleExport = (format: 'CSV' | 'PDF') => {
    setExporting(format);
    setTimeout(() => {
      setExporting(null);
      
      // Simulate physical download of pre-generated CSV/PDF
      const filename = `${selectedReport.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().slice(0,10)}.${format.toLowerCase()}`;
      let dummyContent = "";
      
      if (format === 'CSV') {
        dummyContent = "UNICON Dataset Export\nDate,Building,Usage kW,Expected kW,Status\n";
        dummyContent += buildings.map(b => `${new Date().toLocaleDateString()},${b.name},${b.currentUsage},${b.energyLimit},${b.status}`).join("\n");
      } else {
        dummyContent = `--- ENERGY GUARD PLATFORM PDF EXPORT ---\nReport: ${selectedReport}\nDate: ${new Date().toLocaleDateString()}\nData Source: UNICON Dataset\n`;
      }

      const blob = new Blob([dummyContent], { type: format === 'CSV' ? 'text/csv' : 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 1500);
  };

  // Render a mock preview of the spreadsheet based on selected report
  const renderPreviewTable = () => {
    switch (selectedReport) {
      case 'Daily Energy Report':
        return (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 font-mono text-[10px] text-slate-500 uppercase border-b border-slate-100">
              <tr>
                <th className="p-3">Building</th>
                <th className="p-3">Sector</th>
                <th className="p-3">Current kW</th>
                <th className="p-3">Average kWh</th>
                <th className="p-3">Peak kW</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {buildings.map(b => (
                <tr key={b.id} className="hover:bg-slate-50/50">
                  <td className="p-3 font-semibold text-slate-900">{b.name}</td>
                  <td className="p-3 font-mono uppercase text-slate-500">{b.type}</td>
                  <td className="p-3 font-mono font-bold text-slate-800">{b.currentUsage} kW</td>
                  <td className="p-3 font-mono text-slate-600">{b.dailyAverage} kWh</td>
                  <td className="p-3 font-mono text-slate-600">{b.peakDemand} kW</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      b.status === 'Critical' ? 'bg-red-50 text-red-600' : b.status === 'High Usage' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'Weekly Consumption Report':
        return (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 font-mono text-[10px] text-slate-500 uppercase border-b border-slate-100">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Total kWh</th>
                <th className="p-3">Cost ($)</th>
                <th className="p-3">Savings Achieved</th>
                <th className="p-3">Academic Loading</th>
                <th className="p-3">Hostels Load</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans font-mono">
              {dailyTrendData.slice(-6).map(d => (
                <tr key={d.date} className="hover:bg-slate-50/50">
                  <td className="p-3 font-sans font-semibold text-slate-800">{d.date}</td>
                  <td className="p-3 font-bold text-slate-900">{d.total.toLocaleString()} kWh</td>
                  <td className="p-3 text-blue-600">${d.cost.toFixed(2)}</td>
                  <td className="p-3 text-emerald-600">-{d.savings} kWh</td>
                  <td className="p-3 text-slate-600">{d["Academic Block"]} kWh</td>
                  <td className="p-3 text-slate-600">{d["Hostel A"] + d["Hostel B"]} kWh</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'Anomaly Detection Report':
        return (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 font-mono text-[10px] text-slate-500 uppercase border-b border-slate-100">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Building</th>
                <th className="p-3">Observed Load</th>
                <th className="p-3">Expected Load</th>
                <th className="p-3">Overload Variance</th>
                <th className="p-3">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {anomalies.map(anom => (
                <tr key={anom.id} className="hover:bg-slate-50/50">
                  <td className="p-3 font-mono text-slate-600 whitespace-nowrap">{anom.timestamp}</td>
                  <td className="p-3 font-semibold text-slate-950">{anom.building}</td>
                  <td className="p-3 font-mono font-bold text-red-600">{anom.actualUsage} kW</td>
                  <td className="p-3 font-mono text-slate-400">{anom.expectedUsage} kW</td>
                  <td className="p-3 font-mono text-slate-800">+{((anom.actualUsage - anom.expectedUsage)/anom.expectedUsage * 100).toFixed(0)}%</td>
                  <td className="p-3">
                    <span className="px-1.5 py-0.5 bg-slate-100 text-[9px] font-mono font-bold uppercase rounded">
                      {anom.type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      default:
        // Forecast Report
        return (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 font-mono text-[10px] text-slate-500 uppercase border-b border-slate-100">
              <tr>
                <th className="p-3">Day</th>
                <th className="p-3">Predicted demand</th>
                <th className="p-3">High confidence bound</th>
                <th className="p-3">Low confidence bound</th>
                <th className="p-3">Estimated Cost ($)</th>
                <th className="p-3">Peak Hour</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans font-mono">
              {forecastData.map(d => (
                <tr key={d.day} className="hover:bg-slate-50/50">
                  <td className="p-3 font-sans font-semibold text-slate-800">{d.day}</td>
                  <td className="p-3 font-bold text-slate-900">{d.predicted.toLocaleString()} kWh</td>
                  <td className="p-3 text-slate-500">{d.highInterval} kWh</td>
                  <td className="p-3 text-slate-500">{d.lowInterval} kWh</td>
                  <td className="p-3 text-blue-600">${d.estimatedCost.toFixed(2)}</td>
                  <td className="p-3 font-sans">{d.peakHour}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
    }
  };

  return (
    <div id="reports-container" className="space-y-6 font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900 tracking-tight">
            Campus Audit Reports
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compile downloadable consumption sheets and executive briefs from the official UNICON historical database
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Report Selectors List */}
        <div className="lg:col-span-4 space-y-3">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Available Auditing Modules
          </span>

          {reportOptions.map((opt) => (
            <button
              key={opt.name}
              onClick={() => setSelectedReport(opt.name)}
              className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 flex flex-col justify-between h-28 cursor-pointer ${
                selectedReport === opt.name 
                  ? 'border-sky-500 bg-sky-50/10 shadow-[0_2px_12px_rgba(2,132,199,0.03)]' 
                  : 'border-slate-100 bg-white hover:border-slate-200'
              }`}
            >
              <div>
                <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                  selectedReport === opt.name ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {opt.type} format
                </span>
                <h3 className="text-xs font-bold text-slate-900 mt-2 block">
                  {opt.name}
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal line-clamp-2 mt-1.5">
                {opt.desc}
              </p>
            </button>
          ))}
        </div>

        {/* Right Column: Spreadsheet Preview Area */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)] overflow-hidden flex flex-col justify-between">
          
          <div>
            {/* Header / Export Panel */}
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4.5 w-4.5 text-sky-600" />
                  <h3 className="text-sm font-display font-bold text-slate-800">
                    {selectedReport} Preview
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-slate-400 mt-0.5 block">
                  Auditing Interval: Calendar Year 2026
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExport('CSV')}
                  disabled={!!exporting}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold tracking-wide flex items-center gap-1.5 cursor-pointer disabled:opacity-75"
                >
                  {exporting === 'CSV' ? (
                    <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={() => handleExport('PDF')}
                  disabled={!!exporting}
                  className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold tracking-wide flex items-center gap-1.5 cursor-pointer disabled:opacity-75"
                >
                  {exporting === 'PDF' ? (
                    <div className="h-3.5 w-3.5 border-2 border-slate-700/30 border-t-slate-700 rounded-full animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>Export PDF</span>
                </button>
              </div>
            </div>

            {/* Simulated spreadsheet grid */}
            <div className="overflow-x-auto p-4">
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-inner">
                {renderPreviewTable()}
              </div>
            </div>
          </div>

          {/* Table footer info */}
          <div className="p-4 border-t border-slate-50 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>Rows: Compiled from UNICON binary arrays</span>
            <span className="text-sky-500 font-bold flex items-center gap-1">
              <Sparkles className="h-3 w-3 animate-spin [animation-duration:12s]" />
              Ready for executive presentation
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
