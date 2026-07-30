import React, { useState } from 'react';
import { DeviceInfo } from '../../types/telemetry';
import { Cpu, Wifi, Battery, Activity, Clock, Plus, ShieldCheck, Zap } from 'lucide-react';

interface DeviceManagerCardProps {
  deviceInfo: DeviceInfo | null;
}

export const DeviceManagerCard: React.FC<DeviceManagerCardProps> = ({ deviceInfo }) => {
  const [showAddModal, setShowAddModal] = useState(false);

  const activeDevice = deviceInfo || {
    deviceId: 'PATCH001',
    patientId: 'PAT-8842',
    firmwareVersion: '1.0.4-PROD',
    batteryLevel: 94,
    rssi: -62,
    packetRate: 2.5,
    connectionLatency: 18,
    status: 'ONLINE' as const,
    lastSeen: new Date().toISOString()
  };

  const devicesList = [
    activeDevice,
    {
      deviceId: 'PATCH002',
      patientId: null,
      firmwareVersion: '1.0.4-PROD',
      batteryLevel: 100,
      rssi: -45,
      packetRate: 0,
      connectionLatency: 0,
      status: 'STANDBY' as const,
      lastSeen: '10 mins ago'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-teal-400" />
            Hardware Device Manager
          </h2>
          <p className="text-xs text-slate-400">
            Active Wearable Bioimpedance Patch Telemetry Links & ESP32 Pairings
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-teal-500 hover:bg-teal-400 text-clinical-900 px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 shadow-md shadow-teal-500/20"
        >
          <Plus className="w-4 h-4" />
          Register New ESP32 Patch
        </button>
      </div>

      {/* Grid of Devices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {devicesList.map((dev) => (
          <div
            key={dev.deviceId}
            className={`glass-card rounded-2xl p-5 border transition-all ${
              dev.status === 'ONLINE'
                ? 'border-teal-500/40 shadow-lg shadow-teal-500/5'
                : 'border-clinical-700/60 opacity-85'
            }`}
          >
            <div className="flex items-center justify-between border-b border-clinical-700/40 pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-clinical-800 text-teal-300 border border-clinical-700">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-100 font-mono">{dev.deviceId}</h3>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold ${
                        dev.status === 'ONLINE'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-clinical-800 text-slate-400 border border-clinical-700'
                      }`}
                    >
                      {dev.status}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    {dev.patientId ? `Assigned: ${dev.patientId}` : 'Unassigned Standby'}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 block font-mono">Firmware</span>
                <span className="text-xs font-mono font-semibold text-teal-300">v{dev.firmwareVersion}</span>
              </div>
            </div>

            {/* Performance Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 text-xs">
              <div className="bg-clinical-900/60 p-2.5 rounded-xl border border-clinical-800">
                <span className="text-[10px] text-slate-400 block flex items-center gap-1">
                  <Battery className="w-3.5 h-3.5 text-emerald-400" /> Battery
                </span>
                <span className="text-sm font-bold font-mono text-slate-100">{dev.batteryLevel}%</span>
              </div>

              <div className="bg-clinical-900/60 p-2.5 rounded-xl border border-clinical-800">
                <span className="text-[10px] text-slate-400 block flex items-center gap-1">
                  <Wifi className="w-3.5 h-3.5 text-teal-400" /> RSSI
                </span>
                <span className="text-sm font-bold font-mono text-slate-100">{dev.rssi} dBm</span>
              </div>

              <div className="bg-clinical-900/60 p-2.5 rounded-xl border border-clinical-800">
                <span className="text-[10px] text-slate-400 block flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-sky-400" /> Rate
                </span>
                <span className="text-sm font-bold font-mono text-slate-100">{dev.packetRate} Hz</span>
              </div>

              <div className="bg-clinical-900/60 p-2.5 rounded-xl border border-clinical-800">
                <span className="text-[10px] text-slate-400 block flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" /> Latency
                </span>
                <span className="text-sm font-bold font-mono text-slate-100">{dev.connectionLatency} ms</span>
              </div>
            </div>

            {/* Bottom Status Info */}
            <div className="pt-2 border-t border-clinical-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>Bioimpedance Front-End: AFE4300 / AD5933</span>
              <span className="font-mono text-slate-400">REST POST Endpoint Active</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Device Modal Placeholder */}
      {showAddModal && (
        <div className="fixed inset-0 bg-clinical-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-clinical-900 border border-clinical-700/80 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-100">Pair New Wearable ESP32 Patch</h3>
            <p className="text-xs text-slate-400">
              Enter the Device MAC / Serial identifier printed on the Bioimpedance Patch hardware.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Device ID (e.g. PATCH003)</label>
                <input
                  type="text"
                  placeholder="PATCH003"
                  className="w-full bg-clinical-950 border border-clinical-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Patient Identifier</label>
                <input
                  type="text"
                  placeholder="PAT-8842"
                  className="w-full bg-clinical-950 border border-clinical-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-teal-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="bg-teal-500 hover:bg-teal-400 text-clinical-900 px-4 py-2 rounded-xl font-bold text-xs"
              >
                Register Device
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
