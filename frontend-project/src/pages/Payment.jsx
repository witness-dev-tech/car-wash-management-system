import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  CreditCard, 
  Receipt, 
  Calendar, 
  Coins, 
  Wrench, 
  Printer, 
  User, 
  Phone, 
  Car,
  FileText,
  Loader2 
} from 'lucide-react';

export default function Payment() {
  const [payments, setPayments] = useState([]);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ AmountPaid: '', PaymentDate: '', RecordNumber: '' });
  const [loading, setLoading] = useState(false);
  const [bill, setBill] = useState(null);

  const fetchAll = async () => {
    try {
      const [pay, srv] = await Promise.all([
        api.get('/payment'),
        api.get('/service-package')
      ]);
      setPayments(pay.data);
      setRecords(srv.data);
    } catch { 
      toast.error('Failed to load tracking records'); 
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleRecordSelect = (e) => {
    const recNum = e.target.value;
    setForm({ ...form, RecordNumber: recNum });
    if (recNum) {
      const rec = records.find(r => String(r.RecordNumber) === String(recNum));
      if (rec) setForm(prev => ({ ...prev, RecordNumber: recNum, AmountPaid: rec.PackagePrice }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/payment', form);
      toast.success('Transaction logged securely!');
      setForm({ AmountPaid: '', PaymentDate: '', RecordNumber: '' });
      setBill(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment processing failed');
    } finally { 
      setLoading(false); 
    }
  };

  const viewBill = async (recordNumber) => {
    try {
      const res = await api.get(`/payment/bill/${recordNumber}`);
      setBill(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bill compilation profile missing');
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-100 print:p-0">
      
      {/* Header Block - Hidden when printing */}
      <div className="flex items-center gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-sm print:hidden">
        <div className="bg-blue-600 p-3 rounded-xl text-white shadow-lg shadow-blue-500/20">
          <CreditCard className="h-6 w-6 stroke-[2]" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Financial Ledger</h1>
          <p className="text-slate-400 text-sm">Reconcile service tickets, process revenue collections, and build customer receipts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Processing Form Column - Hidden when printing */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm print:hidden">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800">
            <Coins className="h-5 w-5 text-blue-400" />
            <h2 className="text-lg font-bold text-slate-200">Process Collection</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Service Record Selection */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Wrench className="h-3.5 w-3.5" /> Service Ticket ID *
              </label>
              <select 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors" 
                value={form.RecordNumber} 
                onChange={handleRecordSelect} 
                required
              >
                <option value="" className="text-slate-600">Select un-reconciled ticket...</option>
                {records.map(r => (
                  <option key={r.RecordNumber} value={r.RecordNumber} className="bg-slate-950 text-slate-300 text-xs">
                    Ticket #{r.RecordNumber} ➔ {r.PlateNumber} | {r.PackageName} ({Number(r.PackagePrice).toLocaleString()} RWF)
                  </option>
                ))}
              </select>
            </div>

            {/* Amount Paid */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Coins className="h-3.5 w-3.5" /> Amount Settled (RWF) *
              </label>
              <div className="relative">
                <input 
                  type="number" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-16 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors font-mono font-bold" 
                  placeholder="0.00" 
                  value={form.AmountPaid}
                  onChange={e => setForm({ ...form, AmountPaid: e.target.value })} 
                  required 
                  min="0" 
                />
                <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-500">RWF</span>
              </div>
            </div>

            {/* Payment Date */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Calendar className="h-3.5 w-3.5" /> Settlement Date *
              </label>
              <input 
                type="date" 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors text-sans" 
                value={form.PaymentDate}
                onChange={e => setForm({ ...form, PaymentDate: e.target.value })} 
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
                  <span>Settling Ledger...</span>
                </>
              ) : 'Log Settlement'}
            </button>
          </form>
        </div>

        {/* Receipt Container - Centers and strips styles dynamically when printing */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 print:col-span-12 print:static print:w-full">
          {bill ? (
            <div className="bg-slate-900 border-2 border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden ring-4 ring-blue-500/5 print:bg-white print:text-slate-950 print:border-none print:shadow-none print:ring-0">
              
              {/* Receipt Styling Accents */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 print:hidden" />
              
              {/* Top Meta Terminal Header */}
              <div className="text-center border-b border-dashed border-slate-800/80 pb-5 mb-5 print:border-slate-300">
                <h2 className="text-xl font-black text-white tracking-widest print:text-black">CWSMS LABS</h2>
                <p className="text-slate-400 text-xs mt-0.5 print:text-slate-600 font-medium">SmartPark Operations • Rubavu District</p>
                <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 bg-slate-950 rounded-full border border-slate-800 text-[10px] font-black tracking-widest text-blue-400 uppercase print:bg-slate-100 print:text-slate-800 print:border-slate-200">
                  <Receipt className="h-3 w-3" /> Digital Statement Bill
                </div>
              </div>

              {/* Receipt Body Parameter Grid */}
              <div className="space-y-3.5 text-xs font-medium">
                <div className="flex justify-between items-center"><span className="text-slate-500 print:text-slate-600">Invoice Identifier</span><span className="font-mono text-slate-300 font-bold print:text-black">#INV-{bill.PaymentNumber}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-500 print:text-slate-600">Vehicle Identifier</span><span className="font-mono font-black text-blue-400 tracking-wider bg-slate-950 border border-slate-800/60 px-2 py-0.5 rounded-md print:text-black print:bg-none print:border-none print:p-0">{bill.PlateNumber}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-500 print:text-slate-600">Custodian / Driver</span><span className="text-slate-200 font-semibold print:text-black">{bill.DriverName}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-500 print:text-slate-600">Vehicle Profile</span><span className="text-slate-300 print:text-black">{bill.CarType} • <span className="text-slate-400 print:text-slate-600 text-[11px]">{bill.CarSize}</span></span></div>
                <div className="flex justify-between items-center"><span className="text-slate-500 print:text-slate-600">Contact Number</span><span className="font-mono text-slate-300 print:text-black">{bill.PhoneNumber}</span></div>
                
                <hr className="border-slate-800 border-dashed my-4 print:border-slate-300" />
                
                <div className="flex justify-between items-center"><span className="text-slate-500 print:text-slate-600">Applied Service</span><span className="text-blue-400 font-bold print:text-black">{bill.PackageName}</span></div>
                <div className="flex justify-between items-start gap-4"><span className="text-slate-500 print:text-slate-600 whitespace-nowrap">Service Scope</span><span className="text-slate-400 text-right text-[11px] leading-relaxed line-clamp-2 max-w-xs print:text-slate-700">{bill.PackageDescription || 'Complete basic operational profile wash.'}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-500 print:text-slate-600">Operation Timestamp</span><span className="text-slate-300 print:text-black">{bill.ServiceDate?.split('T')[0] || bill.ServiceDate}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-500 print:text-slate-600">Settlement Timestamp</span><span className="text-slate-300 print:text-black">{bill.PaymentDate?.split('T')[0] || bill.PaymentDate}</span></div>
                
                <hr className="border-slate-800 border-dashed my-4 print:border-slate-300" />
                
                {/* Total Cleared Remittance Anchor */}
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between print:bg-slate-100 print:border-slate-300">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700">Remittance Paid</span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight print:text-emerald-700">
                      {Number(bill.AmountPaid).toLocaleString()}
                    </span>
                    <span className="text-xs font-black text-slate-500 ml-1.5 print:text-slate-700">RWF</span>
                  </div>
                </div>
              </div>

              {/* Print Submission Trigger Action Button - Automatically drops out of hardware printing passes */}
              <button 
                onClick={() => window.print()} 
                className="w-full mt-5 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold py-3 px-4 rounded-xl transition-colors shadow-inner print:hidden"
              >
                <Printer className="h-4 w-4" />
                <span>Print Hardware Bill</span>
              </button>
            </div>
          ) : (
            <div className="bg-slate-900 border border-dashed border-slate-800 rounded-2xl p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-3 h-[460px] print:hidden">
              <Receipt className="h-10 w-10 text-slate-700 stroke-[1.2]" />
              <div className="max-w-xs space-y-1">
                <span className="text-sm font-bold text-slate-400 block">No Active Terminal Stream</span>
                <span className="text-xs text-slate-500 block">Select a record row entry below from history matrix logs to stream live invoice bills.</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History Ledger Table Logs - Drops out under physical document passes */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm print:hidden">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-200">Payment Audit Logs</h2>
          <p className="text-slate-400 text-xs mt-0.5">Indexing {payments.length} ledger history updates</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider">
                <th className="pb-3 font-semibold">Invoice ID</th>
                <th className="pb-3 font-semibold">Plate</th>
                <th className="pb-3 font-semibold">Driver / Custodian</th>
                <th className="pb-3 font-semibold">Applied Plan</th>
                <th className="pb-3 font-semibold">Remittance</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <CreditCard className="h-8 w-8 text-slate-700 stroke-[1.5]" />
                      <span>No payment transactions indexed on this account</span>
                    </div>
                  </td>
                </tr>
              ) : payments.map(p => (
                <tr key={p.PaymentNumber} className="hover:bg-slate-800/30 group transition-colors">
                  <td className="py-3.5 font-mono font-bold text-slate-400">#INV-{p.PaymentNumber}</td>
                  <td className="py-3.5 font-mono font-black text-blue-400 tracking-wider">{p.PlateNumber}</td>
                  <td className="py-3.5 text-slate-300 font-medium">{p.DriverName}</td>
                  <td className="py-3.5 text-slate-400">{p.PackageName}</td>
                  <td className="py-3.5 font-mono font-bold text-emerald-400">{Number(p.AmountPaid).toLocaleString()} RWF</td>
                  <td className="py-3.5 text-slate-400 font-sans">{p.PaymentDate?.split('T')[0] || p.PaymentDate}</td>
                  <td className="py-3.5 text-right">
                    <button 
                      onClick={() => viewBill(p.RecordNumber)} 
                      className="inline-flex items-center gap-1 text-[11px] bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white px-2.5 py-1.5 rounded-md font-semibold border border-blue-500/10 transition-all"
                    >
                      <Receipt className="h-3 w-3" />
                      <span>Stream Bill</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global CSS Inject Layer specifically handles printing layouts */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:p-0 {
            padding: 0 !important;
          }
          .print\\:col-span-12 {
            grid-column: span 12 / span 12 !important;
          }
        }
      `}</style>
    </div>
  );
}