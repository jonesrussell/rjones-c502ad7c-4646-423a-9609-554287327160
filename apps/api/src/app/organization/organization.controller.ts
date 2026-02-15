import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RequirePermissions, PermissionsGuard, AuditAction } from '@turbovets-stms/auth';
import { Permission } from '@turbovets-stms/data';
import { OrganizationService } from './organization.service';
import { User } from '../auth/user.decorator';
import { JwtPayload } from '@turbovets-stms/data';
import { CreateOrganizationDto } from '@turbovets-stms/data';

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
