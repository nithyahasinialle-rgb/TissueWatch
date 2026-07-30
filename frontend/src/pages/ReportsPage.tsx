import React, { useRef } from 'react';
import { useDataProvider } from '../providers/DataProviderContext';
import { FileText, Download, Printer, Cpu } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export const ReportsPage: React.FC = () => {
  const { patientSession, deviceInfo, riskAssessment, history } = useDataProvider();
  const reportRef = useRef<HTMLDivElement | null>(null);

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`TissueWatch_Report_${patientSession?.patientId || 'PAT-8842'}.pdf`);
    } catch (e) {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-400" />
            Clinical Report Generator
          </h2>
          <p className="text-xs text-slate-400">
            Export Comprehensive Patient Telemetry, Baseline Deviations, and Hardware Audit Trail
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="bg-clinical-800 hover:bg-clinical-700 text-slate-200 px-4 py-2 rounded-xl font-semibold text-xs border border-clinical-700 transition-all flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>

          <button
            onClick={handleExportPDF}
            className="bg-teal-500 hover:bg-teal-400 text-clinical-900 px-4 py-2 rounded-xl font-bold text-xs shadow-md shadow-teal-500/20 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Download Clinical PDF
          </button>
        </div>
      </div>

      <div
        ref={reportRef}
        className="bg-clinical-900 border border-clinical-700/80 rounded-2xl p-8 space-y-6 text-slate-100 shadow-2xl max-w-4xl mx-auto"
      >
        <div className="flex items-center justify-between border-b border-clinical-700/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="bg-teal-500 p-2.5 rounded-xl text-clinical-900 font-bold">
              TW
            </div>
            <div>
              <h1 className="text-xl font-bold font-sans text-white">TissueWatch Biomedical Report</h1>
              <p className="text-xs text-slate-400">Continuous Tissue Health Monitoring Decision Support</p>
            </div>
          </div>

          <div className="text-right text-xs">
            <span className="font-mono text-teal-300 font-semibold block">CONFIDENTIAL CLINICAL RECORD</span>
            <span className="text-[11px] text-slate-400 font-mono">Date: {new Date().toLocaleDateString()}</span>
          </div>
        </div>

        <div className="bg-clinical-950/60 p-4 rounded-xl border border-clinical-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Patient Name</span>
            <span className="font-bold text-slate-100">{patientSession?.patientName || 'Priya Sharma'}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Patient ID</span>
            <span className="font-mono text-teal-300 font-bold">{patientSession?.patientId || 'PAT-8842'}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Procedure</span>
            <span className="font-semibold text-slate-200">{patientSession?.procedure || 'DIEP Reconstruction'}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Attending Surgeon</span>
            <span className="font-semibold text-slate-200">{patientSession?.surgeon || 'Dr. Rajesh Sharma, MD'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-clinical-800/60 border border-clinical-700/60 p-4 rounded-xl space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Risk Engine Assessment
            </span>
            <div className="flex items-center justify-between">
              <span className="text-base font-bold font-mono text-emerald-400">
                {riskAssessment?.overallRisk || 'LOW'} RISK ({riskAssessment?.riskScore || 12}/100)
              </span>
              <span className="text-xs font-mono text-teal-300">Confidence: {riskAssessment?.confidence || 96}%</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed pt-1 border-t border-clinical-700/40">
              {riskAssessment?.recommendation || 'Continuous Tissue Monitoring - Perfusion Within Normal Post-Op Baseline'}
            </p>
          </div>

          <div className="bg-clinical-800/60 border border-clinical-700/60 p-4 rounded-xl space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Post-Op Baseline & Current Shift
            </span>
            <div className="grid grid-cols-2 gap-2 font-mono">
              <div>Baseline R: <span className="text-slate-100 font-bold">{patientSession?.baselineResistance || 720} Ω</span></div>
              <div>Latest R: <span className="text-teal-300 font-bold">{history[history.length - 1]?.real || 720} Ω</span></div>
              <div>Baseline θ: <span className="text-slate-100 font-bold">{patientSession?.baselinePhase || 18.2}°</span></div>
              <div>Latest θ: <span className="text-teal-300 font-bold">{history[history.length - 1]?.phase || 18.2}°</span></div>
            </div>
          </div>
        </div>

        <div className="bg-clinical-950/60 p-4 rounded-xl border border-clinical-800 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-teal-400" />
            <span>Device ID: {deviceInfo?.deviceId || 'PATCH001'}</span>
          </div>
          <div>Firmware: v{deviceInfo?.firmwareVersion || '1.0.4-PROD'}</div>
          <div>Battery: {deviceInfo?.batteryLevel || 94}%</div>
          <div>Packet Rate: {deviceInfo?.packetRate || 2.5} Hz</div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
            Recent Telemetry Log Excerpt (50kHz Multi-Electrode Array)
          </h3>
          <div className="border border-clinical-700/60 rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left font-mono">
              <thead className="bg-clinical-800 text-slate-300 text-[10px] uppercase">
                <tr>
                  <th className="p-2.5">Timestamp</th>
                  <th className="p-2.5">Electrode</th>
                  <th className="p-2.5">Freq (Hz)</th>
                  <th className="p-2.5">R (Ω)</th>
                  <th className="p-2.5">Xc (Ω)</th>
                  <th className="p-2.5">Phase (°)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinical-800 text-slate-300 text-[11px]">
                {history.slice(-8).map((m, idx) => (
                  <tr key={idx} className="hover:bg-clinical-800/40">
                    <td className="p-2.5 text-slate-400">{new Date(m.timestamp).toLocaleTimeString()}</td>
                    <td className="p-2.5 font-bold text-teal-300">{m.electrodePair}</td>
                    <td className="p-2.5">{m.frequency}</td>
                    <td className="p-2.5">{m.real}</td>
                    <td className="p-2.5">{m.imaginary}</td>
                    <td className="p-2.5">{m.phase}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="pt-4 border-t border-clinical-700/60 flex items-center justify-between text-[10px] text-slate-500">
          <span>TissueWatch Decision Support Platform</span>
          <span>Non-diagnostic monitoring system for microvascular surgery.</span>
        </div>
      </div>
    </div>
  );
};
