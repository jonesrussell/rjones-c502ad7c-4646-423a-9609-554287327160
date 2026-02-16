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
} from '@rjones-c502ad7c-4646-423a-9609-554287327160/auth';
import {
  CreateTaskDto,
  UpdateTaskDto,
  JwtPayload,
  Permission,
} from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

/**
 * REST API for tasks. All routes require JWT and permission checks; task visibility is scoped by organization.
 */
@Controller('tasks')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  /**
   * Create a task in the current user's organization. Requires task:create.
   * @param dto - Title, optional status, category, sortOrder
   * @param user - JWT payload (from guard)
   * @returns Created task entity
   */
  @Post()
  @RequirePermissions(Permission.TaskCreate)
  @AuditAction('task:create')
  create(@Body() dto: CreateTaskDto, @User() user: JwtPayload) {
    return this.tasksService.create(dto, user);
  }

  /**
   * List tasks visible to the user (org-scoped: own org for Viewer, own + children for Admin/Owner). Requires task:read.
   * @param user - JWT payload
   * @returns Tasks ordered by sortOrder then createdAt
   */
  @Get()
  @RequirePermissions(Permission.TaskRead)
  findAll(@User() user: JwtPayload) {
    return this.tasksService.findAll(user);
  }

  /**
   * Get a single task by ID if it belongs to the user's accessible orgs. Requires task:read.
   * @param id - Task UUID
   * @param user - JWT payload
   * @returns Task entity or 404 if not found / not in scope
   */
  @Get(':id')
  @RequirePermissions(Permission.TaskRead)
  findOne(@Param('id') id: string, @User() user: JwtPayload) {
    return this.tasksService.findOne(id, user);
  }

  /**
   * Update a task. Requires task:update and task in scope.
   * @param id - Task UUID
   * @param dto - Partial task fields to update
   * @param user - JWT payload
   * @returns Updated task entity
   */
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

  /**
   * Soft-delete a task. Requires task:delete and task in scope.
   * @param id - Task UUID
   * @param user - JWT payload
   */
  @Delete(':id')
  @RequirePermissions(Permission.TaskDelete)
  @AuditAction('task:delete')
  remove(@Param('id') id: string, @User() user: JwtPayload) {
    return this.tasksService.remove(id, user);
  }
}
