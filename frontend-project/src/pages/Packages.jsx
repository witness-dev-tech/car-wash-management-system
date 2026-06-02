import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  Layers, 
  PlusCircle, 
  FileText, 
  Coins, 
  Sparkles, 
  Tag, 
  Loader2 
} from 'lucide-react';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState({ PackageName: '', PackageDescription: '', PackagePrice: '' });
  const [loading, setLoading] = useState(false);

  const fetchPackages = async () => {
    try {
      const res = await api.get('/packages');
      setPackages(res.data);
    } catch { 
      toast.error('Failed to load wash packages'); 
    }
  };

  useEffect(() => { fetchPackages(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/packages', form);
      toast.success('Service package configured successfully!');
      setForm({ PackageName: '', PackageDescription: '', PackagePrice: '' });
      fetchPackages();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create package');
    } finally { 
      setLoading(false); 
    }
  };

  // Helper utility for rendering premium package styles based on name keywords
  const getPackageBadgeColor = (name = '') => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('premium')) return 'from-amber-400 to-orange-500 text-amber-950';
    if (lowerName.includes('classic')) return 'from-blue-400 to-indigo-500 text-blue-950';
    return 'from-slate-400 to-slate-500 text-slate-950';
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-100">
      
      {/* Page Header */}
      <div className="flex items-center gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm">
        <div className="bg-blue-600 p-3 rounded-xl text-white shadow-lg shadow-blue-500/20">
          <Layers className="h-6 w-6 stroke-[2]" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Service Tiers</h1>
          <p className="text-slate-400 text-sm">Configure operational service plans, inclusion descriptions, and dynamic rates</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form Column */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800">
            <PlusCircle className="h-5 w-5 text-blue-400" />
            <h2 className="text-lg font-bold text-slate-200">Add New Plan</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Package Name */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Tag className="h-3.5 w-3.5" /> Package Name *
              </label>
              <input 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors font-medium" 
                placeholder="e.g. Premium wash" 
                value={form.PackageName}
                onChange={e => setForm({ ...form, PackageName: e.target.value })} 
                required 
              />
            </div>

            {/* Description */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <FileText className="h-3.5 w-3.5" /> Service Inclusions
              </label>
              <textarea 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors resize-none" 
                rows={3} 
                placeholder="Describe what's included (e.g., Interior vacuum, tire shine)..."
                value={form.PackageDescription}
                onChange={e => setForm({ ...form, PackageDescription: e.target.value })} 
              />
            </div>

            {/* Price Input with absolute symbol tracking */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Coins className="h-3.5 w-3.5" /> Price Rate (RWF) *
              </label>
              <div className="relative">
                <input 
                  type="number" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-16 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors font-mono font-bold" 
                  placeholder="e.g. 15000" 
                  value={form.PackagePrice}
                  onChange={e => setForm({ ...form, PackagePrice: e.target.value })} 
                  required 
                  min="0" 
                />
                <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-500 tracking-wider">
                  RWF
                </span>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-blue-600/10 transition-all active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Configuring Schema...</span>
                </>
              ) : 'Create Package'}
            </button>
          </form>
        </div>

        {/* Display Cards Column */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-200">Active Service Cards</h2>
            <p className="text-slate-400 text-xs mt-0.5">Currently mapping {packages.length} active rates</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {packages.length === 0 ? (
              <div className="col-span-2 text-center py-16 text-slate-500 border border-dashed border-slate-800 rounded-xl">
                <div className="flex flex-col items-center justify-center gap-2">
                  <Sparkles className="h-8 w-8 text-slate-700 stroke-[1.5]" />
                  <span className="text-xs">No active packages deployed yet</span>
                </div>
              </div>
            ) : packages.map(pkg => (
              <div 
                key={pkg.PackageNumber} 
                className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl p-4 flex flex-col justify-between group transition-all duration-200 hover:-translate-y-0.5 shadow-inner"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-gradient-to-r ${getPackageBadgeColor(pkg.PackageName)}`}>
                      Tier {pkg.PackageNumber}
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-600 group-hover:text-slate-400 transition-colors">
                      ID: #{pkg.PackageNumber}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-slate-200 group-hover:text-blue-400 transition-colors line-clamp-1">
                    {pkg.PackageName}
                  </h3>
                  <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed h-8">
                    {pkg.PackageDescription || 'No supplementary detail records provided.'}
                  </p>
                </div>

                <div className="border-t border-slate-800/60 pt-3 mt-4 flex items-baseline justify-between">
                  <span className="text-slate-500 text-[10px] font-bold tracking-wider uppercase">
                    Rate
                  </span>
                  <div className="text-right">
                    <span className="text-xl font-black text-emerald-400 font-mono tracking-tight">
                      {Number(pkg.PackagePrice).toLocaleString()}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 ml-1 font-sans">
                      RWF
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}