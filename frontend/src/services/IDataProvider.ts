import { 
  DetailedMeasurement, 
  DeviceInfo, 
  PatientSession, 
  RiskAssessment, 
  ScenarioType 
} from '../types/telemetry';

export type TelemetryCallback = (measurement: DetailedMeasurement) => void;
export type TelemetryBatchCallback = (batch: DetailedMeasurement[]) => void;
export type RiskCallback = (risk: RiskAssessment) => void;
export type DeviceCallback = (device: DeviceInfo) => void;

/**
 * Clean Architecture Data Provider Interface
 * 
 * Abstraction layer separating UI components from the telemetry source.
 * Supports switching seamlessly between local Simulator and ESP32 hardware API server.
 */
export interface IDataProvider {
  readonly name: string;
  readonly isConnected: boolean;

  // Lifecycle
  connect(): Promise<void>;
  disconnect(): void;

  // Data Queries
  getPatientSession(patientId: string): Promise<PatientSession>;
  getLatestMeasurement(patientId: string): Promise<DetailedMeasurement | null>;
  getHistory(patientId: string, limit?: number): Promise<DetailedMeasurement[]>;
  getDeviceStatus(): Promise<DeviceInfo>;
  getLatestRisk(patientId: string): Promise<RiskAssessment | null>;

  // Realtime Event Subscriptions
  onTelemetry(callback: TelemetryCallback): () => void;
  onTelemetryBatch(callback: TelemetryBatchCallback): () => void;
  onRiskUpdate(callback: RiskCallback): () => void;
  onDeviceUpdate(callback: DeviceCallback): () => void;

  // Simulator Scenario Control (No-op in pure ESP32 hardware mode)
  setScenario?(scenario: ScenarioType): void;
  getScenario?(): ScenarioType;
}
