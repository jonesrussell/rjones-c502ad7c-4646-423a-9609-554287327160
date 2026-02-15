import { IsString, IsOptional, IsEnum, IsInt, Min } from 'class-validator';
import { TaskStatus, TaskCategory } from '../interfaces/task.interface';

export class CreateTaskDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskCategory)
  category?: TaskCategory;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskCategory)
  category?: TaskCategory;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
