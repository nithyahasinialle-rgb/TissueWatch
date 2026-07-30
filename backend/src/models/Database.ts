import { DetailedMeasurement, DeviceInfo, PatientSession, RiskAssessment } from '../types/index.js';

export class InFileDatabase {
  private static instance: InFileDatabase;

  private measurements: DetailedMeasurement[] = [];
  private devices: Map<string, DeviceInfo> = new Map();
  private sessions: Map<string, PatientSession> = new Map();
  private riskHistory: Map<string, RiskAssessment[]> = new Map();

  private constructor() {
    this.seedDefaults();
  }

  public static getInstance(): InFileDatabase {
    if (!InFileDatabase.instance) {
      InFileDatabase.instance = new InFileDatabase();
    }
    return InFileDatabase.instance;
  }

  private seedDefaults() {
    // Default active patient session - Indian Patient
    const defaultSession: PatientSession = {
      patientId: 'PAT-8842',
      patientName: 'Priya Sharma',
      procedure: 'Free DIEP Flap Reconstruction',
      flapType: 'Deep Inferior Epigastric Perforator (DIEP)',
      surgeon: 'Dr. Rajesh Sharma, MD',
      startTime: new Date(Date.now() - 6 * 3600 * 1000).toISOString(), // 6 hours ago
      baselineResistance: 720.0,
      baselineReactance: 165.0,
      baselinePhase: 18.2,
      baselineImpedance: 738.7,
      activeModule: 'FLAP'
    };
    this.sessions.set(defaultSession.patientId, defaultSession);

    // Default registered device
    const defaultDevice: DeviceInfo = {
      deviceId: 'PATCH001',
      patientId: defaultSession.patientId,
      firmwareVersion: '1.0.4-PROD',
      batteryLevel: 94,
      rssi: -62,
      packetRate: 2.5,
      connectionLatency: 18,
      status: 'ONLINE',
      lastSeen: new Date().toISOString()
    };
    this.devices.set(defaultDevice.deviceId, defaultDevice);
  }

  public getSession(patientId: string): PatientSession | undefined {
    return this.sessions.get(patientId);
  }

  public getAllSessions(): PatientSession[] {
    return Array.from(this.sessions.values());
  }

  public saveSession(session: PatientSession): void {
    this.sessions.set(session.patientId, session);
  }

  public addMeasurement(measurement: DetailedMeasurement): void {
    this.measurements.push(measurement);
    if (this.measurements.length > 10000) {
      this.measurements.shift();
    }

    const dev = this.devices.get(measurement.deviceId);
    if (dev) {
      dev.lastSeen = measurement.timestamp;
      dev.batteryLevel = measurement.battery;
      dev.firmwareVersion = measurement.firmware;
      dev.status = 'ONLINE';
    }
  }

  public getMeasurements(patientId: string, limit: number = 100): DetailedMeasurement[] {
    return this.measurements
      .filter((m) => m.patientId === patientId)
      .slice(-limit);
  }

  public getLatestMeasurement(patientId: string): DetailedMeasurement | undefined {
    const list = this.getMeasurements(patientId, 1);
    return list[0];
  }

  public saveDevice(device: DeviceInfo): void {
    this.devices.set(device.deviceId, device);
  }

  public getDevice(deviceId: string): DeviceInfo | undefined {
    return this.devices.get(deviceId);
  }

  public getAllDevices(): DeviceInfo[] {
    return Array.from(this.devices.values());
  }

  public addRiskAssessment(assessment: RiskAssessment): void {
    const history = this.riskHistory.get(assessment.patientId) || [];
    history.push(assessment);
    if (history.length > 100) history.shift();
    this.riskHistory.set(assessment.patientId, history);
  }

  public getLatestRisk(patientId: string): RiskAssessment | undefined {
    const history = this.riskHistory.get(patientId);
    if (!history || history.length === 0) return undefined;
    return history[history.length - 1];
  }
}
