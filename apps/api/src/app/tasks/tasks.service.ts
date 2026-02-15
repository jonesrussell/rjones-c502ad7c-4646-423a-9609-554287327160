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

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(TaskEntity)
    private taskRepo: Repository<TaskEntity>,
    private orgScope: OrganizationScopeService
  ) {}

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

  async findAll(user: JwtPayload): Promise<TaskEntity[]> {
    const accessibleIds = await this.orgScope.getAccessibleOrgIdsForUser(user);
    return this.taskRepo.find({
      where: { organizationId: In(accessibleIds) },
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string, user: JwtPayload): Promise<TaskEntity> {
    const accessibleIds = await this.orgScope.getAccessibleOrgIdsForUser(user);
    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    if (!accessibleIds.includes(task.organizationId)) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async update(
    id: string,
    dto: UpdateTaskDto,
    user: JwtPayload
  ): Promise<TaskEntity> {
    const task = await this.findOne(id, user);
    Object.assign(task, dto);
    return this.taskRepo.save(task);
  }

  async remove(id: string, user: JwtPayload): Promise<void> {
    const task = await this.findOne(id, user);
    await this.taskRepo.remove(task);
  }

  async reorder(id: string, sortOrder: number, user: JwtPayload): Promise<TaskEntity> {
    const task = await this.findOne(id, user);
    task.sortOrder = sortOrder;
    return this.taskRepo.save(task);
  }
}
