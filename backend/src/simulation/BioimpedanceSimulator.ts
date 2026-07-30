import { DetailedMeasurement, ESP32MeasurementPayload, ScenarioType } from '../types/index.js';

export class BioimpedanceSimulator {
  private currentScenario: ScenarioType = 'HEALTHY';
  private tickCount: number = 0;
  private frequencies: number[] = [5000, 10000, 50000, 100000];
  private electrodePairs: string[] = [
    'E1-E2', 'E2-E3', 'E3-E4', 'E4-E5',
    'E5-E6', 'E6-E7', 'E7-E8', 'E8-E1',
    'E1-E5', 'E2-E6', 'E3-E7', 'E4-E8'
  ];

  public setScenario(scenario: ScenarioType): void {
    this.currentScenario = scenario;
    this.tickCount = 0;
  }

  public getScenario(): ScenarioType {
    return this.currentScenario;
  }

  public generateMeasurementBatch(patientId: string, deviceId: string = 'PATCH001'): DetailedMeasurement[] {
    this.tickCount++;
    const now = new Date().toISOString();
    const batch: DetailedMeasurement[] = [];

    // Base bioimpedance parameters (at 50kHz)
    let baseR = 720.0;
    let baseXc = 165.0;

    switch (this.currentScenario) {
      case 'HEALTHY':
        baseR += Math.sin(this.tickCount * 0.1) * 3 + (Math.random() - 0.5) * 2;
        baseXc += Math.cos(this.tickCount * 0.1) * 1.5 + (Math.random() - 0.5) * 1;
        break;

      case 'EARLY_ISCHEMIA':
        // Cellular swelling and loss of intracellular conduction -> R increases gradually, phase decreases
        const ischDrift = Math.min(this.tickCount * 2.5, 90);
        baseR = 720.0 + ischDrift + (Math.random() - 0.5) * 3;
        baseXc = 165.0 - ischDrift * 0.4 + (Math.random() - 0.5) * 1.5;
        break;

      case 'VENOUS_CONGESTION':
        // Fluid engorgement -> Extracellular volume expansion -> R drops sharply
        const congDrift = Math.min(this.tickCount * 3.5, 140);
        baseR = 720.0 - congDrift + (Math.random() - 0.5) * 4;
        baseXc = 165.0 - congDrift * 0.5 + (Math.random() - 0.5) * 2;
        break;

      case 'HEMATOMA':
        // Blood pooling under patch -> Localized low resistance drop
        const hemDrift = Math.min(this.tickCount * 4.0, 160);
        baseR = 720.0 - hemDrift + (Math.random() - 0.5) * 5;
        baseXc = 165.0 - hemDrift * 0.6 + (Math.random() - 0.5) * 2;
        break;

      case 'RECOVERY':
        // Reperfusion / stabilization moving back to 720/165 baseline
        const recFactor = Math.max(0, 1 - this.tickCount * 0.05);
        baseR = 720.0 + recFactor * 50 + (Math.random() - 0.5) * 2.5;
        baseXc = 165.0 - recFactor * 20 + (Math.random() - 0.5) * 1.5;
        break;
    }

    // Generate telemetry across electrode matrix & multi-frequencies
    for (let i = 0; i < this.electrodePairs.length; i++) {
      const pair = this.electrodePairs[i];
      // Add spatial variance per pair
      const pairOffset = (i % 4) * 8 - 12;

      for (const freq of this.frequencies) {
        // Multi-frequency dispersion factor (Cole model: low freq R higher, high freq R lower)
        const freqRatio = freq / 50000;
        const R = (baseR + pairOffset) * Math.pow(freqRatio, -0.15);
        const Xc = baseXc * Math.sin(Math.atan(freqRatio));
        const Z = Math.sqrt(R * R + Xc * Xc);
        const phase = (Math.atan2(Xc, R) * 180) / Math.PI;

        const payload: DetailedMeasurement = {
          id: `meas-${Date.now()}-${pair}-${freq}`,
          deviceId,
          patientId,
          timestamp: now,
          electrodePair: pair,
          frequency: freq,
          real: parseFloat(R.toFixed(2)),
          imaginary: parseFloat(Xc.toFixed(2)),
          impedance: parseFloat(Z.toFixed(2)),
          phase: parseFloat(phase.toFixed(2)),
          battery: Math.max(85, 98 - Math.floor(this.tickCount / 100)),
          firmware: '1.0.4-SIM',
          processedAt: now
        };

        batch.push(payload);
      }
    }

    return batch;
  }
}
