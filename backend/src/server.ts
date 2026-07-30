import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { createApiRouter } from './routes/api.js';
import { RealtimeSocketServer } from './websocket/SocketServer.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: '*' }));
app.use(express.json());

const httpServer = http.createServer(app);
const socketServer = new RealtimeSocketServer(httpServer);

// Attach API Routes
app.use('/api', createApiRouter(socketServer));

// Healthcheck
app.get('/', (req, res) => {
  res.json({
    name: 'TissueWatch Backend Telemetry & Risk Engine API',
    status: 'ONLINE',
    version: '1.0.0',
    hardwareSupport: 'ESP32 REST & Socket.IO Ready',
    timestamp: new Date().toISOString()
  });
});

httpServer.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🏥 TissueWatch Server listening on port http://localhost:${PORT}`);
  console.log(`📡 ESP32 REST Endpoint: POST http://localhost:${PORT}/api/measurement`);
  console.log(`⚡ WebSocket Stream: ws://localhost:${PORT}`);
  console.log(`=======================================================`);
});
