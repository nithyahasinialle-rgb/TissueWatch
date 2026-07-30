import { 
  IDataProvider, 
  TelemetryCallback, 
  TelemetryBatchCallback, 
  RiskCallback, 
  DeviceCallback 
} from './IDataProvider';
import { 
  DetailedMeasurement, 
  DeviceInfo, 
  PatientSession, 
  RiskAssessment, 
  ScenarioType 
} from '../types/telemetry';

export class SimulatedProvider implements IDataProvider {
  public readonly name = 'Client High-Fidelity Bioimpedance Simulator';
  public isConnected = true;

  private currentScenario: ScenarioType = 'HEALTHY';
  private tick = 0;
  private intervalId: any = null;

  private telemetryListeners: Set<TelemetryCallback> = new Set();
  private batchListeners: Set<TelemetryBatchCallback> = new Set();
  private riskListeners: Set<RiskCallback> = new Set();
  private deviceListeners: Set<DeviceCallback> = new Set();

  private history: DetailedMeasurement[] = [];

  private activeSession: PatientSession = {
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

  public async connect(): Promise<void> {
    this.isConnected = true;
    if (!this.intervalId) {
      this.startSimulationLoop();
    }
  }

  public disconnect(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isConnected = false;
  }

  private startSimulationLoop(): void {
    const electrodePairs = [
      'E1-E2', 'E2-E3', 'E3-E4', 'E4-E5',
      'E5-E6', 'E6-E7', 'E7-E8', 'E8-E1',
      'E1-E5', 'E2-E6', 'E3-E7', 'E4-E8'
    ];
    const frequencies = [5000, 10000, 50000, 100000];

    this.intervalId = setInterval(() => {
      this.tick++;
      const now = new Date().toISOString();
      const batch: DetailedMeasurement[] = [];

      let baseR = 720.0;
      let baseXc = 165.0;

      switch (this.currentScenario) {
        case 'HEALTHY':
          baseR += Math.sin(this.tick * 0.1) * 3 + (Math.random() - 0.5) * 2;
          baseXc += Math.cos(this.tick * 0.1) * 1.5 + (Math.random() - 0.5) * 1;
          break;
        case 'EARLY_ISCHEMIA':
          const ischDrift = Math.min(this.tick * 2.5, 90);
          baseR = 720.0 + ischDrift + (Math.random() - 0.5) * 3;
          baseXc = 165.0 - ischDrift * 0.4 + (Math.random() - 0.5) * 1.5;
          break;
        case 'VENOUS_CONGESTION':
          const congDrift = Math.min(this.tick * 3.5, 140);
          baseR = 720.0 - congDrift + (Math.random() - 0.5) * 4;
          baseXc = 165.0 - congDrift * 0.5 + (Math.random() - 0.5) * 2;
          break;
        case 'HEMATOMA':
          const hemDrift = Math.min(this.tick * 4.0, 160);
          baseR = 720.0 - hemDrift + (Math.random() - 0.5) * 5;
          baseXc = 165.0 - hemDrift * 0.6 + (Math.random() - 0.5) * 2;
          break;
        case 'RECOVERY':
          const recFactor = Math.max(0, 1 - this.tick * 0.05);
          baseR = 720.0 + recFactor * 50 + (Math.random() - 0.5) * 2.5;
          baseXc = 165.0 - recFactor * 20 + (Math.random() - 0.5) * 1.5;
          break;
      }

      for (let i = 0; i < electrodePairs.length; i++) {
        const pair = electrodePairs[i];
        const pairOffset = (i % 4) * 8 - 12;

        for (const freq of frequencies) {
          const freqRatio = freq / 50000;
          const R = (baseR + pairOffset) * Math.pow(freqRatio, -0.15);
          const Xc = baseXc * Math.sin(Math.atan(freqRatio));
          const Z = Math.sqrt(R * R + Xc * Xc);
          const phase = (Math.atan2(Xc, R) * 180) / Math.PI;

          const meas: DetailedMeasurement = {
            id: `meas-${Date.now()}-${pair}-${freq}`,
            deviceId: 'PATCH001',
            patientId: this.activeSession.patientId,
            timestamp: now,
            electrodePair: pair,
            frequency: freq,
            real: parseFloat(R.toFixed(2)),
            imaginary: parseFloat(Xc.toFixed(2)),
            impedance: parseFloat(Z.toFixed(2)),
            phase: parseFloat(phase.toFixed(2)),
            battery: Math.max(88, 98 - Math.floor(this.tick / 100)),
            firmware: '1.0.4-SIM',
            processedAt: now
          };
          batch.push(meas);
        }
      }

      this.history.push(...batch);
      if (this.history.length > 2000) {
        this.history = this.history.slice(-2000);
      }

      const primaryMeas = batch.find((m) => m.frequency === 50000 && m.electrodePair === 'E1-E2') || batch[0];

      const rDiff = ((primaryMeas.real - this.activeSession.baselineResistance) / this.activeSession.baselineResistance) * 100;
      const phaseDiff = ((primaryMeas.phase - this.activeSession.baselinePhase) / this.activeSession.baselinePhase) * 100;
      const devPercent = parseFloat(Math.abs(rDiff * 0.7 + phaseDiff * 0.3).toFixed(1));

      let overallRisk: 'LOW' | 'MODERATE' | 'ELEVATED' = 'LOW';
      let riskScore = 12;
      let trend: 'STABLE' | 'DEVIATING' | 'RECOVERING' = 'STABLE';
      let recommendation = 'Continuous Tissue Monitoring';

      if (devPercent < 8) {
        overallRisk = 'LOW';
        riskScore = Math.min(25, Math.max(5, Math.round(devPercent * 2.5)));
        trend = 'STABLE';
        recommendation = 'Continuous Tissue Monitoring - Perfusion Within Normal Post-Op Baseline';
      } else if (devPercent >= 8 && devPercent < 20) {
        overallRisk = 'MODERATE';
        riskScore = Math.round(30 + (devPercent - 8) * 3);
        trend = rDiff < 0 ? 'DEVIATING' : 'RECOVERING';
        recommendation = 'Increased Sampling Recommended - Mild Baseline Deviation Observed';
      } else {
        overallRisk = 'ELEVATED';
        riskScore = Math.min(95, Math.round(65 + (devPercent - 20) * 1.5));
        trend = 'DEVIATING';
        recommendation = 'Clinical Review Recommended - Significant Bioimpedance Phase Shift Detected';
      }

      const risk: RiskAssessment = {
        patientId: this.activeSession.patientId,
        timestamp: now,
        overallRisk,
        riskScore,
        confidence: 95,
        trend,
        recommendation,
        baselineDeviationPercent: devPercent,
        coleParameters: {
          r0: parseFloat((primaryMeas.real * 1.15).toFixed(1)),
          rInfinity: parseFloat((primaryMeas.real * 0.82).toFixed(1)),
          fc: 54200,
          alpha: 0.78
        }
      };

      const device: DeviceInfo = {
        deviceId: 'PATCH001',
        patientId: this.activeSession.patientId,
        firmwareVersion: '1.0.4-SIM',
        batteryLevel: primaryMeas.battery,
        rssi: -60,
        packetRate: 2.5,
        connectionLatency: 12,
        status: 'ONLINE',
        lastSeen: now
      };

      this.batchListeners.forEach((fn) => fn(batch));
      this.telemetryListeners.forEach((fn) => fn(primaryMeas));
      this.riskListeners.forEach((fn) => fn(risk));
      this.deviceListeners.forEach((fn) => fn(device));
    }, 2000);
  }

  public async getPatientSession(patientId: string): Promise<PatientSession> {
    return this.activeSession;
  }

  public async getLatestMeasurement(patientId: string): Promise<DetailedMeasurement | null> {
    return this.history.length > 0 ? this.history[this.history.length - 1] : null;
  }

  public async getHistory(patientId: string, limit: number = 100): Promise<DetailedMeasurement[]> {
    return this.history.slice(-limit);
  }

  public async getDeviceStatus(): Promise<DeviceInfo> {
    return {
      deviceId: 'PATCH001',
      patientId: this.activeSession.patientId,
      firmwareVersion: '1.0.4-SIM',
      batteryLevel: 96,
      rssi: -58,
      packetRate: 2.5,
      connectionLatency: 14,
      status: 'ONLINE',
      lastSeen: new Date().toISOString()
    };
  }

  public async getLatestRisk(patientId: string): Promise<RiskAssessment | null> {
    return {
      patientId,
      timestamp: new Date().toISOString(),
      overallRisk: 'LOW',
      riskScore: 12,
      confidence: 96,
      trend: 'STABLE',
      recommendation: 'Continuous Tissue Monitoring',
      baselineDeviationPercent: 2.1,
      coleParameters: { r0: 820, rInfinity: 590, fc: 54000, alpha: 0.78 }
    };
  }

  public onTelemetry(callback: TelemetryCallback): () => void {
    this.telemetryListeners.add(callback);
    return () => this.telemetryListeners.delete(callback);
  }

  public onTelemetryBatch(callback: TelemetryBatchCallback): () => void {
    this.batchListeners.add(callback);
    return () => this.batchListeners.delete(callback);
  }

  public onRiskUpdate(callback: RiskCallback): () => void {
    this.riskListeners.add(callback);
    return () => this.riskListeners.delete(callback);
  }

  public onDeviceUpdate(callback: DeviceCallback): () => void {
    this.deviceListeners.add(callback);
    return () => this.deviceListeners.delete(callback);
  }

  public setScenario(scenario: ScenarioType): void {
    this.currentScenario = scenario;
    this.tick = 0;
  }

  public getScenario(): ScenarioType {
    return this.currentScenario;
  }
}
