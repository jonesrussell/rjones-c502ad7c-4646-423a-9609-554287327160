import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RequirePermissions, PermissionsGuard, AuditAction } from '@rjones-c502ad7c-4646-423a-9609-554287327160/auth';
import { Permission } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { OrganizationService } from './organization.service';
import { User } from '../auth/user.decorator';
import { JwtPayload } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { CreateOrganizationDto } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

@Controller('organizations')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
export class OrganizationController {
  constructor(private readonly orgService: OrganizationService) {}

  @Get()
  @RequirePermissions(Permission.OrgRead)
  list(@User() user: JwtPayload) {
    return this.orgService.findAll(user);
  }

  @Post()
  @RequirePermissions(Permission.OrgCreate)
  @AuditAction('org:create')
  create(@Body() dto: CreateOrganizationDto, @User() user: JwtPayload) {
    return this.orgService.create(dto, user);
  }
}
