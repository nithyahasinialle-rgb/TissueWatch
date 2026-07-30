export interface ESP32MeasurementPayload {
  deviceId: string;
  patientId: string;
  timestamp: string;
  electrodePair: string;
  frequency: number;
  real: number;
  imaginary: number;
  impedance: number;
  phase: number;
  battery: number;
  firmware: string;
}

export type ScenarioType = 
  | 'HEALTHY' 
  | 'EARLY_ISCHEMIA' 
  | 'VENOUS_CONGESTION' 
  | 'HEMATOMA' 
  | 'RECOVERY';

export interface PatientSession {
  patientId: string;
  patientName: string;
  procedure: string;
  flapType: string;
  surgeon: string;
  startTime: string;
  baselineResistance: number;
  baselineReactance: number;
  baselinePhase: number;
  baselineImpedance: number;
  activeModule: 'FLAP' | 'GRAFT' | 'BURN' | 'ULCER' | 'FOOT';
}

export interface RiskAssessment {
  patientId: string;
  timestamp: string;
  overallRisk: 'LOW' | 'MODERATE' | 'ELEVATED';
  riskScore: number;
  confidence: number;
  trend: 'STABLE' | 'DEVIATING' | 'RECOVERING';
  recommendation: string;
  baselineDeviationPercent: number;
  coleParameters: {
    r0: number;
    rInfinity: number;
    fc: number;
    alpha: number;
  };
}

export interface DeviceInfo {
  deviceId: string;
  patientId: string | null;
  firmwareVersion: string;
  batteryLevel: number;
  rssi: number;
  packetRate: number;
  connectionLatency: number;
  status: 'ONLINE' | 'STANDBY' | 'DISCONNECTED';
  lastSeen: string;
}

export interface DetailedMeasurement extends ESP32MeasurementPayload {
  id: string;
  processedAt: string;
}

export type DataSourceType = 'backend' | 'simulation';
