import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskEntity } from '../../entities/task.entity';
import { OrganizationEntity } from '../../entities/organization.entity';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { OrganizationModule } from '../organization/organization.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TaskEntity, OrganizationEntity]),
    OrganizationModule,
  ],
  controllers: [TasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
