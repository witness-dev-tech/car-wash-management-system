import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  Car, 
  User, 
  Lock, 
  UserPlus, 
  LogIn, 
  Loader2, 
  Sparkles 
} from 'lucide-react';

export default function Login({ setUser }) {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', confirmPassword: '' });

  const handleInputChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (isRegistering) {
      // Client-side payload verification validation before dispatching
      if (form.password !== form.confirmPassword) {
        toast.error('Passwords do not match');
        setLoading(false);
        return;
      }

      try {
        await api.post('/auth/register', {
          username: form.username,
          password: form.password
        });
        toast.success('Account generated! Please log in.');
        setIsRegistering(false);
        setForm({ username: '', password: '', confirmPassword: '' });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Registration failed');
      } finally {
        setLoading(false);
      }
    } else {
      // Standard application entry point routine
      try {
        const res = await api.post('/auth/login', {
          username: form.username,
          password: form.password
        });
        setUser(res.data.user);
        toast.success('Welcome back to standard operations!');
        navigate('/', { replace: true });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Identity authorization failed');
      } finally {
        setLoading(false);
      }
    }
  };

  const toggleAuthMode = () => {
    setIsRegistering(!isRegistering);
    setForm({ username: '', password: '', confirmPassword: '' });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 relative overflow-hidden select-none">
      
      {/* Background Graphic Ambient Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        
        {/* Core System Branding Header */}
        <div className="text-center mb-8">
          <div className="inline-flex bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-2xl text-white shadow-xl shadow-blue-500/20 mb-4 animate-pulse">
            <Car className="h-8 w-8 stroke-[2]" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">CWSMS LABS</h1>
          <p className="text-slate-400 text-xs mt-1.5 font-medium tracking-wide">Car Washing Sales Management System</p>
          
        </div>

        {/* Modular Access Card Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/60">
            <h2 className="text-xl font-bold text-slate-100 tracking-tight">
              {isRegistering ? 'Create Master Account' : 'Operator Portal'}
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {isRegistering ? 'Step 1 of 1' : 'Secure Entry'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Identity Username Input Wrapper */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <User className="h-3.5 w-3.5 text-blue-500" /> Username Account
              </label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors font-medium"
                  placeholder="Enter username identifier..."
                  value={form.username}
                  onChange={e => handleInputChange('username', e.target.value)}
                  required
                />
                <User className="absolute left-4 top-3.5 h-4 w-4 text-slate-600 pointer-events-none" />
              </div>
            </div>

            {/* Secret Security Key Input Wrapper */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Lock className="h-3.5 w-3.5 text-blue-500" /> Account Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors font-mono tracking-widest"
                  placeholder="••••••••••••"
                  value={form.password}
                  onChange={e => handleInputChange('password', e.target.value)}
                  required
                />
                <Lock className="absolute left-4 top-3.5 h-4 w-4 text-slate-600 pointer-events-none" />
              </div>
            </div>

            {/* Verification Password Layer - Displays conditionally using short-circuit logical assertions */}
            {isRegistering && (
              <div className="animate-fadeIn">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Re-type Password *
                </label>
                <div className="relative">
                  <input
                    type="password"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors font-mono tracking-widest"
                    placeholder="••••••••••••"
                    value={form.confirmPassword}
                    onChange={e => handleInputChange('confirmPassword', e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {/* Processing Submission Trigger Button */}
            <button 
              type="submit" 
              disabled={loading} 
              className={`w-full mt-2 flex items-center justify-center gap-2 text-sm font-bold py-3 px-4 rounded-xl text-white transition-all active:scale-[0.99] shadow-lg ${
                isRegistering 
                  ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/10' 
                  : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/10'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing Context...</span>
                </>
              ) : isRegistering ? (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>Register System Profile</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Authenticate Operator</span>
                </>
              )}
            </button>
          </form>

          {/* Mode Switch Toggle Button */}
          <div className="mt-5 pt-4 border-t border-slate-800/60 text-center">
            <button
              onClick={toggleAuthMode}
              className="text-xs font-semibold text-slate-400 hover:text-blue-400 transition-colors"
            >
              {isRegistering 
                ? 'Already have credential mappings? Sign In here' 
                : "Don't have an operations profile yet? Create Account"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}