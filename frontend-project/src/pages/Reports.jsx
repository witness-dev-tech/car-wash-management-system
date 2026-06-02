import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  BarChart3, 
  Car, 
  Package, 
  Wrench, 
  CalendarDays, 
  CircleDollarSign, 
  Filter, 
  RotateCcw,
  Loader2,
  FileSpreadsheet
} from 'lucide-react';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState(null);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchSummary = async () => {
    try {
      const res = await api.get('/reports/summary');
      setSummary(res.data);
    } catch {
      // Gracefully capture layout exceptions without interrupting stream metrics
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/daily', { params: date ? { date } : {} });
      setReports(res.data);
    } catch { 
      toast.error('Failed to load tracking analytics'); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    fetchSummary(); 
    fetchReports(); 
  }, []);

  const totalPaid = reports.reduce((s, r) => s + Number(r.AmountPaid), 0);

  // Layout color helper mapping for key performance indicators (KPIs)
  const metricConfig = [
    { label: 'Registered Vehicles', value: summary?.totalCars || 0, icon: Car, color: 'text-blue-400 bg-blue-500/10 border-blue-500/10' },
    { label: 'Active Packages', value: summary?.totalPackages || 0, icon: Package, color: 'text-purple-400 bg-purple-500/10 border-purple-500/10' },
    { label: 'Services Executed', value: summary?.totalRecords || 0, icon: Wrench, color: 'text-amber-400 bg-amber-500/10 border-amber-500/10' },
    { label: "Today's Revenue", value: `${Number(summary?.todayRevenue || 0).toLocaleString()} RWF`, icon: CalendarDays, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10' },
    { label: 'Accumulated Revenue', value: `${Number(summary?.totalRevenue || 0).toLocaleString()} RWF`, icon: CircleDollarSign, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/10' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-100">
      
      {/* View Header */}
      <div className="flex items-center gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm">
        <div className="bg-blue-600 p-3 rounded-xl text-white shadow-lg shadow-blue-500/20">
          <BarChart3 className="h-6 w-6 stroke-[2]" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Operations Analytics</h1>
          <p className="text-slate-400 text-sm">Review real-time financial tracking statements, daily volumes, and product distributions</p>
        </div>
      </div>

      {/* Summary KPI Panel Grid */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {metricConfig.map((metric) => {
            const IconComponent = metric.icon;
            return (
              <div 
                key={metric.label} 
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700/80 transition-colors"
              >
                <div className={`inline-flex p-2.5 rounded-xl border mb-3 ${metric.color}`}>
                  <IconComponent className="h-5 w-5 stroke-[2]" />
                </div>
                <div className="text-xl font-black text-white tracking-tight font-mono">
                  {metric.value}
                </div>
                <div className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                  {metric.label}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Control Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[240px]">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              <CalendarDays className="h-3.5 w-3.5 text-blue-400" /> Operational Tracking Scope
            </label>
            <input 
              type="date" 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors font-sans" 
              value={date}
              onChange={e => setDate(e.target.value)} 
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button 
              onClick={fetchReports} 
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-5 rounded-xl text-sm shadow-md shadow-blue-600/10 transition-all active:scale-[0.99]"
            >
              <Filter className="h-4 w-4" />
              <span>Apply Filter</span>
            </button>
            <button 
              onClick={() => { setDate(''); setTimeout(fetchReports, 0); }} 
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold py-2.5 px-5 rounded-xl text-sm transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Log Ledger */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800/60">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
            <div>
              <h2 className="text-lg font-bold text-slate-200">
                Data Stream {date ? `— ${date}` : '(All Time Logs)'}
              </h2>
              <p className="text-slate-400 text-xs mt-0.5">Aggregated tracking record entries match current filters</p>
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl flex items-center gap-6 divide-x divide-slate-800 text-right">
            <div>
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Entries</span>
              <span className="text-sm font-mono font-bold text-slate-300">{reports.length} units</span>
            </div>
            <div className="pl-6">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Accumulated Remittance</span>
              <span className="text-sm font-mono font-black text-emerald-400">{totalPaid.toLocaleString()} RWF</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider">
                <th className="pb-3 font-semibold">Plate Number</th>
                <th className="pb-3 font-semibold">Driver / Custodian</th>
                <th className="pb-3 font-semibold">Plan Assigned</th>
                <th className="pb-3 font-semibold">Scope Description</th>
                <th className="pb-3 font-semibold">Remittance Settled</th>
                <th className="pb-3 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-slate-500 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                      <span>Compiling matrix stream logs...</span>
                    </div>
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-slate-500 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <BarChart3 className="h-8 w-8 text-slate-700 stroke-[1.5]" />
                      <span>No revenue matches found within specified timeline constraints</span>
                    </div>
                  </td>
                </tr>
              ) : (
                reports.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-800/30 group transition-colors">
                    <td className="py-3.5 font-mono font-black text-blue-400 tracking-wider">{r.PlateNumber}</td>
                    <td className="py-3.5 text-slate-200 font-medium">{r.DriverName}</td>
                    <td className="py-3.5 text-slate-300">{r.PackageName}</td>
                    <td className="py-3.5 text-slate-400 max-w-xs truncate" title={r.PackageDescription}>
                      {r.PackageDescription || 'Standard operational wash schema run.'}
                    </td>
                    <td className="py-3.5 font-mono font-bold text-emerald-400">
                      {Number(r.AmountPaid).toLocaleString()} RWF
                    </td>
                    <td className="py-3.5 text-slate-400 font-sans">
                      {r.PaymentDate?.split('T')[0] || r.PaymentDate}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            
            {/* Table Footer - Unified Summary Block */}
            {!loading && reports.length > 0 && (
              <tfoot>
                <tr className="bg-slate-950/60 border-t border-slate-800 font-bold text-slate-200 font-mono">
                  <td colSpan={4} className="px-3 py-3.5 font-sans text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Ledger Page Total Summary
                  </td>
                  <td className="py-3.5 text-emerald-400 font-black text-sm">
                    {totalPaid.toLocaleString()} RWF
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}