# TissueWatch - Continuous Tissue Health Monitoring Platform

## System Architecture, Codebase Logic, and Implementation Specification

---

## 1. Regulatory Compliance and Clinical Decision-Support Policy

TissueWatch is an institutional-grade biomedical decision-support platform designed for post-operative tissue perfusion tracking and microvascular surgery monitoring. 

### Decision-Support Mandate
TissueWatch is strictly categorized as a **clinical decision-support software tool** and **is not an automated diagnostic device**. The software does not provide automated clinical diagnoses or definitive medical statements regarding tissue viability.

### Permissible and Prohibited Language Rules
To comply with medical software guidelines, all user interfaces, algorithmic outputs, and generated reports enforce strict terminology constraints:

- **Approved Decision-Support Terminology**: "Elevated Risk", "Deviation From Baseline", "Clinical Review Recommended", "Continuous Tissue Perfusion Tracking", "Relative Bioimpedance Shift".
- **Prohibited Diagnostic Terminology**: Under no circumstances does the codebase output terms such as "Diagnosis", "Tissue is dead", "Confirmed ischemia", or any absolute diagnostic assertions.

---

## 2. Biomedical Bioimpedance Spectroscopy Science and Mathematical Models

TissueWatch measures tissue perfusion and cellular membrane health using **Multi-Frequency Electrical Bioimpedance Spectroscopy (BIS)**. By passing micro-ampere alternating currents through a flexible 8-node electrode array across frequencies ranging from 5 kHz to 100 kHz, the system captures complex electrical impedance parameters.

### 2.1 Complex Impedance Equations
Total electrical impedance $Z(\omega)$ is represented as a complex number:

$$Z(\omega) = R + j X_c$$

Where:
- $R$ (Real Part): Electrical Resistance ($\Omega$), representing extracellular and intracellular fluid conduction paths.
- $X_c$ (Imaginary Part): Electrical Reactance ($\Omega$), representing cellular membrane capacitance.
- $|Z|$ (Magnitude): Total vector impedance, computed as $|Z| = \sqrt{R^2 + X_c^2}$.
- $\theta$ (Phase Angle): The phase shift between current and voltage, computed as $\theta = \arctan\left(\frac{X_c}{R}\right) \times \frac{180}{\pi}$ (degrees). Phase angle serves as a direct indicator of cell membrane integrity and polarization capacity.

### 2.2 Cole Parameter Model Fitting
TissueWatch models tissue electrical dispersion using Cole parameter estimation equations:

$$Z(\omega) = R_\infty + \frac{R_0 - R_\infty}{1 + (j \omega \tau)^\alpha}$$

Where:
- $R_0$: Low-frequency extracellular resistance ($\Omega$), reflecting extracellular volume.
- $R_\infty$: High-frequency total resistance ($\Omega$), reflecting combined intra- and extracellular conduction.
- $f_c$: Characteristic relaxation frequency ($\text{Hz}$), where reactance $X_c$ reaches its peak.
- $\alpha$: Distribution parameter ($0 < \alpha \le 1$), describing cell size heterogeneity.

---

## 3. High-Level System Architecture and Pipeline Topology

The platform comprises an ESP32 hardware/simulation layer, an Express REST & WebSocket server, a modular Risk Engine, and a React TypeScript frontend following Clean Architecture principles.

```
+-------------------------------------------------------------------+
| Wearable Flexible Electrode Patch (8-Node Bi-Polar Matrix)        |
+--------------------------------─┬────────────────────────────────-+
                                  | Electrical Bioimpedance (5kHz - 100kHz)
                                  v
+-------------------------------------------------------------------+
| Microcontroller ESP32 / High-Fidelity Simulation Engine           |
+--------------------------------─┬────────────────────────────────-+
                                  | REST POST /api/measurement (JSON Payload)
                                  v
+-------------------------------------------------------------------+
| Node.js / Express Server (Port 4000)                              |
+--------------------------------─┬────────────────────────────────-+
                                  |
         +------------------------+------------------------+
         |                        |                        |
         v                        v                        v
+------------------+    +-------------------+    +-------------------+
| InFile Database  |    | Modular Risk      |    | Socket.IO Realtime|
| Raw Storage      |    | Engine Service    |    | Broadcast Engine  |
+------------------+    +-------------------+    +---------┬---------+
                                                           |
                                                           v
                                         +---------------------------+
                                         | React Clean Architecture  |
                                         | Client Telemetry Dashboard|
                                         +---------------------------+
```

---

## 4. Hardware-Abstraction Data Provider Architecture (`IDataProvider`)

To ensure seamless compatibility with physical ESP32 hardware while supporting client-side and server-side simulation during development, TissueWatch implements the **Strategy Pattern** via an `IDataProvider` interface.

### 4.1 Interface Contract (`frontend/src/services/IDataProvider.ts`)
The `IDataProvider` interface abstracts all data acquisition, query execution, and event subscription methods:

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

  setScenario?(scenario: ScenarioType): void;
  getScenario?(): ScenarioType;
}
```

### 4.2 Data Provider Implementations
- **`BackendProvider.ts`**: Connects to the Express backend via REST (`axios`) and subscribes to Socket.IO WebSocket streams (`telemetry:live`, `telemetry:batch`, `risk:update`, `device:status`).
- **`SimulatedProvider.ts`**: Runs an autonomous client-side bioimpedance generator generating multi-frequency multi-electrode telemetry loops directly in browser environments.
- **`DataProviderFactory.ts`**: Factory class that instantiates and connects the requested provider based on a single configuration string (`dataSource: 'backend' | 'simulation'`).
- **`DataProviderContext.tsx`**: React Context wrapper enabling 1-variable provider switching at runtime without mutating UI component code.

---

## 5. Backend Core Services, Code Logic, and Algorithms

### 5.1 Risk Engine Service (`backend/src/services/RiskEngineService.ts`)
The `RiskEngineService` contains the algorithmic logic for evaluating relative bioimpedance drift.

#### Baseline Relative Comparison Logic
Instead of comparing telemetry against fixed population thresholds, the Risk Engine evaluates relative shift against the patient's immediate post-operative reference baseline:

```typescript
const baseR = session.baselineResistance;
const basePhase = session.baselinePhase;

// Percentage drift calculation relative to patient's post-op baseline
const rDiff = ((latestMeasurement.real - baseR) / baseR) * 100;
const phaseDiff = ((latestMeasurement.phase - basePhase) / basePhase) * 100;

// Combined baseline deviation magnitude calculation
const baselineDeviationPercent = parseFloat(
  Math.abs(rDiff * 0.7 + phaseDiff * 0.3).toFixed(1)
);
```

#### Risk Categorization Logic
- **`LOW RISK`** ($< 8\%$ deviation): Risk score 5-25. Recommendation: "Continuous Tissue Monitoring - Perfusion Within Normal Post-Op Baseline".
- **`MODERATE RISK`** ($8\% \le \text{deviation} < 20\%$): Risk score 30-65. Recommendation: "Increased Sampling Recommended - Mild Baseline Deviation Observed".
- **`ELEVATED RISK`** ($\ge 20\%$ deviation): Risk score 65-95. Recommendation: "Clinical Review Recommended - Significant Bioimpedance Phase Shift Detected".

### 5.2 Bioimpedance Simulator (`backend/src/simulation/BioimpedanceSimulator.ts`)
The simulator generates multi-frequency data across 12 bi-polar electrode pairs (`E1-E2`, `E2-E3`, ..., `E4-E8`) and 4 frequencies (5 kHz, 10 kHz, 50 kHz, 100 kHz) for 5 clinical scenarios:

1. **`HEALTHY`**: Stable baseline values centered around $720\,\Omega$ with minor physiological sinus variation.
2. **`EARLY_ISCHEMIA`**: Simulates cellular swelling. Resistance increases gradually ($\Delta R = +90\,\Omega$), reactance and phase angle decrease.
3. **`VENOUS_CONGESTION`**: Simulates extracellular fluid accumulation / edema. Resistance drops sharply ($\Delta R = -140\,\Omega$) as extracellular volume expands.
4. **`HEMATOMA`**: Simulates localized fluid pooling. Causes rapid asymmetric bioimpedance drop ($\Delta R = -160\,\Omega$).
5. **`RECOVERY`**: Simulates progressive restoration toward post-op baseline bounds.

---

## 6. Frontend UI Rendering Logic and Components

### 6.1 Flexible Electrode Patch Heatmap (`ElectrodePatchHeatmap.tsx`)
Renders a 2D continuous spatial bioimpedance heatmap over an 8-node electrode patch array.

#### Spatial Gaussian Interpolation Algorithm
The canvas context applies a 2D Gaussian Radial Basis Function (RBF) weight kernel across a grid buffer:

$$W_i(x, y) = \exp\left(-\frac{(x - x_i)^2 + (y - y_i)^2}{2 \sigma^2}\right)$$

$$R_{\text{interpolated}}(x, y) = \frac{\sum_{i=1}^{N} W_i(x, y) \cdot R_i}{\sum_{i=1}^{N} W_i(x, y)}$$

#### Color Mapping Rules
- $R < 650\,\Omega$ (Congestion/Edema): Interpolates smoothly to Indigo/Blue ($RGB: 90, 90, 240$).
- $650\,\Omega \le R \le 760\,\Omega$ (Normal Baseline): Interpolates smoothly to Teal/Emerald ($RGB: 20, 180, 160$).
- $R > 760\,\Omega$ (Elevated Resistance): Interpolates smoothly to Amber/Orange ($RGB: 240, 140, 40$).

### 6.2 Multi-Frequency Spectroscopy Visualizer (`MultiFreqBioimpedanceChart.tsx`)
Utilizes Recharts to render animated time-series plots for Resistance ($R$), Reactance ($X_c$), Impedance Magnitude ($|Z|$), and Phase Angle ($\theta$) across frequencies. Explicit style overrides (`itemStyle={{ color: '#ffffff' }}`) guarantee high-contrast text readability against dark containers.

### 6.3 Multi-Role Authentication Architecture (`AuthContext.tsx` & `LoginPage.tsx`)
Supports 3 distinct portal roles with state persistence in `localStorage`:
- **`DOCTOR`**: Attending clinician suite with live multi-frequency telemetry, Cole plots, patch heatmaps, baseline parameters, and simulator controls.
- **`MANAGEMENT`**: Hospital operations dashboard showing hardware patch inventory, IoT latency, and risk distribution.
- **`PATIENT`**: Patient recovery view for **Priya Sharma**, presenting post-op baseline stability, care team contacts, and recovery timeline.

---

## 7. ESP32 Telemetry REST Ingestion Schema

Hardware devices register and submit measurements to the backend using standard REST JSON payloads.

### Endpoint Details
- **URI**: `POST /api/measurement`
- **Headers**: `Content-Type: application/json`

### JSON Schema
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

### Response Schema (`201 Created`)
```json
{
  "success": true,
  "measurementId": "meas-hw-1785417549409-lage5",
  "riskAssessment": {
    "patientId": "PAT-8842",
    "timestamp": "2026-07-30T17:50:01Z",
    "overallRisk": "LOW",
    "riskScore": 15,
    "confidence": 96,
    "trend": "STABLE",
    "recommendation": "Continuous Tissue Monitoring - Perfusion Within Normal Post-Op Baseline",
    "baselineDeviationPercent": 2.1,
    "coleParameters": {
      "r0": 822.7,
      "rInfinity": 586.6,
      "fc": 54422,
      "alpha": 0.78
    }
  }
}
```

---

## 8. Codebase Directory Map

```
TissueWatch/
├── firebase.json                 # Firebase Hosting configuration
├── .firebaserc                   # Firebase project target (tissuewatch-ketos)
├── package.json                  # Root workspace script runner
├── backend/
│   ├── tsconfig.json             # Node.js TypeScript configuration
│   ├── package.json
│   └── src/
│       ├── server.ts             # Express & Socket.IO server initialization
│       ├── types/index.ts        # Telemetry, Risk, Device & Session types
│       ├── models/Database.ts    # In-memory persistent database & Supabase adapter
│       ├── services/RiskEngineService.ts # Cole parameter & risk engine
│       ├── simulation/BioimpedanceSimulator.ts # 5-scenario simulation engine
│       ├── websocket/SocketServer.ts # Real-time Socket.IO emitter
│       └── routes/api.ts         # REST Endpoints (/api/measurement, /api/live, etc.)
└── frontend/
    ├── index.html
    ├── vite.config.ts            # Vite build & API proxy setup
    ├── tailwind.config.js        # Clinical hospital color palette
    ├── tsconfig.json
    └── src/
        ├── main.tsx              # React DOM mounting entry
        ├── App.tsx               # Protected application routing table
        ├── types/telemetry.ts    # Frontend telemetry types
        ├── services/
        │   ├── IDataProvider.ts  # Data provider interface contract
        │   ├── SimulatedProvider.ts # Client bioimpedance simulator
        │   ├── BackendProvider.ts   # Hardware Socket.IO & REST provider
        │   ├── DataProviderFactory.ts # Provider factory pattern
        │   └── firebase.ts       # Firebase project service
        ├── providers/
        │   ├── AuthContext.tsx   # Multi-role auth & session persistence
        │   └── DataProviderContext.tsx # Central telemetry data state
        ├── components/
        │   ├── common/           # Header, Sidebar, SimulatorBar, ProtectedRoute
        │   ├── heatmap/          # 2D Gaussian Interpolated Patch Heatmap
        │   ├── charts/           # Multi-Frequency Spectroscopy Charts
        │   ├── baseline/         # Post-Op Baseline Analysis Panel
        │   ├── risk/             # Intelligent Perfusion Risk Panel
        │   ├── timeline/         # Continuous Clinical Timeline
        │   └── device/           # Hardware Device Manager Grid
        ├── layouts/MainLayout.tsx # Responsive layout with mobile drawer
        └── pages/
            ├── LoginPage.tsx     # Role-selection login portal
            ├── DashboardPage.tsx # Role-tailored dashboard view
            ├── PatientPage.tsx   # Patient baseline profile (Priya Sharma)
            ├── LiveMonitoringPage.tsx # Multi-frequency spectroscopy & Cole plot
            ├── DeviceManagerPage.tsx # ESP32 device status & pairing
            ├── ReportsPage.tsx   # PDF clinical report generator
            ├── SettingsPage.tsx  # 1-Variable provider switch
            └── AboutPage.tsx     # Platform documentation & API schemas
```

---

## 9. Local Development and Build Commands

### Prerequisites
- Node.js version 18.0.0 or higher
- NPM version 9.0.0 or higher

### Installation
Clone the repository and install root workspace dependencies:
```bash
git clone https://github.com/nithyahasinialle-rgb/TissueWatch.git
cd TissueWatch
npm run setup
```

### Running Development Servers
To execute backend REST/WebSocket and frontend Vite development servers concurrently:

```bash
# Terminal 1: Backend Server (Port 4000)
npm run dev:backend

# Terminal 2: Frontend Server (Port 3000)
npm run dev:frontend
```

---

## 10. Firebase Hosting Deployment

This codebase is configured for deployment to Firebase Hosting project **`tissuewatch-ketos`**.

```bash
# 1. Compile production distribution bundle
cd frontend && npm run build && cd ..

# 2. Deploy distribution assets to Firebase Hosting
npx firebase-tools deploy --only hosting
```

---

## 11. License

TissueWatch is released under the MIT License.
