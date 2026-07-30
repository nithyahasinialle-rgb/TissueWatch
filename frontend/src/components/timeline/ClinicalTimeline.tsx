import React from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle2, Activity, TrendingUp, Sparkles } from 'lucide-react';
import { RiskAssessment } from '../../types/telemetry';

interface ClinicalTimelineProps {
  riskAssessment: RiskAssessment | null;
}

export const ClinicalTimeline: React.FC<ClinicalTimelineProps> = ({ riskAssessment }) => {
  const steps = [
    {
      id: 'baseline',
      title: 'Post-Op Baseline',
      subtitle: 'T + 00:00 (Post-Op)',
      status: 'COMPLETED',
      desc: 'Immediate post-operative reference baseline recorded (R = 720.0 Ω, θ = 18.2°)',
      icon: CheckCircle2,
      color: 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
    },
    {
      id: 'recovery',
      title: 'Early Reperfusion',
      subtitle: 'T + 02:30',
      status: 'STABLE',
      desc: 'Normal post-surgical tissue settling with minor extracellular fluid shift',
      icon: Activity,
      color: 'border-teal-500 text-teal-300 bg-teal-500/10'
    },
    {
      id: 'current',
      title: 'Current Telemetry',
      subtitle: 'Live Feed',
      status: 'ACTIVE',
      desc: `Continuous 8-node bioimpedance monitoring. Deviation: ${riskAssessment?.baselineDeviationPercent || 2.1}%`,
      icon: Clock,
      color: 'border-teal-400 text-teal-300 bg-teal-500/20 shadow-[0_0_12px_rgba(45,212,191,0.3)]'
    },
    {
      id: 'projected',
      title: 'Projected 6h Trajectory',
      subtitle: 'T + 12:00',
      status: 'PROJECTED',
      desc: 'Predictive bioimpedance vector trajectory suggests continued stable perfusion',
      icon: Sparkles,
      color: 'border-clinical-600 text-slate-400 bg-clinical-800/40'
    }
  ];

  return (
    <div className="glass-card rounded-2xl p-5 border border-clinical-700/60 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-clinical-700/40 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Continuous Monitoring Timeline</h3>
            <p className="text-[11px] text-slate-400">Baseline → Recovery → Current Telemetry → Projected Vector</p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-teal-300 bg-teal-500/10 border border-teal-500/30 px-2.5 py-1 rounded-lg">
          Live Vector Processing
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative pt-2">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.12 }}
              className={`p-4 rounded-xl border relative flex flex-col justify-between space-y-3 ${step.color}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {step.subtitle}
                </span>
                <div className="p-1.5 rounded-lg bg-clinical-900/60 border border-current">
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-100">{step.title}</h4>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{step.desc}</p>
              </div>

              <div className="pt-2 border-t border-current/20 flex items-center justify-between text-[10px] font-mono">
                <span className="opacity-80">Stage {idx + 1} of 4</span>
                <span className="font-semibold">{step.status}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
