import { Server as HttpServer } from "http";

export interface IRealtimeService {
  initialize(server: HttpServer): void;
  emitToRoom<T = unknown>(room: string, event: string, payload: T): void;
  emitToUser<T = unknown>(userId: string, event: string, payload: T): void;
  close(): Promise<void>;
  isInitialized(): boolean;
}

export class NoopRealtimeService implements IRealtimeService {
  initialize(_server: HttpServer): void {}
  emitToRoom<T>(_room: string, _event: string, _payload: T): void {}
  emitToUser<T>(_userId: string, _event: string, _payload: T): void {}
  async close(): Promise<void> {}
  isInitialized(): boolean {
    return false;
  }
}

export const defaultRealtimeService: IRealtimeService = new NoopRealtimeService();
