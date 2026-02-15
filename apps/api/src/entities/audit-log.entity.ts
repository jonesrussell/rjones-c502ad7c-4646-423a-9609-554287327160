import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

/** Audit log entry: who (userId), which org, action, resource, optional metadata, timestamp. */
@Entity('audit_logs')
export class AuditLogEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  organizationId: string;

  @Column()
  action: string;

  @Column()
  resource: string;

  @Column({ type: 'text', nullable: true })
  metadata: string | null;

  @CreateDateColumn()
  timestamp: Date;
}
