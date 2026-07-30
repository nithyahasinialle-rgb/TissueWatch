import { Router, Request, Response } from 'express';
import { InFileDatabase } from '../models/Database.js';
import { DetailedMeasurement, DeviceInfo, ESP32MeasurementPayload, PatientSession } from '../types/index.js';
import { RiskEngineService } from '../services/RiskEngineService.js';
import { RealtimeSocketServer } from '../websocket/SocketServer.js';

export function createApiRouter(socketServer?: RealtimeSocketServer): Router {
  const router = Router();
  const db = InFileDatabase.getInstance();

  // POST /api/device/register
  router.post('/device/register', (req: Request, res: Response) => {
    const { deviceId, patientId, firmwareVersion } = req.body;
    if (!deviceId) {
      return res.status(400).json({ error: 'deviceId is required' });
    }

    const device: DeviceInfo = {
      deviceId,
      patientId: patientId || null,
      firmwareVersion: firmwareVersion || '1.0.0',
      batteryLevel: 100,
      rssi: -58,
      packetRate: 2.0,
      connectionLatency: 15,
      status: 'ONLINE',
      lastSeen: new Date().toISOString()
    };

    db.saveDevice(device);
    return res.status(200).json({ success: true, device });
  });

  // POST /api/device/heartbeat
  router.post('/device/heartbeat', (req: Request, res: Response) => {
    const { deviceId, battery, rssi } = req.body;
    const device = db.getDevice(deviceId || 'PATCH001');
    if (device) {
      if (battery !== undefined) device.batteryLevel = battery;
      if (rssi !== undefined) device.rssi = rssi;
      device.status = 'ONLINE';
      device.lastSeen = new Date().toISOString();
      db.saveDevice(device);
      return res.status(200).json({ success: true, device });
    }
    return res.status(404).json({ error: 'Device not registered' });
  });

  // POST /api/measurement - ESP32 Hardware Endpoint
  router.post('/measurement', (req: Request, res: Response) => {
    const payload: ESP32MeasurementPayload = req.body;

    if (!payload.deviceId || !payload.patientId || payload.real === undefined) {
      return res.status(400).json({ error: 'Invalid ESP32 measurement payload format' });
    }

    const detailed: DetailedMeasurement = {
      ...payload,
      id: `meas-hw-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: payload.timestamp || new Date().toISOString(),
      processedAt: new Date().toISOString()
    };

    // Store in database permanently
    db.addMeasurement(detailed);

    // Run risk engine calculation
    const session = db.getSession(payload.patientId) || {
      patientId: payload.patientId,
      patientName: 'Clinical Patient',
      procedure: 'Post-Operative Flap Monitoring',
      flapType: 'Microvascular Flap',
      surgeon: 'Attending Surgeon',
      startTime: new Date().toISOString(),
      baselineResistance: 720.0,
      baselineReactance: 165.0,
      baselinePhase: 18.2,
      baselineImpedance: 738.7,
      activeModule: 'FLAP'
    };

    const risk = RiskEngineService.evaluateRisk(detailed, session);
    db.addRiskAssessment(risk);

    // Broadcast live over WebSocket
    if (socketServer) {
      socketServer.broadcastMeasurement(detailed);
    }

    return res.status(201).json({
      success: true,
      measurementId: detailed.id,
      riskAssessment: risk
    });
  });

  // GET /api/live
  router.get('/live', (req: Request, res: Response) => {
    const patientId = (req.query.patientId as string) || 'PAT-8842';
    const latestMeas = db.getLatestMeasurement(patientId);
    const session = db.getSession(patientId);
    const risk = db.getLatestRisk(patientId);
    const device = db.getDevice('PATCH001');

    return res.status(200).json({
      session,
      device,
      latestMeasurement: latestMeas,
      risk
    });
  });

  // GET /api/history/:patientId
  router.get('/history/:patientId', (req: Request, res: Response) => {
    const patientId = req.params.patientId;
    const limit = parseInt(req.query.limit as string) || 100;
    const history = db.getMeasurements(patientId, limit);
    return res.status(200).json({ patientId, count: history.length, measurements: history });
  });

  // GET /api/device
  router.get('/device', (req: Request, res: Response) => {
    const devices = db.getAllDevices();
    return res.status(200).json({ devices });
  });

  // POST /api/session/start
  router.post('/session/start', (req: Request, res: Response) => {
    const session: PatientSession = req.body;
    if (!session.patientId) {
      return res.status(400).json({ error: 'patientId is required' });
    }
    db.saveSession(session);
    return res.status(200).json({ success: true, session });
  });

  // POST /api/session/end
  router.post('/session/end', (req: Request, res: Response) => {
    const { patientId } = req.body;
    return res.status(200).json({ success: true, message: `Session ended for patient ${patientId}` });
  });

  return router;
}
