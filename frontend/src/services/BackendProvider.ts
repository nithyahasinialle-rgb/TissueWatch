import { io, Socket } from 'socket.io-client';
import axios from 'axios';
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

export class BackendProvider implements IDataProvider {
  public readonly name = 'ESP32 Hardware & REST/WebSocket Backend';
  public isConnected = false;

  private socket: Socket | null = null;
  private apiBaseUrl: string;
  private currentScenario: ScenarioType = 'HEALTHY';

  private telemetryListeners: Set<TelemetryCallback> = new Set();
  private batchListeners: Set<TelemetryBatchCallback> = new Set();
  private riskListeners: Set<RiskCallback> = new Set();
  private deviceListeners: Set<DeviceCallback> = new Set();

  constructor(baseUrl: string = '') {
    this.apiBaseUrl = baseUrl || (import.meta.env.VITE_API_URL as string) || '';
  }

  public async connect(): Promise<void> {
    const wsUrl = this.apiBaseUrl.replace('/api', '') || window.location.origin;
    this.socket = io(wsUrl, { transports: ['websocket', 'polling'] });

    this.socket.on('connect', () => {
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      this.isConnected = false;
    });

    this.socket.on('telemetry:live', (data: DetailedMeasurement) => {
      this.telemetryListeners.forEach((fn) => fn(data));
    });

    this.socket.on('telemetry:batch', (batch: DetailedMeasurement[]) => {
      this.batchListeners.forEach((fn) => fn(batch));
    });

    this.socket.on('risk:update', (risk: RiskAssessment) => {
      this.riskListeners.forEach((fn) => fn(risk));
    });

    this.socket.on('device:status', (device: DeviceInfo) => {
      this.deviceListeners.forEach((fn) => fn(device));
    });

    this.socket.on('simulator:scenarioChanged', (scenario: ScenarioType) => {
      this.currentScenario = scenario;
    });
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  public async getPatientSession(patientId: string): Promise<PatientSession> {
    try {
      const res = await axios.get(`${this.apiBaseUrl}/api/live?patientId=${patientId}`);
      if (res.data && res.data.session) return res.data.session;
    } catch (e) {
      console.warn('Backend API offline, returning fallback session profile');
    }
    return {
      patientId,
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
  }

  public async getLatestMeasurement(patientId: string): Promise<DetailedMeasurement | null> {
    try {
      const res = await axios.get(`${this.apiBaseUrl}/api/live?patientId=${patientId}`);
      return res.data?.latestMeasurement || null;
    } catch {
      return null;
    }
  }

  public async getHistory(patientId: string, limit: number = 100): Promise<DetailedMeasurement[]> {
    try {
      const res = await axios.get(`${this.apiBaseUrl}/api/history/${patientId}?limit=${limit}`);
      return res.data?.measurements || [];
    } catch {
      return [];
    }
  }

  public async getDeviceStatus(): Promise<DeviceInfo> {
    try {
      const res = await axios.get(`${this.apiBaseUrl}/api/device`);
      if (res.data?.devices?.length > 0) return res.data.devices[0];
    } catch {}
    return {
      deviceId: 'PATCH001',
      patientId: 'PAT-8842',
      firmwareVersion: '1.0.4-PROD',
      batteryLevel: 94,
      rssi: -62,
      packetRate: 2.5,
      connectionLatency: 18,
      status: 'ONLINE',
      lastSeen: new Date().toISOString()
    };
  }

  public async getLatestRisk(patientId: string): Promise<RiskAssessment | null> {
    try {
      const res = await axios.get(`${this.apiBaseUrl}/api/live?patientId=${patientId}`);
      return res.data?.risk || null;
    } catch {
      return null;
    }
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
    if (this.socket) {
      this.socket.emit('simulator:setScenario', scenario);
    }
  }

  public getScenario(): ScenarioType {
    return this.currentScenario;
  }
}
