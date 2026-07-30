export interface ESP32MeasurementPayload {
  deviceId: string;
  patientId: string;
  timestamp: string;
  electrodePair: string; // e.g. "E1-E2", "E1-E3", etc.
  frequency: number;     // e.g. 5000, 10000, 50000, 100000 (Hz)
  real: number;          // Resistance R in Ohms
  imaginary: number;     // Reactance Xc in Ohms
  impedance: number;     // |Z| magnitude in Ohms
  phase: number;         // Phase angle theta in degrees
  battery: number;       // 0-100 %
  firmware: string;      // e.g. "1.0.0"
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
  baselineResistance: number; // 50kHz baseline real R
  baselineReactance: number;  // 50kHz baseline imaginary Xc
  baselinePhase: number;      // 50kHz baseline phase angle
  baselineImpedance: number;  // 50kHz baseline impedance magnitude
  activeModule: 'FLAP' | 'GRAFT' | 'BURN' | 'ULCER' | 'FOOT';
}

export interface RiskAssessment {
  patientId: string;
  timestamp: string;
  overallRisk: 'LOW' | 'MODERATE' | 'ELEVATED';
  riskScore: number; // 0 to 100
  confidence: number; // 0 to 100 %
  trend: 'STABLE' | 'DEVIATING' | 'RECOVERING';
  recommendation: string;
  baselineDeviationPercent: number;
  coleParameters: {
    r0: number;       // Low freq extracellular resistance
    rInfinity: number;// High freq total resistance
    fc: number;       // Characteristic frequency (Hz)
    alpha: number;    // Distribution parameter
  };
}

export interface DeviceInfo {
  deviceId: string;
  patientId: string | null;
  firmwareVersion: string;
  batteryLevel: number;
  rssi: number;           // dBm
  packetRate: number;     // Hz / samples per sec
  connectionLatency: number; // ms
  status: 'ONLINE' | 'STANDBY' | 'DISCONNECTED';
  lastSeen: string;
}

export interface DetailedMeasurement extends ESP32MeasurementPayload {
  id: string;
  processedAt: string;
}
