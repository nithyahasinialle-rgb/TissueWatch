import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, UserRole } from '../providers/AuthContext';
import { Activity, ShieldCheck, Stethoscope, Building2, User, Check, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('DOCTOR');
  const [customName, setCustomName] = useState('');

  const rolesList: {
    id: UserRole;
    title: string;
    badge: string;
    icon: any;
    color: string;
    desc: string;
    defaultName: string;
    email: string;
  }[] = [
    {
      id: 'DOCTOR',
      title: 'Attending Doctor / Clinician',
      badge: 'Full Clinical Suite',
      icon: Stethoscope,
      color: 'bg-teal-500/15 border-teal-500/50 text-teal-300',
      desc: 'Full clinical decision support, multi-frequency spectroscopy, Cole plots, electrode patch heatmaps & simulator controls.',
      defaultName: 'Dr. Rajesh Sharma, MD',
      email: 'dr.sharma@apollo.org'
    },
    {
      id: 'MANAGEMENT',
      title: 'Hospital Management / Admin',
      badge: 'Operations & Hardware',
      icon: Building2,
      color: 'bg-sky-500/15 border-sky-500/50 text-sky-300',
      desc: 'Executive overview, hardware patch inventory, IoT connection uptime, department utilization & alert logs.',
      defaultName: 'Rajesh K. Menon',
      email: 'admin.menon@fortis.org'
    },
    {
      id: 'PATIENT',
      title: 'Patient Access Portal',
      badge: 'Personal Recovery',
      icon: User,
      color: 'bg-indigo-500/15 border-indigo-500/50 text-indigo-300',
      desc: 'Reassuring recovery progress, post-operative baseline status, care team contacts & non-diagnostic monitoring timeline.',
      defaultName: 'Priya Sharma',
      email: 'priya.sharma@gmail.com'
    }
  ];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(selectedRole, customName.trim() || undefined);
    navigate('/');
  };

  const activeConfig = rolesList.find((r) => r.id === selectedRole)!;

  return (
    <div className="min-h-screen bg-clinical-950 flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/10 blur-[150px] rounded-full pointer-events-none"></div>

      <div className="max-w-xl w-full glass-card border border-clinical-700/80 rounded-3xl p-8 shadow-2xl space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 rounded-2xl bg-gradient-to-br from-teal-400 to-clinical-500 shadow-xl shadow-teal-500/20 mb-1">
            <Activity className="w-8 h-8 text-clinical-900 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">TissueWatch</h1>
          <p className="text-xs text-slate-300 font-medium">
            Continuous Tissue Health Monitoring Platform
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="space-y-3 text-xs">
          <span className="text-[11px] uppercase font-bold tracking-wider text-slate-300 block text-center">
            Select Portal Access Role
          </span>

          <div className="grid grid-cols-1 gap-2.5">
            {rolesList.map((r) => {
              const Icon = r.icon;
              const isSelected = selectedRole === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => {
                    setSelectedRole(r.id);
                    setCustomName('');
                  }}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5 ${
                    isSelected
                      ? `${r.color} shadow-lg ring-1 ring-white/10 scale-[1.01]`
                      : 'bg-clinical-900/50 border-clinical-700/60 text-slate-400 hover:bg-clinical-800/40 hover:text-slate-200'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl border ${isSelected ? 'bg-clinical-900' : 'bg-clinical-950/60'}`}>
                    <Icon className="w-5 h-5 shrink-0" />
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-100 text-xs">{r.title}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-clinical-900 border border-current font-semibold">
                        {r.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{r.desc}</p>
                  </div>

                  {isSelected && (
                    <div className="bg-teal-500 text-clinical-900 p-1 rounded-full shrink-0 mt-1">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs pt-2 border-t border-clinical-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Account Name</label>
              <input
                type="text"
                value={customName || activeConfig.defaultName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full bg-clinical-900 border border-clinical-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 font-semibold focus:outline-none focus:border-teal-400"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Email Credentials</label>
              <input
                type="email"
                defaultValue={activeConfig.email}
                className="w-full bg-clinical-900 border border-clinical-700/80 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-teal-400"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-teal-500 hover:bg-teal-400 text-clinical-900 py-3 rounded-xl font-bold text-xs transition-all shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Enter {activeConfig.title}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center text-[10px] text-slate-400">
          Strictly non-diagnostic decision-support continuous tissue health platform.
        </div>
      </div>
    </div>
  );
};
