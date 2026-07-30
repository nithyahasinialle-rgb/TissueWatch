import React, { useState } from 'react';
import { useDataProvider } from '../../providers/DataProviderContext';
import { useAuth } from '../../providers/AuthContext';
import { 
  Activity, 
  Cpu, 
  Wifi, 
  Battery, 
  Clock, 
  UserCheck, 
  LogOut, 
  Menu, 
  X,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { useNavigate, NavLink } from 'react-router-dom';

interface HeaderProps {
  onToggleMobileSidebar?: () => void;
  isMobileSidebarOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar, isMobileSidebarOpen }) => {
  const { isConnected, dataSource, setDataSource, patientSession, deviceInfo } = useDataProvider();
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getElapsed = () => {
    if (!patientSession?.startTime) return '6h 15m';
    const diffMs = Date.now() - new Date(patientSession.startTime).getTime();
    const hrs = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hrs}h ${mins}m`;
  };

  return (
    <header className="bg-clinical-900/95 backdrop-blur-md border-b border-clinical-700/80 px-4 sm:px-6 py-3 sticky top-0 z-40 flex items-center justify-between shadow-xl">
      {/* Brand & Mobile Hamburger Menu */}
      <div className="flex items-center gap-3">
        {/* Mobile Menu Button */}
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-xl bg-clinical-800 text-slate-200 border border-clinical-700 hover:bg-clinical-700 transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-teal-400 to-clinical-500 p-2 sm:p-2.5 rounded-xl shadow-md shadow-teal-500/10">
            <Activity className="w-5 h-5 text-clinical-900 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white font-sans">
                TissueWatch
              </h1>
              <span className="bg-teal-500/15 border border-teal-500/40 text-teal-300 text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                {role}
              </span>
            </div>
            <p className="hidden sm:block text-xs text-slate-300 font-medium">
              Continuous Tissue Health Monitoring Platform
            </p>
          </div>
        </div>
      </div>

      {/* Center: Current Patient Context Pill (Desktop View) */}
      {patientSession && (
        <div className="hidden xl:flex items-center gap-4 bg-clinical-800/90 border border-clinical-700/80 rounded-xl px-4 py-2 text-xs">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              Active Patient
            </span>
            <span className="font-bold text-white">{patientSession.patientName}</span>
          </div>
          <div className="h-6 w-px bg-clinical-700/80"></div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              Patient ID
            </span>
            <span className="font-mono text-teal-300 font-bold">{patientSession.patientId}</span>
          </div>
          <div className="h-6 w-px bg-clinical-700/80"></div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              Procedure / Flap
            </span>
            <span className="text-slate-200 truncate max-w-[170px] font-medium">{patientSession.flapType}</span>
          </div>
          <div className="h-6 w-px bg-clinical-700/80"></div>
          <div className="flex items-center gap-1.5 text-slate-200 bg-clinical-950/60 px-2.5 py-1 rounded-lg border border-clinical-700/60">
            <Clock className="w-3.5 h-3.5 text-teal-400" />
            <span className="font-mono font-semibold text-[11px]">{getElapsed()}</span>
          </div>
        </div>
      )}

      {/* Right Controls: Hardware Toggle & User Pill */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Source Toggle Switch */}
        <div className="bg-clinical-800 p-1 rounded-xl border border-clinical-700/80 flex items-center gap-1 text-xs">
          <button
            onClick={() => setDataSource('simulation')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium text-[11px] transition-all flex items-center gap-1.5 ${
              dataSource === 'simulation'
                ? 'bg-teal-500 text-clinical-900 font-bold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Simulator</span>
          </button>
          <button
            onClick={() => setDataSource('backend')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium text-[11px] transition-all flex items-center gap-1.5 ${
              dataSource === 'backend'
                ? 'bg-teal-500 text-clinical-900 font-bold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ESP32 Hardware</span>
          </button>
        </div>

        {/* User Profile Pill & Logout */}
        <div className="flex items-center gap-2 bg-clinical-800/90 border border-clinical-700/80 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs text-slate-200">
          <div className="w-6 h-6 rounded-full bg-teal-500/20 border border-teal-500/40 text-teal-300 flex items-center justify-center font-bold text-[10px]">
            {user?.name ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('') : 'RS'}
          </div>
          <div className="hidden sm:flex flex-col text-[11px]">
            <span className="font-bold text-white leading-tight">{user?.name || 'Dr. Rajesh Sharma'}</span>
            <span className="text-[9px] text-teal-300 font-mono font-semibold">{role}</span>
          </div>
          <button
            onClick={handleLogout}
            title="Logout / Switch Role"
            className="p-1 rounded-lg text-slate-300 hover:text-alertRed-500 hover:bg-clinical-700/60 ml-0.5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
