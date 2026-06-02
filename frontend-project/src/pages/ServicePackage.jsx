import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  Wrench, 
  Calendar, 
  Car, 
  Package, 
  PlusCircle, 
  Edit3, 
  Trash2, 
  XCircle, 
  Loader2 
} from 'lucide-react';

export default function ServicePackage() {
  const [records, setRecords] = useState([]);
  const [cars, setCars] = useState([]);
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState({ ServiceDate: '', PlateNumber: '', PackageNumber: '' });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [r, c, p] = await Promise.all([
        api.get('/service-package'),
        api.get('/cars'),
        api.get('/packages')
      ]);
      setRecords(r.data);
      setCars(c.data);
      setPackages(p.data);
    } catch { 
      toast.error('Failed to aggregate contextual dependencies'); 
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/service-package/${editId}`, form);
        toast.success('Service log updated successfully');
        setEditId(null);
      } else {
        await api.post('/service-package', form);
        toast.success('Active service ticket assigned!');
      }
      setForm({ ServiceDate: '', PlateNumber: '', PackageNumber: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transaction submission faulted');
    } finally { 
      setLoading(false); 
    }
  };

  const handleEdit = (rec) => {
    setEditId(rec.RecordNumber);
    setForm({
      ServiceDate: rec.ServiceDate?.split('T')[0] || rec.ServiceDate,
      PlateNumber: rec.PlateNumber,
      PackageNumber: rec.PackageNumber
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to drop this service log row?')) return;
    try {
      await api.delete(`/service-package/${id}`);
      toast.success('Service record purged');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Purge request rejected');
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm({ ServiceDate: '', PlateNumber: '', PackageNumber: '' });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-100">
      
      {/* View Header */}
      <div className="flex items-center gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm">
        <div className="bg-blue-600 p-3 rounded-xl text-white shadow-lg shadow-blue-500/20">
          <Wrench className="h-6 w-6 stroke-[2]" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Service Dispatch</h1>
          <p className="text-slate-400 text-sm">Assign wash profiles to checked-in vehicles, track queue dates, and manage dynamic workflow tickets</p>
        </div>
      </div>

      {/* Dynamic Action Input Box */}
      <div className={`bg-slate-900 border rounded-2xl p-6 shadow-sm transition-all duration-300 ${
        editId ? 'border-amber-500/40 ring-4 ring-amber-500/5' : 'border-slate-800'
      }`}>
        <div className="flex items-center gap-2 mb-5 pb-3 border-b border-slate-800/60">
          {editId ? (
            <Edit3 className="h-5 w-5 text-amber-400" />
          ) : (
            <PlusCircle className="h-5 w-5 text-blue-400" />
          )}
          <h2 className="text-lg font-bold text-slate-200">
            {editId ? `Modify Dispatch Ticket #${editId}` : 'Dispatch New Queue Ticket'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
          {/* Target Service Date */}
          <div className="md:col-span-3">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              <Calendar className="h-3.5 w-3.5" /> Service Date *
            </label>
            <input 
              type="date" 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors" 
              value={form.ServiceDate}
              onChange={e => setForm({ ...form, ServiceDate: e.target.value })} 
              required 
            />
          </div>

          {/* Assigned Car Dropdown */}
          <div className="md:col-span-3">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              <Car className="h-3.5 w-3.5" /> Target Vehicle *
            </label>
            <select 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors" 
              value={form.PlateNumber}
              onChange={e => setForm({ ...form, PlateNumber: e.target.value })} 
              required
            >
              <option value="" className="text-slate-600">Select vehicle matrix...</option>
              {cars.map(c => (
                <option key={c.PlateNumber} value={c.PlateNumber} className="bg-slate-950 text-slate-300">
                  {c.PlateNumber} ({c.DriverName})
                </option>
              ))}
            </select>
          </div>

          {/* Selected Product Package */}
          <div className="md:col-span-3">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              <Package className="h-3.5 w-3.5" /> Assigned Package *
            </label>
            <select 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors" 
              value={form.PackageNumber}
              onChange={e => setForm({ ...form, PackageNumber: e.target.value })} 
              required
            >
              <option value="" className="text-slate-600">Select washing plan...</option>
              {packages.map(p => (
                <option key={p.PackageNumber} value={p.PackageNumber} className="bg-slate-950 text-slate-300">
                  {p.PackageName} ➔ {Number(p.PackagePrice).toLocaleString()} RWF
                </option>
              ))}
            </select>
          </div>

          {/* Control Triggers */}
          <div className="md:col-span-3 flex gap-2.5">
            <button 
              type="submit" 
              disabled={loading} 
              className={`flex-1 flex items-center justify-center gap-1.5 font-bold py-3 px-4 rounded-xl text-sm transition-all active:scale-[0.99] shadow-sm ${
                editId 
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/10' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/10'
              }`}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : editId ? (
                <>
                  <Edit3 className="h-4 w-4" />
                  <span>Update</span>
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4" />
                  <span>Add Log</span>
                </>
              )}
            </button>
            {editId && (
              <button 
                type="button" 
                onClick={cancelEdit} 
                className="flex items-center justify-center bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 p-3 rounded-xl transition-colors"
                title="Cancel modification"
              >
                <XCircle className="h-5 w-5" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Main Records Matrix */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-200">Active Workflow Logs</h2>
          <p className="text-slate-400 text-xs mt-0.5 font-medium">Tracking {records.length} operational line events</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider">
                <th className="pb-3 font-semibold">Ticket ID</th>
                <th className="pb-3 font-semibold">Queue Date</th>
                <th className="pb-3 font-semibold">Plate Number</th>
                <th className="pb-3 font-semibold">Driver / Custodian</th>
                <th className="pb-3 font-semibold">Plan Assigned</th>
                <th className="pb-3 font-semibold">Base Cost</th>
                <th className="pb-3 font-semibold text-right">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Wrench className="h-8 w-8 text-slate-700 stroke-[1.5]" />
                      <span>No active records logged in the system queue</span>
                    </div>
                  </td>
                </tr>
              ) : records.map(rec => (
                <tr key={rec.RecordNumber} className="hover:bg-slate-800/30 group transition-colors">
                  <td className="py-4 font-mono font-bold text-slate-400">#TK-{rec.RecordNumber}</td>
                  <td className="py-4 text-slate-300 font-medium font-sans">{rec.ServiceDate?.split('T')[0] || rec.ServiceDate}</td>
                  <td className="py-4 font-mono font-black text-blue-400 tracking-wider">{rec.PlateNumber}</td>
                  <td className="py-4 text-slate-200 font-medium">{rec.DriverName}</td>
                  <td className="py-4 text-slate-400">{rec.PackageName}</td>
                  <td className="py-4 font-mono font-bold text-emerald-400">{Number(rec.PackagePrice).toLocaleString()} RWF</td>
                  <td className="py-4 text-right">
                    <div className="inline-flex gap-2">
                      <button 
                        onClick={() => handleEdit(rec)} 
                        className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-amber-400/80 hover:text-amber-400 hover:bg-slate-800 transition-colors"
                        title="Edit log entry"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(rec.RecordNumber)} 
                        className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-red-400/80 hover:text-red-400 hover:bg-slate-800 transition-colors"
                        title="Purge row entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}