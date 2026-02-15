import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TasksService } from './tasks.service';
import { User } from '../auth/user.decorator';
import {
  RequirePermissions,
  PermissionsGuard,
  AuditAction,
} from '@turbovets-stms/auth';
import {
  CreateTaskDto,
  UpdateTaskDto,
  JwtPayload,
  Permission,
} from '@turbovets-stms/data';

@Controller('tasks')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post()
  @RequirePermissions(Permission.TaskCreate)
  @AuditAction('task:create')
  create(@Body() dto: CreateTaskDto, @User() user: JwtPayload) {
    return this.tasksService.create(dto, user);
  }

  @Get()
  @RequirePermissions(Permission.TaskRead)
  findAll(@User() user: JwtPayload) {
    return this.tasksService.findAll(user);
  }

  @Get(':id')
  @RequirePermissions(Permission.TaskRead)
  findOne(@Param('id') id: string, @User() user: JwtPayload) {
    return this.tasksService.findOne(id, user);
  }

  @Put(':id')
  @RequirePermissions(Permission.TaskUpdate)
  @AuditAction('task:update')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @User() user: JwtPayload
  ) {
    return this.tasksService.update(id, dto, user);
  }

  @Delete(':id')
  @RequirePermissions(Permission.TaskDelete)
  @AuditAction('task:delete')
  remove(@Param('id') id: string, @User() user: JwtPayload) {
    return this.tasksService.remove(id, user);
  }
}
