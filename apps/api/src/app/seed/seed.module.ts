import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationEntity } from '../../entities/organization.entity';
import { UserEntity } from '../../entities/user.entity';
import { TaskEntity } from '../../entities/task.entity';
import { SeedService } from './seed.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([OrganizationEntity, UserEntity, TaskEntity]),
  ],
  providers: [SeedService],
})
export class SeedModule {}
