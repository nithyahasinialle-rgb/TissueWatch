import React from 'react';
import { useDataProvider } from '../providers/DataProviderContext';
import { Settings, Cpu, Wifi, Sliders, Database, Shield } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { dataSource, setDataSource, provider } = useDataProvider();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-400" />
            Platform & Provider Settings
          </h2>
          <p className="text-xs text-slate-400">
            Configure Telemetry Data Ingestion Provider, Hardware Endpoints & Clinical Parameters
          </p>
        </div>
      </div>

      {/* Primary Data Provider Selection (1-Variable Switcher) */}
      <div className="glass-card rounded-2xl p-6 border border-clinical-700/60 space-y-4">
        <div className="flex items-center gap-2 border-b border-clinical-700/40 pb-3">
          <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Telemetry Data Provider Architecture</h3>
            <p className="text-[11px] text-slate-400">
              Implements IDataProvider abstraction strategy. UI automatically binds to active source.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Simulator Option */}
          <div
            onClick={() => setDataSource('simulation')}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              dataSource === 'simulation'
                ? 'bg-teal-500/15 border-teal-500/50 shadow-md shadow-teal-500/10'
                : 'bg-clinical-900/40 border-clinical-700/60 hover:bg-clinical-800/40'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-slate-100 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-teal-400" />
                Bioimpedance Simulator Mode
              </span>
              {dataSource === 'simulation' && (
                <span className="bg-teal-500 text-clinical-900 font-bold px-2 py-0.5 rounded text-[10px]">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Standalone client high-fidelity simulation engine. Generates realistic multi-frequency bioimpedance telemetry for 5 clinical scenarios.
            </p>
          </div>

          {/* Hardware ESP32 Option */}
          <div
            onClick={() => setDataSource('backend')}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              dataSource === 'backend'
                ? 'bg-teal-500/15 border-teal-500/50 shadow-md shadow-teal-500/10'
                : 'bg-clinical-900/40 border-clinical-700/60 hover:bg-clinical-800/40'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-slate-100 flex items-center gap-2">
                <Wifi className="w-4 h-4 text-teal-400" />
                ESP32 Hardware & REST / Socket.IO
              </span>
              {dataSource === 'backend' && (
                <span className="bg-teal-500 text-clinical-900 font-bold px-2 py-0.5 rounded text-[10px]">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Live hardware REST endpoint (`POST /api/measurement`) & Socket.IO real-time WebSocket broadcast server. Ready for physical ESP32 patch connection.
            </p>
          </div>
        </div>

        <div className="bg-clinical-950/60 p-3.5 rounded-xl border border-clinical-800 text-[11px] text-slate-400 flex items-center justify-between font-mono">
          <span>Active Provider Instance:</span>
          <span className="text-teal-300 font-semibold">{provider.name}</span>
        </div>
      </div>

      {/* Endpoint & Threshold Parameters */}
      <div className="glass-card rounded-2xl p-6 border border-clinical-700/60 space-y-4 text-xs">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-teal-400" />
          Clinical Risk Engine Parameters
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Baseline Deviation Threshold (Moderate Risk)
            </label>
            <input
              type="text"
              defaultValue="8.0 %"
              className="w-full bg-clinical-900 border border-clinical-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Baseline Deviation Threshold (Elevated Risk)
            </label>
            <input
              type="text"
              defaultValue="20.0 %"
              className="w-full bg-clinical-900 border border-clinical-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
