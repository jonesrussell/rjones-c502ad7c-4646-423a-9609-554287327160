import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsUUID()
  parentId?: string | null;
}
