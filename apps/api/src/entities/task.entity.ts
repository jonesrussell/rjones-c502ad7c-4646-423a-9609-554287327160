import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import { TaskStatus, TaskCategory } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { UserEntity } from './user.entity';
import { OrganizationEntity } from './organization.entity';

/** Task: title, status, category, sortOrder; belongs to a user and an organization. */
@Entity('tasks')
export class TaskEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', default: TaskStatus.Todo })
  status: TaskStatus;

  @Column({ type: 'text', default: TaskCategory.Work })
  category: TaskCategory;

  @Column({ type: 'real', default: 0 })
  sortOrder: number;

  @Column()
  userId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column()
  organizationId: string;

  @ManyToOne(() => OrganizationEntity)
  @JoinColumn({ name: 'organizationId' })
  organization: OrganizationEntity;

  @CreateDateColumn()
  createdAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}
