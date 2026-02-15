import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RequirePermissions, PermissionsGuard, AuditAction } from '@turbovets-stms/auth';
import { Permission } from '@turbovets-stms/data';
import { UsersService } from './users.service';
import { User } from '../auth/user.decorator';
import { JwtPayload, UpdateUserRoleDto } from '@turbovets-stms/data';

@Controller('users')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @RequirePermissions(Permission.UserRead)
  list(@User() user: JwtPayload) {
    return this.usersService.findAll(user);
  }

  @Patch(':id/role')
  @RequirePermissions(Permission.UserRoleUpdate)
  @AuditAction('user:role_update')
  updateRole(
    @Param('id') id: string,
    @Body() dto: UpdateUserRoleDto,
    @User() user: JwtPayload
  ) {
    return this.usersService.updateRole(id, dto, user);
  }
}
