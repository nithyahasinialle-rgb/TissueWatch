import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { DetailedMeasurement } from '../../types/telemetry';
import { Activity, Radio, BarChart2 } from 'lucide-react';

interface MultiFreqBioimpedanceChartProps {
  history: DetailedMeasurement[];
}

export const MultiFreqBioimpedanceChart: React.FC<MultiFreqBioimpedanceChartProps> = ({ history }) => {
  const [activeTab, setActiveTab] = useState<'resistance' | 'reactance' | 'impedance' | 'phase'>('resistance');
  const [selectedFreq, setSelectedFreq] = useState<number>(50000); // 50kHz default

  const chartData = history
    .filter((m) => m.frequency === selectedFreq)
    .slice(-40)
    .map((m, idx) => {
      const dateObj = new Date(m.timestamp);
      const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      return {
        index: idx,
        time: timeStr,
        Resistance: m.real,
        Reactance: m.imaginary,
        Impedance: m.impedance,
        Phase: m.phase,
        Electrode: m.electrodePair
      };
    });

  return (
    <div className="glass-card rounded-2xl p-5 border border-clinical-700/60 shadow-xl space-y-4">
      {/* Top Header & Chart Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-clinical-700/40 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Continuous Bioimpedance Telemetry</h3>
            <p className="text-[11px] text-slate-400">Realtime Animated Multi-Frequency Spectroscopy</p>
          </div>
        </div>

        {/* Frequency & Signal Mode Selector */}
        <div className="flex items-center gap-2">
          <div className="bg-clinical-900/80 p-1 rounded-lg border border-clinical-700/60 flex items-center gap-1 text-[11px]">
            <Radio className="w-3.5 h-3.5 text-teal-400 ml-1.5" />
            {[5000, 10000, 50000, 100000].map((freq) => (
              <button
                key={freq}
                onClick={() => setSelectedFreq(freq)}
                className={`px-2 py-0.5 rounded font-mono font-medium transition-all ${
                  selectedFreq === freq
                    ? 'bg-teal-500 text-clinical-900 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {freq / 1000}kHz
              </button>
            ))}
          </div>

          <div className="bg-clinical-900/80 p-1 rounded-lg border border-clinical-700/60 flex items-center gap-1 text-[11px]">
            <button
              onClick={() => setActiveTab('resistance')}
              className={`px-2.5 py-1 rounded font-medium transition-all ${
                activeTab === 'resistance' ? 'bg-clinical-700 text-teal-300 font-semibold' : 'text-slate-400'
              }`}
            >
              Resistance (R)
            </button>
            <button
              onClick={() => setActiveTab('reactance')}
              className={`px-2.5 py-1 rounded font-medium transition-all ${
                activeTab === 'reactance' ? 'bg-clinical-700 text-teal-300 font-semibold' : 'text-slate-400'
              }`}
            >
              Reactance (Xc)
            </button>
            <button
              onClick={() => setActiveTab('impedance')}
              className={`px-2.5 py-1 rounded font-medium transition-all ${
                activeTab === 'impedance' ? 'bg-clinical-700 text-teal-300 font-semibold' : 'text-slate-400'
              }`}
            >
              Magnitude (|Z|)
            </button>
            <button
              onClick={() => setActiveTab('phase')}
              className={`px-2.5 py-1 rounded font-medium transition-all ${
                activeTab === 'phase' ? 'bg-clinical-700 text-teal-300 font-semibold' : 'text-slate-400'
              }`}
            >
              Phase (θ)
            </button>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="time"
              stroke="#94a3b8"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={10}
              domain={['dataMin - 20', 'dataMax + 20']}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />
            <Tooltip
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
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#f8fafc' }} />

            {activeTab === 'resistance' && (
              <Line
                type="monotone"
                dataKey="Resistance"
                name={`Resistance R (${selectedFreq / 1000}kHz) [Ω]`}
                stroke="#2dd4bf"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {activeTab === 'reactance' && (
              <Line
                type="monotone"
                dataKey="Reactance"
                name={`Reactance Xc (${selectedFreq / 1000}kHz) [Ω]`}
                stroke="#818cf8"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {activeTab === 'impedance' && (
              <Line
                type="monotone"
                dataKey="Impedance"
                name={`Impedance Magnitude |Z| (${selectedFreq / 1000}kHz) [Ω]`}
                stroke="#38bdf8"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {activeTab === 'phase' && (
              <Line
                type="monotone"
                dataKey="Phase"
                name={`Phase Angle θ (${selectedFreq / 1000}kHz) [°]`}
                stroke="#f43f5e"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-clinical-800">
        <span className="flex items-center gap-1 font-mono text-slate-300">
          <BarChart2 className="w-3.5 h-3.5 text-teal-400" />
          Sampling Frequency: {selectedFreq / 1000} kHz | Buffer: {chartData.length} Live Packets
        </span>
        <span className="text-slate-400">
          WebSocket Stream Active - Zero Page Reloads
        </span>
      </div>
    </div>
  );
};
