import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  Car, 
  Layers, 
  Wrench, 
  CreditCard, 
  BarChart3, 
  LogOut, 
  User, 
  Menu, 
  X 
} from 'lucide-react';

const links = [
  { to: '/cars', label: 'Cars', icon: Car },
  { to: '/packages', label: 'Packages', icon: Layers },
  { to: '/service-package', label: 'Service Package', icon: Wrench },
  { to: '/payment', label: 'Payment', icon: CreditCard },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

export default function Navbar({ user }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    try {
      await api.post('/auth/logout');
      toast.success('Logged out successfully');
      window.location.href = '/login';
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-50 backdrop-blur-md bg-opacity-95 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Brand Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-md shadow-blue-500/20">
              <Car className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                CWSMS
              </span>
              <span className="text-[10px] text-slate-400 tracking-widest uppercase font-semibold -mt-1">
                Management System
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => {
              const Icon = l.icon;
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium tracking-wide transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-600/10 text-blue-400 shadow-sm border border-blue-500/20'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 stroke-[2]" />
                  <span>{l.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* Desktop Profile & Logout */}
          <div className="hidden md:flex items-center gap-4 border-l border-slate-800 pl-4">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 ring-2 ring-slate-700/50">
                <User className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-200">
                  {user?.username || 'Admin'}
                </span>
                <span className="text-[11px] text-emerald-400 font-medium">
                  Active
                </span>
              </div>
            </div>
            <button
              onClick={logout}
              className="group p-2 rounded-lg bg-slate-800 border border-slate-700 hover:bg-red-500/10 hover:border-red-500/20 text-slate-400 hover:text-red-400 transition-all duration-200"
              title="Logout"
            >
              <LogOut className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="md:hidden flex items-center">
            <button
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors"
              onClick={() => setOpen(!open)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown Menu */}
      {open && (
        <div className="md:hidden border-t border-slate-800 bg-slate-900/95 backdrop-blur-md px-4 py-3 space-y-1 shadow-inner animate-in fade-in slide-in-from-top-2 duration-200">
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold pl-4 border-l-4 border-blue-400'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                  }`
                }
              >
                <Icon className="h-5 w-5 stroke-[2]" />
                <span>{l.label}</span>
              </NavLink>
            );
          })}
          
          {/* Mobile User Section */}
          <div className="border-t border-slate-800 pt-3 mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                <User className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium text-slate-300">
                {user?.username || 'Admin'}
              </span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-3 py-2 rounded-lg transition-colors shadow-sm shadow-red-600/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}