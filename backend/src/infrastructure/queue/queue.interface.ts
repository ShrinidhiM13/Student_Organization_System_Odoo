export interface JobOptions {
  delayMs?: number;
  attempts?: number;
  backoff?: {
    type: "fixed" | "exponential";
    delay: number;
  };
  removeOnComplete?: boolean | number;
  removeOnFail?: boolean | number;
}

export interface IQueueProvider {
  addJob<T = unknown>(
    queueName: string,
    jobName: string,
    data: T,
    options?: JobOptions
  ): Promise<string>;
  closeAll(): Promise<void>;
  isAvailable(): boolean;
}

export class NoopQueueProvider implements IQueueProvider {
  async addJob<T>(_queueName: string, _jobName: string, _data: T): Promise<string> {
    return "noop-job-id";
  }
  async closeAll(): Promise<void> {}
  isAvailable(): boolean {
    return false;
  }
}

export const defaultQueueProvider: IQueueProvider = new NoopQueueProvider();
