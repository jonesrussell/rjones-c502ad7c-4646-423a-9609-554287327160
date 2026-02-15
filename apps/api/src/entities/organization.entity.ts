import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn } from 'typeorm';

/** Organization with optional parent for 2-level hierarchy (root and children). */
@Entity('organizations')
export class OrganizationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  parentId: string | null;

  @DeleteDateColumn()
  deletedAt: Date | null;
}
