import { IsEnum } from 'class-validator';
import { UserRole } from '../interfaces/role.interface';

export class UpdateUserRoleDto {
  @IsEnum(UserRole)
  role!: UserRole;
}
