import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

/**
 * Audit log entry (OWASP-style): who, org, action, resource, optional metadata, timestamp,
 * plus client IP, request method/path, and outcome for forensics and compliance.
 */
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

  /** Client IP (or X-Forwarded-For when behind a proxy). */
  @Column({ nullable: true })
  ipAddress: string | null;

  /** HTTP method (e.g. POST, PUT). */
  @Column({ nullable: true })
  requestMethod: string | null;

  /** Request path (e.g. /api/tasks). */
  @Column({ nullable: true })
  requestPath: string | null;

  /** Event outcome (e.g. success, failure). */
  @Column({ nullable: true })
  outcome: string | null;
}
