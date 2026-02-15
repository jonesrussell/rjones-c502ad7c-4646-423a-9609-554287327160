import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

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
      this.logger.error('Readiness check failed', err instanceof Error ? err.stack : String(err));
      return { status: 'degraded', database: 'unavailable' };
    }
  }
}
