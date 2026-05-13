import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Wallet,
  Car,
  History,
  Road,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  User,
  BarChart3,
  Users,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin, isOperator } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const userLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/wallet', icon: Wallet, label: 'Wallet' },
    { to: '/vehicles', icon: Car, label: 'Vehicles' },
    { to: '/history', icon: History, label: 'History' },
    { to: '/toll-booth', icon: Road, label: 'Toll Booth' },
  ];

  const adminLinks = [
    { to: '/admin', icon: BarChart3, label: 'Analytics' },
    { to: '/admin/booths', icon: Road, label: 'Manage Booths' },
    { to: '/admin/users', icon: Users, label: 'Users' },
  ];

  const operatorLinks = [
    { to: '/operator', icon: ShieldCheck, label: 'Operations' },
  ];

  const links = isAdmin ? adminLinks : isOperator ? operatorLinks : userLinks;

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-slate-900 text-white border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <Road className="h-7 w-7 text-emerald-400" />
            <span className="font-bold text-lg hidden sm:block">SmartToll<span className="text-emerald-400">.io</span></span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-2 text-sm text-slate-300">
                <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-full">
                  <User className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-xs font-medium">{user.name}</span>
                  <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded-full ${
                    isAdmin ? 'bg-purple-500/20 text-purple-300' : isOperator ? 'bg-blue-500/20 text-blue-300' : 'bg-emerald-500/20 text-emerald-300'
                  }`}>
                    {user.role}
                  </span>
                </div>
              </div>
            )}
            {user && (
              <button
                onClick={logout}
                className="flex items-center gap-1 text-slate-400 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-slate-800"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:block text-sm">Logout</span>
              </button>
            )}
            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-800"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-700 bg-slate-800">
          <div className="px-4 py-3 space-y-1">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                  isActive(link.to)
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-700'
                }`}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
