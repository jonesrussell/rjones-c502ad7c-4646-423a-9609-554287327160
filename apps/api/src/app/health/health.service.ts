import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
  constructor(private readonly dataSource: DataSource) {}

  liveness(): { status: string } {
    return { status: 'ok' };
  }

  async readiness(): Promise<{ status: string; database?: string }> {
    try {
      const ok = this.dataSource.isInitialized;
      if (!ok) {
        return { status: 'degraded', database: 'not_initialized' };
      }
      await this.dataSource.query('SELECT 1');
      return { status: 'ok' };
    } catch (err) {
      return {
        status: 'degraded',
        database: err instanceof Error ? err.message : 'unknown',
      };
    }
  }
}
