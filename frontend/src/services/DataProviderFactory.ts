import { IDataProvider } from './IDataProvider';
import { BackendProvider } from './BackendProvider';
import { SimulatedProvider } from './SimulatedProvider';
import { DataSourceType } from '../types/telemetry';

export class DataProviderFactory {
  private static activeProvider: IDataProvider | null = null;

  public static createProvider(type: DataSourceType): IDataProvider {
    if (this.activeProvider) {
      this.activeProvider.disconnect();
    }

    if (type === 'backend') {
      this.activeProvider = new BackendProvider();
    } else {
      this.activeProvider = new SimulatedProvider();
    }

    this.activeProvider.connect();
    return this.activeProvider;
  }
}
