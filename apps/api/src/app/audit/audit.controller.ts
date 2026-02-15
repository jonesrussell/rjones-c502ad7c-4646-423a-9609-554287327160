import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard, Roles } from '@turbovets-stms/auth';
import { UserRole } from '@turbovets-stms/data';
import { User } from '../auth/user.decorator';
import { JwtPayload } from '@turbovets-stms/data';
import { AuditService } from './audit.service';

@Controller('audit-log')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.Owner, UserRole.Admin)
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  findAll(@User() user: JwtPayload) {
    return this.auditService.findAll(user);
  }
}
