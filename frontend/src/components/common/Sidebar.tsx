import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  User, 
  Activity, 
  Cpu, 
  FileText, 
  Settings, 
  Info,
  Layers,
  CheckCircle2,
  Lock,
  X
} from 'lucide-react';
import { useAuth } from '../../providers/AuthContext';

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const { role } = useAuth();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/patient', label: 'Patient Profile', icon: User },
    { path: '/live', label: 'Live Monitoring', icon: Activity },
    { path: '/devices', label: 'Device Manager', icon: Cpu },
    { path: '/reports', label: 'Reports & Export', icon: FileText },
    { path: '/settings', label: 'Settings', icon: Settings },
    { path: '/about', label: 'About Platform', icon: Info },
  ];

  const modules = [
    { id: 'FLAP', name: 'Flap Monitoring', active: true },
    { id: 'GRAFT', name: 'Skin Graft Monitoring', active: false },
    { id: 'BURN', name: 'Burn Monitoring', active: false },
    { id: 'ULCER', name: 'Pressure Ulcers', active: false },
    { id: 'FOOT', name: 'Diabetic Foot', active: false },
  ];

  const content = (
    <div className="p-4 space-y-6 flex flex-col h-full justify-between">
      <div className="space-y-6">
        {/* Mobile Header Close */}
        <div className="flex items-center justify-between lg:hidden border-b border-clinical-700/60 pb-3">
          <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
            Navigation Menu ({role})
          </span>
          <button
            onClick={onCloseMobile}
            className="p-1 rounded-lg bg-clinical-800 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Section */}
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 block mb-2">
            Clinical Portal Navigation
          </span>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-500/25 to-clinical-700 text-white border border-teal-500/40 shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-clinical-800/80'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 text-teal-400" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Modular Application Selector */}
        <div className="pt-4 border-t border-clinical-800">
          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-teal-400" />
              Clinical Modules
            </span>
          </div>

          <div className="space-y-1">
            {modules.map((m) => (
              <div
                key={m.id}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border ${
                  m.active
                    ? 'bg-clinical-800/90 text-teal-300 border-teal-500/40'
                    : 'bg-clinical-950/40 text-slate-400 border-transparent opacity-75'
                }`}
              >
                <div className="flex items-center gap-2">
                  {m.active ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  )}
                  <span className="truncate">{m.name}</span>
                </div>
                {!m.active && (
                  <span className="text-[9px] bg-clinical-800 text-slate-300 px-1.5 py-0.5 rounded border border-clinical-700 font-mono">
                    Future Module
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-clinical-800 bg-clinical-950/60 rounded-xl text-[11px] text-slate-300 space-y-1">
        <div className="flex items-center justify-between text-slate-200 font-semibold">
          <span>Decision Support Mode</span>
          <span className="text-teal-400 font-mono font-bold">Active</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-tight">
          Non-diagnostic continuous tissue health monitoring platform.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-clinical-900 border-r border-clinical-700/80 flex-col shrink-0 min-h-[calc(100vh-61px)]">
        {content}
      </aside>

      {/* Mobile Slide-Over Backdrop & Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-clinical-950/80 backdrop-blur-sm transition-opacity"
          ></div>
          <aside className="relative w-72 max-w-[80vw] bg-clinical-900 border-r border-clinical-700/80 flex flex-col h-full z-10 shadow-2xl overflow-y-auto">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
