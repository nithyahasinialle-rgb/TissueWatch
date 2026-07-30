# TissueWatch™ — Continuous Tissue Health Monitoring Platform

> **Clinical Decision-Support & Bioimpedance Spectroscopy Telemetry System**
> 
> *A deployable, biomedical clinical decision-support platform designed to transform continuous multi-frequency electrical bioimpedance data from wearable patch hardware into actionable clinical visualization and intelligent risk monitoring.*

---

## ⚠️ Clinical Decision-Support Statement & Regulatory Compliance

TissueWatch is designed strictly as a **clinical decision-support tool** for microvascular surgery, free flap reconstruction, and tissue perfusion tracking. **It is NOT an automated diagnostic device.**

In accordance with biomedical device guidelines, the platform strictly avoids diagnostic conclusions or absolute terminology. All telemetry interpretation and risk calculations utilize decision-support terminology:

- ✅ **Approved Terminology**: *"Elevated Risk"*, *"Deviation From Baseline"*, *"Clinical Review Recommended"*, *"Continuous Tissue Perfusion Tracking"*, *"Relative Baseline Shift"*.
- ❌ **Prohibited Diagnostic Terms**: Never displays *"Diagnosis"*, *"Tissue is dead"*, *"Confirmed ischemia"*.

---

## 🔬 System Overview & Clinical Rationale

Post-operative microvascular free flap monitoring (e.g., DIEP flap reconstruction) requires rapid detection of microvascular compromise. Traditional clinical monitoring (capillary refill, surface temperature, Doppler probes) can be subjective and intermittent.

**TissueWatch** utilizes **Multi-Frequency Electrical Bioimpedance Spectroscopy (BIS)**. By injecting micro-ampere alternating currents across a flexible 8-node electrode patch array at frequencies from **5 kHz to 100 kHz**, TissueWatch measures:
1. **Real Resistance ($R$)**: Extracellular and intracellular fluid resistance.
2. **Reactance ($X_c$)**: Cell membrane capacitance.
3. **Impedance Magnitude ($|Z|$)**: Vector magnitude $\sqrt{R^2 + X_c^2}$.
4. **Phase Angle ($\theta$)**: $\arctan(X_c / R)$, sensitive indicator of cellular integrity.

---

## 🏗️ Platform Topology & Pipeline Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│ Wearable Flexible Electrode Patch (8-Node Bi-Polar Matrix)      │
└─────────────────────────────────┬────────────────────────────────┘
                                  │ Multi-Frequency Bioimpedance (5kHz - 100kHz)
                                  ▼
┌──────────────────────────────────────────────────────────────────┐
│ ESP32 Microcontroller / High-Fidelity Bioimpedance Simulator      │
└─────────────────────────────────┬────────────────────────────────┘
                                  │ HTTP REST POST /api/measurement
                                  ▼
┌──────────────────────────────────────────────────────────────────┐
│ Express + TypeScript Backend Server (Port 4000)                  │
└─────────────────────────────────┬────────────────────────────────┘
                                  │
         ┌────────────────────────┼────────────────────────┐
         ▼                        ▼                        ▼
┌───────────────────┐    ┌───────────────────┐    ┌───────────────────┐
│ Permanent Raw     │    │ Modular Risk      │    │ Socket.IO Realtime│
│ Measurement Store │    │ Processing Engine │    │ Broadcast Engine  │
└───────────────────┘    └───────────────────┘    └─────────┬─────────┘
                                                            │
                                                            ▼
                                          ┌──────────────────────────┐
                                          │ React Clean Architecture │
                                          │ Telemetry UI Dashboard   │
                                          └──────────────────────────┘
```

---

## 🔌 Hardware-Ready Architecture (`IDataProvider`)

Tomorrow, physical ESP32 wearable hardware will be connected to the system. Today, the application operates via an integrated high-fidelity **Bioimpedance Simulator**.

To ensure zero frontend code changes are required when transitioning between hardware and simulation, TissueWatch implements the **Strategy Pattern** via an `IDataProvider` interface:

```typescript
export interface IDataProvider {
  readonly name: string;
  readonly isConnected: boolean;
  
  connect(): Promise<void>;
  disconnect(): void;
  
  getPatientSession(patientId: string): Promise<PatientSession>;
  getLatestMeasurement(patientId: string): Promise<DetailedMeasurement | null>;
  getHistory(patientId: string, limit?: number): Promise<DetailedMeasurement[]>;
  getDeviceStatus(): Promise<DeviceInfo>;
  getLatestRisk(patientId: string): Promise<RiskAssessment | null>;
  
  onTelemetry(callback: TelemetryCallback): () => void;
  onTelemetryBatch(callback: TelemetryBatchCallback): () => void;
  onRiskUpdate(callback: RiskCallback): () => void;
  onDeviceUpdate(callback: DeviceCallback): () => void;
}
```

### Changing Data Providers
Switching between **Simulation** and **ESP32 Hardware** requires modifying **1 configuration variable** in Settings or environment file (`VITE_DATA_SOURCE='simulation' | 'backend'`). The UI components consume `IDataProvider` transparently.

---

## 📡 ESP32 REST Ingestion Specification

The backend REST API exposes an endpoint for direct hardware ingestion:
- **URL**: `POST /api/measurement`
- **Content-Type**: `application/json`

### JSON Payload Schema
```json
{
  "deviceId": "PATCH001",
  "patientId": "PAT-8842",
  "timestamp": "2026-07-30T17:50:00Z",
  "electrodePair": "E1-E2",
  "frequency": 50000,
  "real": 715.4,
  "imaginary": 162.1,
  "impedance": 733.5,
  "phase": 17.6,
  "battery": 95,
  "firmware": "1.0.0"
}
```

---

## 🧮 Bioimpedance Risk Engine & Cole Modeling

The backend **Risk Engine** (`backend/src/services/RiskEngineService.ts`) extracts biophysical feature matrices independently from raw data storage:

1. **Patient-Specific Post-Op Baseline**: Computes percentage shift relative to the patient's individual immediate post-operative reference baseline ($R = 720.0\,\Omega, \theta = 18.2^\circ$). Fixed global rigid thresholds are explicitly avoided.
2. **Cole Parameter Fitting**:
   - $R_0$: Low-frequency extracellular resistance estimation.
   - $R_\infty$: High-frequency total resistance estimation.
   - $f_c$: Characteristic frequency dispersion peak.
3. **Risk Categorization**:
   - **LOW RISK** ($<8\%$ deviation): Perfusion within normal baseline bounds.
   - **MODERATE RISK** ($8\% - 20\%$ deviation): Increased sampling recommended.
   - **ELEVATED RISK** ($>20\%$ deviation): Clinical review recommended due to phase shift.

---

## 🖥️ Key Clinical UI Visualizers

1. **Flexible Electrode Patch Heatmap (`ElectrodePatchHeatmap.tsx`)**:
   - Renders a 2D continuous **Gaussian Radial Basis Function (RBF)** spatial interpolation canvas over an 8-electrode flexible matrix.
   - Interactive node selection displays localized micro-impedance shifts and regional trend vectors.
2. **Live Spectroscopy & Cole Arc Plot (`MultiFreqBioimpedanceChart.tsx` & `LiveMonitoringPage.tsx`)**:
   - Animated Recharts visualizer for Resistance, Reactance, Impedance, and Phase Angle across $5\,\text{kHz} - 100\,\text{kHz}$.
   - Polar Cole-Cole scatter plot ($R$ vs $X_c$) updating in real-time via Socket.IO WebSockets.
3. **Multi-Role Portal Access (`AuthContext.tsx` & `LoginPage.tsx`)**:
   - 🩺 **Attending Doctor**: Full clinical suite, live telemetry, Cole plot, patch heatmap, baseline parameters, and scenario injection controls.
   - 🏢 **Hospital Operations**: Executive operational overview, active patch device hardware inventory, IoT network latency, and department utilization logs.
   - 👤 **Patient Access Portal**: Warm, reassuring recovery progress portal for **Priya Sharma**, displaying baseline stability, care team details, and recovery timeline.
4. **Clinical Report Generator (`ReportsPage.tsx`)**:
   - Generates professional downloadable PDF reports (`jsPDF` & `html2canvas`) containing patient summary, risk assessment, baseline shift logs, raw telemetry excerpts, and hardware device audit trail.

---

## 📁 Repository Directory Structure

```
TissueWatch/
├── firebase.json                 # Firebase Hosting configuration (public: frontend/dist)
├── .firebaserc                   # Firebase project targeting tissuewatch-ketos
├── package.json                  # Root workspace runner scripts
├── backend/
│   ├── tsconfig.json             # TypeScript configuration for Node.js
│   ├── package.json
│   └── src/
│       ├── server.ts             # Express & Socket.IO HTTP server entry
│       ├── types/                # Telemetry, Risk, Device & Session types
│       ├── models/
│       │   └── Database.ts       # In-memory persistent database & Supabase adapter
│       ├── services/
│       │   └── RiskEngineService.ts # Cole parameter extraction & Risk Engine
│       ├── simulation/
│       │   └── BioimpedanceSimulator.ts # 5-Scenario physiological simulator
│       ├── websocket/
│       │   └── SocketServer.ts   # Real-time WebSocket emitter & event listener
│       └── routes/
│           └── api.ts            # REST Endpoints (/api/measurement, /api/live, etc.)
└── frontend/
    ├── index.html
    ├── vite.config.ts            # Vite bundler & API proxy config
    ├── tailwind.config.js        # Clinical hospital dark/teal styling tokens
    ├── tsconfig.json
    └── src/
        ├── main.tsx              # React DOM root entry
        ├── App.tsx               # Protected Application Router
        ├── types/                # Telemetry & Provider interfaces
        ├── services/
        │   ├── IDataProvider.ts  # Clean architecture data provider abstraction
        │   ├── SimulatedProvider.ts # High-fidelity client simulator
        │   ├── BackendProvider.ts   # Hardware Socket.IO & REST provider
        │   ├── DataProviderFactory.ts # Provider factory pattern
        │   └── firebase.ts       # Firebase project service
        ├── providers/
        │   ├── AuthContext.tsx   # Multi-role authentication & session state
        │   └── DataProviderContext.tsx # Central telemetry data provider
        ├── components/
        │   ├── common/           # Header, Sidebar, SimulatorBar, ProtectedRoute
        │   ├── heatmap/          # 2D Gaussian Interpolated Patch Heatmap
        │   ├── charts/           # Multi-Frequency Spectroscopy Charts
        │   ├── baseline/         # Post-Op Baseline Analysis Panel
        │   ├── risk/             # Intelligent Perfusion Risk Panel
        │   ├── timeline/         # Continuous Clinical Timeline
        │   └── device/           # Hardware Device Manager Grid
        ├── layouts/
        │   └── MainLayout.tsx    # Responsive shell layout with mobile drawer
        └── pages/
            ├── LoginPage.tsx     # Role-selection authentication portal
            ├── DashboardPage.tsx # Role-tailored clinical dashboard
            ├── PatientPage.tsx   # Detailed patient baseline profile (Priya Sharma)
            ├── LiveMonitoringPage.tsx # Multi-frequency spectroscopy & Cole plot
            ├── DeviceManagerPage.tsx # ESP32 hardware device status & pairing
            ├── ReportsPage.tsx   # Downloadable PDF clinical report generator
            ├── SettingsPage.tsx  # 1-Variable provider switch & parameters
            └── AboutPage.tsx     # Platform documentation & API schemas
```

---

## 🛠️ Local Development & Quick Start Guide

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher

### 1. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/nithyahasinialle-rgb/TissueWatch.git
cd TissueWatch
npm run setup
```

### 2. Launch Development Servers
Run backend REST/WebSocket server and frontend Vite development server concurrently:

```bash
# Terminal 1: Launch Backend Server (Port 4000)
npm run dev:backend

# Terminal 2: Launch Frontend Application (Port 3000)
npm run dev:frontend
```

Open **[http://localhost:3000](http://localhost:3000)** in your web browser.

---

## 🧪 ESP32 REST Endpoint Testing

To test hardware ingestion from an ESP32 chip or via terminal curl / PowerShell:

```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/measurement" `
  -Method Post `
  -ContentType "application/json" `
  -Body '{
    "deviceId": "PATCH001",
    "patientId": "PAT-8842",
    "timestamp": "2026-07-30T17:50:00Z",
    "electrodePair": "E1-E2",
    "frequency": 50000,
    "real": 715.4,
    "imaginary": 162.1,
    "impedance": 733.5,
    "phase": 17.6,
    "battery": 95,
    "firmware": "1.0.0"
  }'
```

**Expected Response (`201 Created`)**:
```json
{
  "success": true,
  "measurementId": "meas-hw-1785417549409",
  "riskAssessment": {
    "patientId": "PAT-8842",
    "overallRisk": "LOW",
    "riskScore": 15,
    "confidence": 96,
    "trend": "STABLE",
    "recommendation": "Continuous Tissue Monitoring - Perfusion Within Normal Post-Op Baseline"
  }
}
```

---

## 🚀 Firebase Hosting Deployment

This project is configured for deployment to Firebase Hosting project **`tissuewatch-ketos`**:

```bash
# 1. Build production frontend assets
cd frontend && npm run build && cd ..

# 2. Deploy to Firebase Hosting
npx firebase-tools deploy --only hosting
```

---

## 📄 License & Clinical Disclaimer

*TissueWatch is licensed under the MIT License. This platform is provided strictly for clinical decision support and biomedical monitoring research.*
