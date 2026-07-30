import React from 'react';
import { useDataProvider } from '../providers/DataProviderContext';
import { User, HeartPulse, Shield, FileText } from 'lucide-react';

export const PatientPage: React.FC = () => {
  const { patientSession } = useDataProvider();

  const patient = patientSession || {
    patientId: 'PAT-8842',
    patientName: 'Priya Sharma',
    procedure: 'Free DIEP Flap Reconstruction',
    flapType: 'Deep Inferior Epigastric Perforator (DIEP)',
    surgeon: 'Dr. Rajesh Sharma, MD',
    startTime: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    baselineResistance: 720.0,
    baselineReactance: 165.0,
    baselinePhase: 18.2,
    baselineImpedance: 738.7,
    activeModule: 'FLAP'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <User className="w-5 h-5 text-teal-400" />
            Patient Clinical Profile & Post-Op Baseline
          </h2>
          <p className="text-xs text-slate-400">
            Individualized Bioimpedance Baseline Reference & Surgical Parameters
          </p>
        </div>

        <span className="text-xs font-mono text-teal-300 bg-teal-500/10 border border-teal-500/30 px-3 py-1.5 rounded-xl">
          Patient ID: {patient.patientId}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Main Demographics */}
        <div className="md:col-span-4 glass-card rounded-2xl p-6 border border-clinical-700/60 space-y-4">
          <div className="flex flex-col items-center text-center pb-4 border-b border-clinical-700/40">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-400/20 to-clinical-700 flex items-center justify-center border-2 border-teal-500/30 text-teal-300 font-bold text-2xl mb-3 shadow-lg">
              PS
            </div>
            <h3 className="text-lg font-bold text-slate-100">{patient.patientName}</h3>
            <span className="text-xs font-mono text-teal-400">ID: {patient.patientId}</span>
            <span className="text-[11px] text-slate-400 mt-1">Age: 48 | Sex: Female | City: Mumbai</span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Attending Surgeon:</span>
              <span className="font-semibold">{patient.surgeon}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Procedure:</span>
              <span className="font-semibold">{patient.procedure}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Flap Type:</span>
              <span className="font-semibold truncate max-w-[150px]">{patient.flapType}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Surgery Time:</span>
              <span className="font-mono text-slate-200">08:30 AM IST</span>
            </div>
          </div>
        </div>

        {/* Baseline Bioimpedance Reference Card */}
        <div className="md:col-span-8 glass-card rounded-2xl p-6 border border-clinical-700/60 space-y-5">
          <div className="flex items-center justify-between border-b border-clinical-700/40 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <HeartPulse className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Immediate Post-Operative Baseline</h3>
                <p className="text-[11px] text-slate-400">Individual Reference Fingerprint (Recorded Post-Closure)</p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
              Baseline Verified
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="bg-clinical-900/60 p-3.5 rounded-xl border border-clinical-800">
              <span className="text-[10px] text-slate-400 block">Baseline R (50kHz)</span>
              <span className="text-xl font-bold font-mono text-slate-100">{patient.baselineResistance} Ω</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Real Part</span>
            </div>

            <div className="bg-clinical-900/60 p-3.5 rounded-xl border border-clinical-800">
              <span className="text-[10px] text-slate-400 block">Baseline Xc (50kHz)</span>
              <span className="text-xl font-bold font-mono text-slate-100">{patient.baselineReactance} Ω</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Reactance</span>
            </div>

            <div className="bg-clinical-900/60 p-3.5 rounded-xl border border-clinical-800">
              <span className="text-[10px] text-slate-400 block">Baseline Phase (θ)</span>
              <span className="text-xl font-bold font-mono text-teal-300">{patient.baselinePhase}°</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Phase Angle</span>
            </div>

            <div className="bg-clinical-900/60 p-3.5 rounded-xl border border-clinical-800">
              <span className="text-[10px] text-slate-400 block">Baseline Magnitude</span>
              <span className="text-xl font-bold font-mono text-slate-100">{patient.baselineImpedance} Ω</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Total Vector</span>
            </div>
          </div>

          <div className="bg-clinical-900/40 p-4 rounded-xl border border-clinical-800 text-xs text-slate-300 space-y-2">
            <span className="font-semibold text-slate-200 block">Surgical Protocol Note:</span>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Post-operative baseline was measured 15 minutes following microvascular anastomosis. All continuous bioimpedance risk calculations evaluate localized shifts strictly against this individual baseline dataset.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
