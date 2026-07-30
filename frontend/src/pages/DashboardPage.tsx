import React from 'react';
import { useDataProvider } from '../providers/DataProviderContext';
import { useAuth } from '../providers/AuthContext';
import { ElectrodePatchHeatmap } from '../components/heatmap/ElectrodePatchHeatmap';
import { MultiFreqBioimpedanceChart } from '../components/charts/MultiFreqBioimpedanceChart';
import { BaselineAnalysisPanel } from '../components/baseline/BaselineAnalysisPanel';
import { RiskAssessmentPanel } from '../components/risk/RiskAssessmentPanel';
import { ClinicalTimeline } from '../components/timeline/ClinicalTimeline';
import { SimulatorBar } from '../components/common/SimulatorBar';
import { 
  Activity, 
  Battery, 
  Cpu, 
  Wifi, 
  Clock, 
  ShieldCheck, 
  Zap, 
  Building2, 
  User, 
  CheckCircle2, 
  TrendingUp, 
  HeartPulse, 
  PhoneCall, 
  Calendar 
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { role, user } = useAuth();
  const { 
    patientSession, 
    deviceInfo, 
    latestMeasurement, 
    measurementBatch, 
    riskAssessment, 
    history 
  } = useDataProvider();

  // ----------------------------------------------------
  // PATIENT PORTAL VIEW (For Priya Sharma)
  // ----------------------------------------------------
  if (role === 'PATIENT') {
    return (
      <div className="space-y-6 max-w-5xl mx-auto py-2">
        {/* Welcome Card */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-clinical-700/80 space-y-4 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-clinical-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg">
                PS
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold text-teal-400 font-mono tracking-wider">
                  Patient Recovery Portal
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white">Welcome back, {user?.name || 'Priya Sharma'}</h2>
                <p className="text-xs text-slate-300">
                  Continuous Post-Operative Bioimpedance Perfusion Tracking
                </p>
              </div>
            </div>

            <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 px-4 py-2 rounded-2xl text-xs font-bold font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Recovery Perfusion Stable
            </div>
          </div>
        </div>

        {/* Patient Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="glass-card rounded-2xl p-5 border border-clinical-700/60 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4 text-teal-400" /> My Post-Op Baseline
            </span>
            <div className="text-2xl font-extrabold font-mono text-white">
              720.0 <span className="text-xs font-normal text-slate-400">Ω (Optimal)</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Recorded post-surgery. Your continuous tissue signals are matching your baseline fingerprint.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-clinical-700/60 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-sky-400" /> Patch Device Status
            </span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-extrabold font-mono text-white">PATCH001</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2 py-0.5 rounded font-mono font-bold">
                94% Battery
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              Wearable bioimpedance patch is active and transmitting securely to your clinical team.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-clinical-700/60 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4 text-amber-400" /> Attending Surgeon
            </span>
            <div className="text-base font-bold text-white">Dr. Rajesh Sharma, MD</div>
            <p className="text-[11px] text-slate-300">
              Department of Microvascular Surgery, Apollo Medical Center, Mumbai.
            </p>
          </div>
        </div>

        {/* Timeline */}
        <ClinicalTimeline riskAssessment={riskAssessment} />
      </div>
    );
  }

  // ----------------------------------------------------
  // HOSPITAL MANAGEMENT VIEW (For Rajesh K. Menon)
  // ----------------------------------------------------
  if (role === 'MANAGEMENT') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Building2 className="w-6 h-6 text-teal-400" />
              Hospital Management & IoT Hardware Operations
            </h2>
            <p className="text-xs text-slate-300">
              Executive Telemetry Overview, Active Device Fleet & Department Performance Metrics
            </p>
          </div>

          <div className="bg-clinical-800 border border-clinical-700 px-4 py-2 rounded-2xl text-xs font-mono text-teal-300 font-bold">
            Apollo Medical Center — Node #108
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-4 border border-clinical-700/60 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Active Patches</span>
            <div className="text-2xl font-extrabold font-mono text-white">12 Patches</div>
            <span className="text-[11px] text-teal-400">100% Signal Coverage</span>
          </div>

          <div className="glass-card rounded-2xl p-4 border border-clinical-700/60 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Active Monitoring Sessions</span>
            <div className="text-2xl font-extrabold font-mono text-white">8 Patients</div>
            <span className="text-[11px] text-slate-300">DIEP Flap & Microvascular Roster</span>
          </div>

          <div className="glass-card rounded-2xl p-4 border border-clinical-700/60 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Network Latency</span>
            <div className="text-2xl font-extrabold font-mono text-teal-300">18 ms</div>
            <span className="text-[11px] text-slate-300">Socket.IO Realtime Pipeline</span>
          </div>

          <div className="glass-card rounded-2xl p-4 border border-clinical-700/60 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Overall Fleet Risk</span>
            <div className="text-2xl font-extrabold font-mono text-emerald-400">92% Normal</div>
            <span className="text-[11px] text-slate-300">1 Review Recommended</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <MultiFreqBioimpedanceChart history={history} />
          </div>
          <div className="lg:col-span-5">
            <RiskAssessmentPanel riskAssessment={riskAssessment} />
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // DOCTOR / CLINICIAN VIEW (Default Doctor Suite)
  // ----------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Simulator Scenario Switcher */}
      <SimulatorBar />

      {/* Main KPI Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Patient & Procedure */}
        <div className="glass-card rounded-2xl p-4 border border-clinical-700/60 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Current Patient
            </span>
            <h3 className="font-bold text-sm text-white">{patientSession?.patientName || 'Priya Sharma'}</h3>
            <span className="text-[11px] font-mono text-teal-300 font-bold">{patientSession?.patientId || 'PAT-8842'}</span>
          </div>
        </div>

        {/* Latest Bioimpedance Measurement */}
        <div className="glass-card rounded-2xl p-4 border border-clinical-700/60 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Latest 50kHz Real (R)
            </span>
            <div className="flex items-baseline gap-1">
              <h3 className="font-bold text-lg font-mono text-white">
                {latestMeasurement?.real || 720.0} Ω
              </h3>
              <span className="text-[10px] font-mono text-slate-300 font-semibold">θ {latestMeasurement?.phase || 18.2}°</span>
            </div>
            <span className="text-[10px] text-slate-400">Live Acquisition</span>
          </div>
        </div>

        {/* Overall Risk & Trajectory */}
        <div className="glass-card rounded-2xl p-4 border border-clinical-700/60 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Overall Perfusion Risk
            </span>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm font-mono text-emerald-400">
                {riskAssessment?.overallRisk || 'LOW'} RISK
              </h3>
              <span className="text-[10px] font-mono text-slate-200 font-semibold">
                ({riskAssessment?.riskScore || 12}/100)
              </span>
            </div>
            <span className="text-[10px] text-slate-300 font-medium">{riskAssessment?.trend || 'STABLE'} Trajectory</span>
          </div>
        </div>

        {/* Wearable Device Link */}
        <div className="glass-card rounded-2xl p-4 border border-clinical-700/60 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Patch Hardware Status
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-white">
                {deviceInfo?.deviceId || 'PATCH001'}
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-1.5 py-0.5 rounded font-bold">
                {deviceInfo?.batteryLevel || 94}% BAT
              </span>
            </div>
            <span className="text-[10px] text-slate-300 font-mono font-medium">
              Rate: {deviceInfo?.packetRate || 2.5} Hz | {deviceInfo?.rssi || -62} dBm
            </span>
          </div>
        </div>
      </div>

      {/* Row 1: Heatmap & Intelligent Risk Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <ElectrodePatchHeatmap batch={measurementBatch} latestMeasurement={latestMeasurement} />
        </div>
        <div className="lg:col-span-6">
          <RiskAssessmentPanel riskAssessment={riskAssessment} />
        </div>
      </div>

      {/* Row 2: Live Animated Charts & Baseline Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <MultiFreqBioimpedanceChart history={history} />
        </div>
        <div className="lg:col-span-4">
          <BaselineAnalysisPanel
            session={patientSession}
            latestMeasurement={latestMeasurement}
            riskAssessment={riskAssessment}
          />
        </div>
      </div>

      {/* Row 3: Continuous Monitoring Timeline */}
      <ClinicalTimeline riskAssessment={riskAssessment} />
    </div>
  );
};
