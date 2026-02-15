import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskEntity } from '../../entities/task.entity';
import { OrganizationEntity } from '../../entities/organization.entity';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { OrganizationScopeService } from '../organization/organization-scope.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TaskEntity, OrganizationEntity]),
  ],
  controllers: [TasksController],
  providers: [TasksService, OrganizationScopeService],
  exports: [TasksService],
})
export class TasksModule {}
