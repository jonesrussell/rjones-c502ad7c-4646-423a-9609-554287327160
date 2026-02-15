import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { TaskEntity } from '../../entities/task.entity';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskStatus,
  TaskCategory,
  JwtPayload,
} from '@turbovets-stms/data';
import { OrganizationScopeService } from '../organization/organization-scope.service';

/**
 * Task CRUD and reorder. All queries and mutations are scoped by OrganizationScopeService (Viewer: own org; Admin/Owner: own + child orgs).
 */
@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(TaskEntity)
    private taskRepo: Repository<TaskEntity>,
    private orgScope: OrganizationScopeService
  ) {}

  /**
   * Create a task in the user's organization. Throws if organization is not in the user's accessible set.
   * @param dto - Task payload (title required; status, category, sortOrder optional)
   * @param user - JWT payload
   * @returns Persisted task
   */
  async create(dto: CreateTaskDto, user: JwtPayload): Promise<TaskEntity> {
    const accessibleIds = await this.orgScope.getAccessibleOrgIdsForUser(user);
    if (!accessibleIds.includes(user.organizationId)) {
      throw new ForbiddenException('Cannot create task in this organization');
    }
    const maxOrder = await this.taskRepo
      .createQueryBuilder('t')
      .where('t.organizationId = :orgId', { orgId: user.organizationId })
      .select('MAX(t.sortOrder)', 'max')
      .getRawOne();
    const task = this.taskRepo.create({
      title: dto.title,
      status: dto.status ?? TaskStatus.Todo,
      category: dto.category ?? TaskCategory.Work,
      sortOrder: dto.sortOrder ?? (Number(maxOrder?.max ?? 0) + 1),
      userId: user.sub,
      organizationId: user.organizationId,
    });
    return this.taskRepo.save(task);
  }

  /**
   * List tasks for organizations the user can access.
   * @param user - JWT payload
   * @returns Tasks ordered by sortOrder ASC, createdAt DESC
   */
  async findAll(user: JwtPayload): Promise<TaskEntity[]> {
    const accessibleIds = await this.orgScope.getAccessibleOrgIdsForUser(user);
    return this.taskRepo.find({
      where: { organizationId: In(accessibleIds) },
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
  }

  /**
   * Fetch one task by ID. Returns 404 if task does not exist or is outside the user's org scope.
   * @param id - Task UUID
   * @param user - JWT payload
   */
  async findOne(id: string, user: JwtPayload): Promise<TaskEntity> {
    const accessibleIds = await this.orgScope.getAccessibleOrgIdsForUser(user);
    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    if (!accessibleIds.includes(task.organizationId)) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  /**
   * Update task by ID (partial fields). Enforces scope via findOne.
   * @param id - Task UUID
   * @param dto - Fields to update
   * @param user - JWT payload
   */
  async update(
    id: string,
    dto: UpdateTaskDto,
    user: JwtPayload
  ): Promise<TaskEntity> {
    const task = await this.findOne(id, user);
    Object.assign(task, dto);
    return this.taskRepo.save(task);
  }

  /** Soft-delete task by ID after scope check. */
  async remove(id: string, user: JwtPayload): Promise<void> {
    await this.findOne(id, user);
    await this.taskRepo.softDelete(id);
  }

  /** Update task sortOrder for drag-and-drop reordering. */
  async reorder(id: string, sortOrder: number, user: JwtPayload): Promise<TaskEntity> {
    const task = await this.findOne(id, user);
    task.sortOrder = sortOrder;
    return this.taskRepo.save(task);
  }
}
