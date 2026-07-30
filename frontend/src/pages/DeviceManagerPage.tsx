import React from 'react';
import { useDataProvider } from '../providers/DataProviderContext';
import { DeviceManagerCard } from '../components/device/DeviceManagerCard';

export const DeviceManagerPage: React.FC = () => {
  const { deviceInfo } = useDataProvider();

  return (
    <div className="space-y-6">
      <DeviceManagerCard deviceInfo={deviceInfo} />
    </div>
  );
};
