import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service';
import { Public } from '../auth/public.decorator';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  /**
   * Liveness probe: process is up.
   * Used by load balancers and orchestrators (K8s, Docker Swarm).
   */
  @Public()
  @Get()
  liveness() {
    return this.healthService.liveness();
  }

  /**
   * Readiness probe: process is ready to accept traffic (DB connected).
   * Used by load balancers to drain before shutdown.
   */
  @Public()
  @Get('ready')
  async readiness() {
    return this.healthService.readiness();
  }
}
