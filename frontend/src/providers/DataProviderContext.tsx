import React, { createContext, useContext, useEffect, useState } from 'react';
import { IDataProvider } from '../services/IDataProvider';
import { DataProviderFactory } from '../services/DataProviderFactory';
import { 
  DataSourceType, 
  DetailedMeasurement, 
  DeviceInfo, 
  PatientSession, 
  RiskAssessment, 
  ScenarioType 
} from '../types/telemetry';

interface DataProviderContextValue {
  provider: IDataProvider;
  dataSource: DataSourceType;
  setDataSource: (type: DataSourceType) => void;
  scenario: ScenarioType;
  setScenario: (scenario: ScenarioType) => void;
  latestMeasurement: DetailedMeasurement | null;
  measurementBatch: DetailedMeasurement[];
  riskAssessment: RiskAssessment | null;
  deviceInfo: DeviceInfo | null;
  patientSession: PatientSession | null;
  history: DetailedMeasurement[];
  isConnected: boolean;
}

const DataProviderContext = createContext<DataProviderContextValue | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default data source from VITE_DATA_SOURCE or fallback to 'simulation'
  const initialSource: DataSourceType = 
    (import.meta.env.VITE_DATA_SOURCE as DataSourceType) || 'simulation';

  const [dataSource, setDataSourceState] = useState<DataSourceType>(initialSource);
  const [provider, setProvider] = useState<IDataProvider>(() => DataProviderFactory.createProvider(initialSource));
  const [scenario, setScenarioState] = useState<ScenarioType>('HEALTHY');
  
  const [latestMeasurement, setLatestMeasurement] = useState<DetailedMeasurement | null>(null);
  const [measurementBatch, setMeasurementBatch] = useState<DetailedMeasurement[]>([]);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [patientSession, setPatientSession] = useState<PatientSession | null>(null);
  const [history, setHistory] = useState<DetailedMeasurement[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(true);

  // Switch Data Provider (1-variable toggle)
  const setDataSource = (type: DataSourceType) => {
    setDataSourceState(type);
    const newProvider = DataProviderFactory.createProvider(type);
    setProvider(newProvider);
  };

  const setScenario = (newScenario: ScenarioType) => {
    setScenarioState(newScenario);
    if (provider.setScenario) {
      provider.setScenario(newScenario);
    }
  };

  useEffect(() => {
    let unsubscribeTelemetry: () => void;
    let unsubscribeBatch: () => void;
    let unsubscribeRisk: () => void;
    let unsubscribeDevice: () => void;

    const init = async () => {
      setIsConnected(provider.isConnected);

      const session = await provider.getPatientSession('PAT-8842');
      setPatientSession(session);

      const hist = await provider.getHistory('PAT-8842', 100);
      setHistory(hist);

      const dev = await provider.getDeviceStatus();
      setDeviceInfo(dev);

      const risk = await provider.getLatestRisk('PAT-8842');
      if (risk) setRiskAssessment(risk);

      unsubscribeTelemetry = provider.onTelemetry((meas) => {
        setLatestMeasurement(meas);
        setHistory((prev) => [...prev.slice(-1200), meas]);
        setIsConnected(true);
      });

      unsubscribeBatch = provider.onTelemetryBatch((batch) => {
        setMeasurementBatch(batch);
      });

      unsubscribeRisk = provider.onRiskUpdate((riskData) => {
        setRiskAssessment(riskData);
      });

      unsubscribeDevice = provider.onDeviceUpdate((devData) => {
        setDeviceInfo(devData);
      });
    };

    init();

    return () => {
      if (unsubscribeTelemetry) unsubscribeTelemetry();
      if (unsubscribeBatch) unsubscribeBatch();
      if (unsubscribeRisk) unsubscribeRisk();
      if (unsubscribeDevice) unsubscribeDevice();
    };
  }, [provider]);

  return (
    <DataProviderContext.Provider
      value={{
        provider,
        dataSource,
        setDataSource,
        scenario,
        setScenario,
        latestMeasurement,
        measurementBatch,
        riskAssessment,
        deviceInfo,
        patientSession,
        history,
        isConnected
      }}
    >
      {children}
    </DataProviderContext.Provider>
  );
};

export const useDataProvider = (): DataProviderContextValue => {
  const context = useContext(DataProviderContext);
  if (!context) {
    throw new Error('useDataProvider must be used within a DataProvider');
  }
  return context;
};
