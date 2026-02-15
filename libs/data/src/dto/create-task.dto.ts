import { IsString, IsOptional, IsEnum, IsInt, Min } from 'class-validator';
import { TaskStatus, TaskCategory } from '../interfaces/task.interface';

/** Payload for creating a task. Title required; status, category, sortOrder optional. */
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

/** Partial payload for updating a task (all fields optional). */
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
