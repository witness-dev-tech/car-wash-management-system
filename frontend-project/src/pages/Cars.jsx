import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  Car, 
  User, 
  Phone, 
  Hash, 
  Maximize2, 
  ChevronRight, 
  PlusCircle, 
  Search, 
  Loader2 
} from 'lucide-react';

const CAR_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Pickup', 'Minibus', 'Truck', 'Coupe', 'Van'];
const CAR_SIZES = ['Small', 'Medium', 'Large', 'Extra Large'];

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ PlateNumber: '', CarType: '', CarSize: '', DriverName: '', PhoneNumber: '' });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchCars = async () => {
    try {
      const res = await api.get('/cars');
      setCars(res.data);
    } catch { 
      toast.error('Failed to load registered vehicles'); 
    }
  };

  useEffect(() => { fetchCars(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/cars', form);
      toast.success('Car registered successfully!');
      setForm({ PlateNumber: '', CarType: '', CarSize: '', DriverName: '', PhoneNumber: '' });
      fetchCars();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register car');
    } finally { 
      setLoading(false); 
    }
  };

  // Filter cars based on search query (Plate Number or Driver Name)
  const filteredCars = cars.filter(car => 
    car.PlateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    car.DriverName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper utility for modern size badging colors
  const getSizeBadgeClass = (size) => {
    switch (size) {
      case 'Small': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Medium': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Large': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-100">
      
      {/* Header Banner */}
      <div className="flex items-center gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm">
        <div className="bg-blue-600 p-3 rounded-xl text-white shadow-lg shadow-blue-500/20">
          <Car className="h-6 w-6 stroke-[2]" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Vehicle Registry</h1>
          <p className="text-slate-400 text-sm">Onboard customer cars and review existing profiles</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form Column */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800">
            <PlusCircle className="h-5 w-5 text-blue-400" />
            <h2 className="text-lg font-bold text-slate-200">Register New Car</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Plate Number */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Hash className="h-3.5 w-3.5" /> Plate Number *
              </label>
              <input 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors font-mono font-bold tracking-widest uppercase" 
                placeholder="e.g. RAB 123 A" 
                value={form.PlateNumber}
                onChange={e => setForm({ ...form, PlateNumber: e.target.value })} 
                required 
              />
            </div>

            {/* Split Row for Type and Size */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  <Car className="h-3.5 w-3.5" /> Car Type *
                </label>
                <select 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors" 
                  value={form.CarType}
                  onChange={e => setForm({ ...form, CarType: e.target.value })} 
                  required
                >
                  <option value="" className="text-slate-600">Select...</option>
                  {CAR_TYPES.map(t => <option key={t} className="bg-slate-950" value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  <Maximize2 className="h-3.5 w-3.5" /> Car Size *
                </label>
                <select 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors" 
                  value={form.CarSize}
                  onChange={e => setForm({ ...form, CarSize: e.target.value })} 
                  required
                >
                  <option value="" className="text-slate-600">Select...</option>
                  {CAR_SIZES.map(s => <option key={s} className="bg-slate-950" value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* Driver Name */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <User className="h-3.5 w-3.5" /> Driver Name *
              </label>
              <input 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors" 
                placeholder="Full name" 
                value={form.DriverName}
                onChange={e => setForm({ ...form, DriverName: e.target.value })} 
                required 
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Phone className="h-3.5 w-3.5" /> Phone Number *
              </label>
              <input 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors" 
                placeholder="07XXXXXXXX" 
                value={form.PhoneNumber}
                onChange={e => setForm({ ...form, PhoneNumber: e.target.value })} 
                required 
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-blue-600/10 transition-all active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing Setup...</span>
                </>
              ) : 'Register Car'}
            </button>
          </form>
        </div>

        {/* Table/Data Column */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          
          {/* Header & Live Filter Utility */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-200">Registered Fleet</h2>
              <p className="text-slate-400 text-xs mt-0.5">Currently indexing {cars.length} vehicles</p>
            </div>
            
            {/* Live Search Field */}
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input 
                type="text"
                placeholder="Search plate or driver..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Clean Data Matrix */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Plate</th>
                  <th className="pb-3 font-semibold">Configuration</th>
                  <th className="pb-3 font-semibold">Size</th>
                  <th className="pb-3 font-semibold">Custodian / Driver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-sm">
                {filteredCars.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-12 text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Car className="h-8 w-8 text-slate-700 stroke-[1.5]" />
                        <span className="text-xs">No matching system records found</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredCars.map(car => (
                  <tr key={car.PlateNumber} className="hover:bg-slate-800/30 group transition-colors">
                    <td className="py-3.5 font-mono font-bold text-blue-400 tracking-wider">
                      {car.PlateNumber}
                    </td>
                    <td className="py-3.5 text-slate-300">
                      {car.CarType}
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${getSizeBadgeClass(car.CarSize)}`}>
                        {car.CarSize}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-medium font-sans">{car.DriverName}</span>
                        <span className="text-slate-500 text-xs flex items-center gap-1 mt-0.5">
                          <Phone className="h-2.5 w-2.5" /> {car.PhoneNumber}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}