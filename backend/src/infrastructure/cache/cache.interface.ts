export interface ICacheProvider {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  delPrefix(prefix: string): Promise<void>;
  isAvailable(): boolean;
}

export class NoopCacheProvider implements ICacheProvider {
  async get<T>(_key: string): Promise<T | null> {
    return null;
  }
  async set<T>(_key: string, _value: T, _ttlSeconds?: number): Promise<void> {}
  async del(_key: string): Promise<void> {}
  async delPrefix(_prefix: string): Promise<void> {}
  isAvailable(): boolean {
    return false;
  }
}

export const defaultCacheProvider: ICacheProvider = new NoopCacheProvider();
