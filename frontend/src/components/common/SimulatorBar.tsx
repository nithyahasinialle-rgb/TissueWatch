import React from 'react';
import { useDataProvider } from '../../providers/DataProviderContext';
import { ScenarioType } from '../../types/telemetry';
import { Activity, AlertTriangle, CheckCircle, RefreshCw, Zap } from 'lucide-react';

export const SimulatorBar: React.FC = () => {
  const { scenario, setScenario, dataSource } = useDataProvider();

  const scenarios: { type: ScenarioType; label: string; icon: any; color: string; desc: string }[] = [
    {
      type: 'HEALTHY',
      label: 'Normal Baseline',
      icon: CheckCircle,
      color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30',
      desc: 'Stable post-op bioimpedance trajectory'
    },
    {
      type: 'EARLY_ISCHEMIA',
      label: 'Early Perfusion Change',
      icon: Activity,
      color: 'bg-amber-500/20 text-amber-400 border-amber-500/40 hover:bg-amber-500/30',
      desc: 'Cellular swelling & phase angle drop'
    },
    {
      type: 'VENOUS_CONGESTION',
      label: 'Fluid Accumulation',
      icon: AlertTriangle,
      color: 'bg-orange-500/20 text-orange-400 border-orange-500/40 hover:bg-orange-500/30',
      desc: 'Extracellular volume expansion & low R'
    },
    {
      type: 'HEMATOMA',
      label: 'Localized Pool',
      icon: Zap,
      color: 'bg-red-500/20 text-red-400 border-red-500/40 hover:bg-red-500/30',
      desc: 'Sharp asymmetric bioimpedance drop'
    },
    {
      type: 'RECOVERY',
      label: 'Reperfusion Path',
      icon: RefreshCw,
      color: 'bg-teal-500/20 text-teal-400 border-teal-500/40 hover:bg-teal-500/30',
      desc: 'Progressive stabilization toward baseline'
    }
  ];

  return (
    <div className="bg-clinical-800/80 border-b border-clinical-700/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-400"></span>
        </span>
        <span className="font-semibold text-slate-300 tracking-wide uppercase text-[11px]">
          {dataSource === 'simulation' ? 'Bioimpedance Simulator Active' : 'ESP32 Hardware Linked'}
        </span>
        <span className="bg-clinical-700/60 text-slate-400 px-2 py-0.5 rounded text-[10px] font-mono">
          Multi-Freq Array Mode
        </span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-slate-400 mr-1 text-[11px]">Inject Clinical Scenario:</span>
        {scenarios.map((sc) => {
          const Icon = sc.icon;
          const isActive = scenario === sc.type;
          return (
            <button
              key={sc.type}
              onClick={() => setScenario(sc.type)}
              title={sc.desc}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-[11px] font-medium transition-all ${
                isActive
                  ? `${sc.color} ring-1 ring-white/20 shadow-md scale-[1.02]`
                  : 'bg-clinical-900/50 text-slate-400 border-clinical-700/40 hover:text-slate-200 hover:bg-clinical-700/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{sc.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
