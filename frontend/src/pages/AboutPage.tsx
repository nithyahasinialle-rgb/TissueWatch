import React from 'react';
import { Info, ShieldCheck, Activity, Cpu, Code2, HeartPulse } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Info className="w-5 h-5 text-teal-400" />
            About TissueWatch Platform
          </h2>
          <p className="text-xs text-slate-400">
            Continuous Tissue Health Monitoring Platform — Biomedical Architecture & Clinical Rationale
          </p>
        </div>
      </div>

      {/* Mission & Purpose */}
      <div className="glass-card rounded-2xl p-6 border border-clinical-700/60 space-y-4">
        <div className="flex items-center gap-2 text-teal-400 border-b border-clinical-700/40 pb-3">
          <HeartPulse className="w-5 h-5" />
          <h3 className="text-base font-bold text-slate-100">Clinical Decision Support Mission</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          TissueWatch is a non-diagnostic biomedical platform engineered to receive continuous multi-frequency bioimpedance spectroscopy telemetry from wearable patch hardware and transform raw signals into intelligent decision support.
        </p>
        <div className="bg-clinical-950/60 p-4 rounded-xl border border-clinical-800 text-xs space-y-2">
          <span className="font-bold text-slate-200 block">Strict Language Policy Compliance:</span>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            TissueWatch is strictly a clinical decision-support tool, NOT an automated diagnostic device. All system displays emphasize continuous monitoring guidelines ("Elevated Risk", "Deviation From Baseline", "Clinical Review Recommended").
          </p>
        </div>
      </div>

      {/* Hardware Payload Specification */}
      <div className="glass-card rounded-2xl p-6 border border-clinical-700/60 space-y-3 font-mono text-xs">
        <div className="flex items-center gap-2 text-teal-400 border-b border-clinical-700/40 pb-2">
          <Code2 className="w-4 h-4" />
          <h3 className="text-sm font-bold text-slate-100">ESP32 Telemetry REST Payload Format</h3>
        </div>
        <p className="text-[11px] font-sans text-slate-400">
          The backend ingests raw measurements via <code className="text-teal-300">POST /api/measurement</code> accepting the standardized ESP32 JSON payload without frontend modification:
        </p>
        <pre className="bg-clinical-950 p-4 rounded-xl text-teal-300 border border-clinical-800 overflow-x-auto text-[11px]">
{`{
  "deviceId": "PATCH001",
  "patientId": "PAT-8842",
  "timestamp": "2026-07-30T17:50:00Z",
  "electrodePair": "E1-E2",
  "frequency": 50000,
  "real": 715.4,
  "imaginary": 162.1,
  "impedance": 733.5,
  "phase": 17.6,
  "battery": 95,
  "firmware": "1.0.0"
}`}
        </pre>
      </div>
    </div>
  );
};
