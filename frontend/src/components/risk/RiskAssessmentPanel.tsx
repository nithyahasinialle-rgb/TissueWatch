import React from 'react';
import { RiskAssessment } from '../../types/telemetry';
import { ShieldCheck, AlertCircle, TrendingUp, Info, CheckCircle2 } from 'lucide-react';

interface RiskAssessmentPanelProps {
  riskAssessment: RiskAssessment | null;
}

export const RiskAssessmentPanel: React.FC<RiskAssessmentPanelProps> = ({ riskAssessment }) => {
  const risk = riskAssessment || {
    overallRisk: 'LOW' as const,
    riskScore: 12,
    confidence: 96,
    trend: 'STABLE' as const,
    recommendation: 'Continuous Tissue Monitoring - Perfusion Within Normal Post-Op Baseline',
    baselineDeviationPercent: 2.1,
    coleParameters: { r0: 820, rInfinity: 590, fc: 54000, alpha: 0.78 }
  };

  const getRiskBadge = () => {
    switch (risk.overallRisk) {
      case 'LOW':
        return {
          label: 'LOW RISK',
          color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-emerald-500/10',
          indicator: 'bg-emerald-400'
        };
      case 'MODERATE':
        return {
          label: 'MODERATE RISK',
          color: 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-amber-500/10',
          indicator: 'bg-amber-400'
        };
      case 'ELEVATED':
        return {
          label: 'ELEVATED RISK',
          color: 'bg-red-500/20 text-red-300 border-red-500/40 shadow-red-500/10',
          indicator: 'bg-red-400'
        };
    }
  };

  const badge = getRiskBadge();

  return (
    <div className="glass-card rounded-2xl p-5 border border-clinical-700/60 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-clinical-700/40 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Intelligent Perfusion Risk Panel</h3>
            <p className="text-[11px] text-slate-400">Decision-Support Bioimpedance Spectroscopy</p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-slate-400 bg-clinical-800 px-2.5 py-1 rounded-lg border border-clinical-700">
          Non-Diagnostic Platform
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Main Risk Badge & Score */}
        <div className="md:col-span-5 bg-clinical-950/60 border border-clinical-800 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2">
          <div className={`px-4 py-1.5 rounded-full border text-xs font-extrabold tracking-wider font-mono shadow-md flex items-center gap-2 ${badge.color}`}>
            <span className={`w-2 h-2 rounded-full ${badge.indicator} animate-pulse`}></span>
            {badge.label}
          </div>

          <div className="pt-1">
            <span className="text-3xl font-extrabold font-mono text-slate-100">
              {risk.riskScore}
              <span className="text-sm text-slate-500 font-normal"> / 100</span>
            </span>
            <span className="text-[11px] text-slate-400 block font-mono mt-0.5">
              Risk Index Score
            </span>
          </div>

          <div className="w-full bg-clinical-800 h-2 rounded-full overflow-hidden mt-2 border border-clinical-700/50">
            <div
              className={`h-full transition-all duration-700 ${
                risk.overallRisk === 'LOW'
                  ? 'bg-emerald-400'
                  : risk.overallRisk === 'MODERATE'
                  ? 'bg-amber-400'
                  : 'bg-alertRed-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(8, risk.riskScore))}%` }}
            ></div>
          </div>
        </div>

        {/* Confidence, Trend, and Cole Parameters */}
        <div className="md:col-span-7 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-clinical-800/60 border border-clinical-700/50 rounded-xl p-3">
              <span className="text-[10px] uppercase text-slate-400 block">Assessment Confidence</span>
              <span className="text-base font-bold font-mono text-teal-300">{risk.confidence}%</span>
              <span className="text-[10px] text-slate-400 block">Signal Quality Score</span>
            </div>

            <div className="bg-clinical-800/60 border border-clinical-700/50 rounded-xl p-3">
              <span className="text-[10px] uppercase text-slate-400 block">Trajectory Trend</span>
              <span className="text-base font-bold font-mono text-slate-100 flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-teal-400" />
                {risk.trend}
              </span>
              <span className="text-[10px] text-slate-400 block">Bioimpedance Vector</span>
            </div>
          </div>

          {/* Cole Parameter Feature Breakdown */}
          <div className="bg-clinical-900/60 border border-clinical-800 rounded-xl p-3 text-[11px] space-y-1">
            <span className="text-slate-400 font-semibold block">Cole Parameter Feature Matrix:</span>
            <div className="grid grid-cols-3 gap-2 font-mono text-slate-300">
              <div>R₀: <span className="text-teal-300">{risk.coleParameters.r0} Ω</span></div>
              <div>R<sub>∞</sub>: <span className="text-teal-300">{risk.coleParameters.rInfinity} Ω</span></div>
              <div>f<sub>c</sub>: <span className="text-teal-300">{(risk.coleParameters.fc / 1000).toFixed(1)} kHz</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Decision-Support Recommendation Banner */}
      <div className="bg-clinical-800/80 border border-teal-500/30 rounded-xl p-3.5 flex items-start gap-3 text-xs">
        <Info className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-teal-300 block">Monitoring Guidance:</span>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            {risk.recommendation}
          </p>
        </div>
      </div>
    </div>
  );
};
