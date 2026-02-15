import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard, Roles } from '@turbovets-stms/auth';
import { UserRole } from '@turbovets-stms/data';
import { User } from '../auth/user.decorator';
import { JwtPayload } from '@turbovets-stms/data';
import { AuditService } from './audit.service';

/**
 * Audit log API. Restricted to Owner and Admin roles; returns logs for the user's organization.
 */
@Controller('audit-log')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.Owner, UserRole.Admin)
export class AuditController {
  constructor(private auditService: AuditService) {}

  /**
   * List audit log entries for the current user's organization (most recent first, limited).
   * @param user - JWT payload (organizationId used for scope)
   * @returns Array of audit log entities
   */
  @Get()
  findAll(@User() user: JwtPayload) {
    return this.auditService.findAll(user);
  }
}
