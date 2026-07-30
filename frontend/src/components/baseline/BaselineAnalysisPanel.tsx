import React from 'react';
import { PatientSession, DetailedMeasurement, RiskAssessment } from '../../types/telemetry';
import { GitCompare, TrendingUp, TrendingDown, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface BaselineAnalysisPanelProps {
  session: PatientSession | null;
  latestMeasurement: DetailedMeasurement | null;
  riskAssessment: RiskAssessment | null;
}

export const BaselineAnalysisPanel: React.FC<BaselineAnalysisPanelProps> = ({
  session,
  latestMeasurement,
  riskAssessment
}) => {
  const baseR = session?.baselineResistance || 720.0;
  const basePhase = session?.baselinePhase || 18.2;

  const currentR = latestMeasurement?.real || 720.0;
  const currentPhase = latestMeasurement?.phase || 18.2;

  const rDiff = ((currentR - baseR) / baseR) * 100;
  const phaseDiff = ((currentPhase - basePhase) / basePhase) * 100;
  const overallDev = riskAssessment?.baselineDeviationPercent || Math.abs(rDiff);

  // Recovery trajectory direction
  let recoveryDirection = 'Parallel to Baseline';
  let dirIcon = CheckCircle;
  let dirColor = 'text-teal-400 bg-teal-500/10 border-teal-500/30';

  if (overallDev < 8) {
    recoveryDirection = 'Optimal Trajectory (Within Baseline Bounds)';
    dirIcon = CheckCircle;
    dirColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  } else if (rDiff > 0) {
    recoveryDirection = 'Elevated Resistance Drift (Monitoring Swelling)';
    dirIcon = TrendingUp;
    dirColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
  } else {
    recoveryDirection = 'Decreased Resistance Shift (Monitoring Hydration)';
    dirIcon = TrendingDown;
    dirColor = 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
  }

  const DirIcon = dirIcon;

  return (
    <div className="glass-card rounded-2xl p-5 border border-clinical-700/60 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-clinical-700/40 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <GitCompare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Patient Baseline Analysis</h3>
            <p className="text-[11px] text-slate-400">Post-Op Baseline vs Realtime Telemetry</p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-slate-400 bg-clinical-800 px-2.5 py-1 rounded-lg border border-clinical-700">
          Patient-Specific Standard
        </span>
      </div>

      {/* Main Metric comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="bg-clinical-800/60 border border-clinical-700/50 rounded-xl p-3 space-y-1">
          <span className="text-[10px] uppercase font-semibold text-slate-400">
            Post-Op Baseline (50kHz)
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold font-mono text-slate-100">{baseR} Ω</span>
            <span className="text-[11px] font-mono text-slate-400">θ {basePhase}°</span>
          </div>
          <span className="text-[10px] text-slate-400 block">Recorded Post-Surgery</span>
        </div>

        <div className="bg-clinical-800/60 border border-clinical-700/50 rounded-xl p-3 space-y-1">
          <span className="text-[10px] uppercase font-semibold text-slate-400">
            Latest Telemetry (50kHz)
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold font-mono text-teal-300">{currentR} Ω</span>
            <span className="text-[11px] font-mono text-slate-400">θ {currentPhase}°</span>
          </div>
          <span className="text-[10px] text-slate-400 block">Realtime Acquisition</span>
        </div>

        <div className="bg-clinical-800/60 border border-clinical-700/50 rounded-xl p-3 space-y-1">
          <span className="text-[10px] uppercase font-semibold text-slate-400">
            Baseline Deviation
          </span>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-lg font-bold font-mono ${
                overallDev < 8
                  ? 'text-emerald-400'
                  : overallDev < 20
                  ? 'text-amber-400'
                  : 'text-alertRed-500'
              }`}
            >
              {rDiff > 0 ? '+' : ''}
              {rDiff.toFixed(1)}%
            </span>
            <span className="text-[10px] text-slate-400">Relative Shift</span>
          </div>
          <span className="text-[10px] text-slate-400 block">Individualized Threshold</span>
        </div>
      </div>

      {/* Trajectory Indicator */}
      <div className={`p-3 rounded-xl border flex items-center gap-3 text-xs ${dirColor}`}>
        <DirIcon className="w-5 h-5 shrink-0" />
        <div>
          <span className="font-semibold block">{recoveryDirection}</span>
          <p className="text-[11px] opacity-90">
            Bioimpedance comparison evaluates current metrics solely against the patient's individual baseline.
          </p>
        </div>
      </div>
    </div>
  );
};
