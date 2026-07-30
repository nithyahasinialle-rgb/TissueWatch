import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { BioimpedanceSimulator } from '../simulation/BioimpedanceSimulator.js';
import { InFileDatabase } from '../models/Database.js';
import { RiskEngineService } from '../services/RiskEngineService.js';
import { ScenarioType } from '../types/index.js';

export class RealtimeSocketServer {
  private io: SocketIOServer;
  private simulator: BioimpedanceSimulator;
  private db: InFileDatabase;
  private simTimer: NodeJS.Timeout | null = null;

  constructor(httpServer: HTTPServer) {
    this.db = InFileDatabase.getInstance();
    this.simulator = new BioimpedanceSimulator();

    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });

    this.setupListeners();
    this.startSimulationLoop();
  }

  private setupListeners(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`[Socket.IO] Client connected: ${socket.id}`);

      // Send initial snapshot on connect
      const session = this.db.getSession('PAT-8842');
      if (session) {
        socket.emit('session:info', session);
        const latestRisk = this.db.getLatestRisk(session.patientId);
        if (latestRisk) {
          socket.emit('risk:update', latestRisk);
        }
        const recentHistory = this.db.getMeasurements(session.patientId, 48);
        socket.emit('history:initial', recentHistory);
      }

      // Allow client to change simulator scenario on the fly
      socket.on('simulator:setScenario', (scenario: ScenarioType) => {
        console.log(`[Simulator] Switching scenario to: ${scenario}`);
        this.simulator.setScenario(scenario);
        this.io.emit('simulator:scenarioChanged', scenario);
      });

      socket.on('disconnect', () => {
        console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
      });
    });
  }

  private startSimulationLoop(): void {
    // Generate simulated telemetry every 2 seconds if simulation is active
    this.simTimer = setInterval(() => {
      const activeSession = this.db.getSession('PAT-8842');
      if (!activeSession) return;

      const batch = this.simulator.generateMeasurementBatch(activeSession.patientId, 'PATCH001');

      // Store in permanent database
      for (const meas of batch) {
        this.db.addMeasurement(meas);
      }

      // Pick representative 50kHz E1-E2 measurement for primary risk evaluation
      const primaryMeas = batch.find((m) => m.frequency === 50000 && m.electrodePair === 'E1-E2') || batch[0];

      // Evaluate risk engine
      const riskAssessment = RiskEngineService.evaluateRisk(primaryMeas, activeSession);
      this.db.addRiskAssessment(riskAssessment);

      // Broadcast telemetry batch and risk update in real-time
      this.io.emit('telemetry:batch', batch);
      this.io.emit('telemetry:live', primaryMeas);
      this.io.emit('risk:update', riskAssessment);
      this.io.emit('device:status', this.db.getDevice('PATCH001'));
    }, 2000);
  }

  public broadcastMeasurement(measurementPayload: any): void {
    this.io.emit('telemetry:live', measurementPayload);
  }
}
