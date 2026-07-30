import React from 'react';
import { useDataProvider } from '../providers/DataProviderContext';
import { MultiFreqBioimpedanceChart } from '../components/charts/MultiFreqBioimpedanceChart';
import { ElectrodePatchHeatmap } from '../components/heatmap/ElectrodePatchHeatmap';
import { Activity, Radio, BarChart2, Zap } from 'lucide-react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export const LiveMonitoringPage: React.FC = () => {
  const { history, latestMeasurement, measurementBatch } = useDataProvider();

  const coleData = [5000, 10000, 50000, 100000].map((freq) => {
    const meas = history.find((m) => m.frequency === freq) || {
      real: 720 / Math.pow(freq / 50000, 0.15),
      imaginary: 165 * Math.sin(Math.atan(freq / 50000))
    };
    return {
      frequency: `${freq / 1000}kHz`,
      R: parseFloat(meas.real.toFixed(1)),
      Xc: parseFloat(meas.imaginary.toFixed(1))
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-400" />
            Live Spectroscopy Telemetry & Cole Dispersion Plot
          </h2>
          <p className="text-xs text-slate-400">
            Realtime High-Frequency Bioimpedance Stream — Zero Page Reloads
          </p>
        </div>

        <div className="flex items-center gap-2 bg-clinical-800 px-3 py-1.5 rounded-xl border border-clinical-700 text-xs font-mono text-teal-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          WebSocket Stream Active
        </div>
      </div>

      <MultiFreqBioimpedanceChart history={history} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-card rounded-2xl p-5 border border-clinical-700/60 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-clinical-700/40 pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Cole-Cole Bioimpedance Plot</h3>
                <p className="text-[11px] text-slate-400">Real Resistance R vs Reactance Xc (5kHz - 100kHz)</p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-clinical-800 px-2 py-0.5 rounded">
              Polar Arc Fit
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 10, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  type="number"
                  dataKey="R"
                  name="Resistance R"
                  unit=" Ω"
                  stroke="#94a3b8"
                  fontSize={10}
                  domain={['dataMin - 50', 'dataMax + 50']}
                />
                <YAxis
                  type="number"
                  dataKey="Xc"
                  name="Reactance Xc"
                  unit=" Ω"
                  stroke="#94a3b8"
                  fontSize={10}
                  domain={['dataMin - 30', 'dataMax + 30']}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#2dd4bf',
                    borderRadius: '0.75rem',
                    fontSize: '0.75rem',
                    color: '#ffffff',
                    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.7)'
                  }}
                  itemStyle={{ color: '#ffffff', fontWeight: 600 }}
                  labelStyle={{ color: '#2dd4bf', fontWeight: 700 }}
                />
                <Scatter name="Cole Frequency Arc" data={coleData} fill="#2dd4bf" line stroke="#2dd4bf" strokeWidth={2} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6">
          <ElectrodePatchHeatmap batch={measurementBatch} latestMeasurement={latestMeasurement} />
        </div>
      </div>
    </div>
  );
};
